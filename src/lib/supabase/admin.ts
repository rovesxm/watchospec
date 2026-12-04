import { createClient } from "@supabase/supabase-js";
import { getSupabaseUrl, isServiceRoleConfigured } from "@/lib/env";

/**
 * Server-only privileged Supabase client. Never import this file in client components.
 */
export function createAdminSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("Admin Supabase client cannot be used in the browser.");
  }
  const url = getSupabaseUrl();
  if (!url || !isServiceRoleConfigured()) {
    return null;
  }

  return createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
