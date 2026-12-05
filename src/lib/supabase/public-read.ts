import { revalidateTag, unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/env";

export const SUPABASE_QUERY_TIMEOUT_MS = 1200;

/**
 * Stateless Supabase client safe inside Next.js `unstable_cache` (does not touch cookies()).
 * Uses the public anon/publishable key so RLS governs public row visibility.
 */
export function createStatelessReadClient() {
  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export interface SupabaseTimeoutFallback {
  data: null;
  error?: { message: string } | null;
}

/**
 * Caps any Supabase query to 1.2s so slow/unmigrated tables never block rendering.
 */
export async function withSupabaseTimeout<T>(
  promise: PromiseLike<T>,
  fallback: SupabaseTimeoutFallback,
  timeoutMs = SUPABASE_QUERY_TIMEOUT_MS
): Promise<T | SupabaseTimeoutFallback> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(promise),
      new Promise<SupabaseTimeoutFallback>((resolve) => {
        timer = setTimeout(() => resolve(fallback), timeoutMs);
      }),
    ]);
  } catch {
    return fallback;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/**
 * Safe wrapper around `unstable_cache` that degrades cleanly in non-Next test runners.
 */
export function cachedPublicQuery<Args extends unknown[], T>(
  fn: (...args: Args) => Promise<T>,
  keyParts: string[],
  options: { revalidate?: number; tags?: string[] }
): (...args: Args) => Promise<T> {
  if (typeof process !== "undefined" && process.env.VITEST) {
    return fn;
  }
  const wrapped = unstable_cache(fn, keyParts, options);
  return async (...args: Args) => {
    try {
      return await wrapped(...args);
    } catch {
      return fn(...args);
    }
  };
}

export function safeRevalidateTag(tag: string) {
  try {
    revalidateTag(tag);
  } catch {
    // safe no-op outside request lifecycle / tests
  }
}
