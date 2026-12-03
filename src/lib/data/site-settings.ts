import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/types/database";

const LOCAL_FALLBACK_SETTINGS: SiteSettings = {
  ...DEFAULT_SITE_SETTINGS,
  festival_banner_enabled: true,
  festival_banner_headline: "Independence Day Horology Edit",
  festival_banner_subtext:
    "Verified INR prices and owner-curated retailer links across traditional watchmakers.",
  festival_banner_image_url: "/images/festival-wallpaper.svg",
  festival_banner_link: "/deals",
  festival_banner_overlay_opacity: 65,
  festival_accent_color: "#A8864A",
  amazon_affiliate_tag: "watchospec-21",
  flipkart_affiliate_tag: "watchospec",
};

export async function getSiteSettings(): Promise<{
  settings: SiteSettings;
  source: "supabase" | "fallback";
}> {
  if (!isSupabaseConfigured()) {
    return { settings: LOCAL_FALLBACK_SETTINGS, source: "fallback" };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { settings: LOCAL_FALLBACK_SETTINGS, source: "fallback" };
    }

    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle<SiteSettings>();

    if (error || !data) {
      return { settings: LOCAL_FALLBACK_SETTINGS, source: "fallback" };
    }

    return { settings: data, source: "supabase" };
  } catch {
    return { settings: LOCAL_FALLBACK_SETTINGS, source: "fallback" };
  }
}
