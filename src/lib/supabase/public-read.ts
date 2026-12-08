import { revalidateTag, unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import {
  getSupabasePublishableKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/env";

export const SUPABASE_QUERY_TIMEOUT_MS = 4500;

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
 * Safe wrapper around `unstable_cache` that degrades cleanly in non-Next test runners
 * and refuses to poison the persistent Next.js cache with transient `source: "fallback"`
 * responses (e.g. during sandboxed/offline builds or cold network blips).
 */
export function cachedPublicQuery<Args extends unknown[], T>(
  fn: (...args: Args) => Promise<T>,
  keyParts: string[],
  options: { revalidate?: number; tags?: string[] }
): (...args: Args) => Promise<T> {
  if (typeof process !== "undefined" && process.env.VITEST) {
    return fn;
  }
  const wrapped = unstable_cache(
    async (...args: Args) => {
      const res = await fn(...args);
      if (
        isSupabaseConfigured() &&
        res &&
        typeof res === "object" &&
        "source" in res &&
        (res as { source?: unknown }).source === "fallback"
      ) {
        throw new Error("SKIP_CACHE_ON_FALLBACK");
      }
      return res;
    },
    keyParts,
    options
  );
  return async (...args: Args) => {
    try {
      return await wrapped(...args);
    } catch {
      return fn(...args);
    }
  };
}

/**
 * Fetches every row from a paginated PostgREST query using `.range(from, to)`,
 * bypassing Supabase's 1,000-row default response cap cleanly and deterministically.
 */
export async function fetchAllPaginatedRows<T>(
  fetchPage: (
    from: number,
    to: number
  ) => PromiseLike<{ data: T[] | null; error: { message?: string } | null }>,
  pageSize = 1000
): Promise<{ data: T[]; error: { message?: string } | null }> {
  const all: T[] = [];
  let from = 0;

  while (true) {
    const to = from + pageSize - 1;
    const res = await withSupabaseTimeout(fetchPage(from, to), {
      data: null,
      error: { message: "timeout" },
    });

    if (res.error) {
      return { data: all, error: res.error };
    }

    const pageRows = res.data ?? [];
    if (pageRows.length === 0) {
      break;
    }

    all.push(...pageRows);
    if (pageRows.length < pageSize) {
      break;
    }

    from += pageSize;
  }

  return { data: all, error: null };
}

export function safeRevalidateTag(tag: string) {
  try {
    revalidateTag(tag);
  } catch {
    // safe no-op outside request lifecycle / tests
  }
}
