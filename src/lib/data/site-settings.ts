import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/types/database";

export async function getSiteSettings(): Promise<{
  settings: SiteSettings;
  source: "supabase" | "fallback";
}> {
  if (!isSupabaseConfigured()) {
    return { settings: DEFAULT_SITE_SETTINGS, source: "fallback" };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { settings: DEFAULT_SITE_SETTINGS, source: "fallback" };
    }

    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle<SiteSettings>();

    if (error || !data) {
      return { settings: DEFAULT_SITE_SETTINGS, source: "fallback" };
    }

    return { settings: data, source: "supabase" };
  } catch {
    return { settings: DEFAULT_SITE_SETTINGS, source: "fallback" };
  }
}
