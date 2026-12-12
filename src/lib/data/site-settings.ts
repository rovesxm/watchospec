import fs from "node:fs";
import path from "node:path";
import { isSupabaseConfigured } from "@/lib/env";
import { mergeThemeStudioSettings } from "@/lib/domain/theme-studio";
import {
  cachedPublicQuery,
  createStatelessReadClient,
  withSupabaseTimeout,
} from "@/lib/supabase/public-read";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/types/database";

const LOCAL_SETTINGS_PATH = path.join(process.cwd(), "data", "site-settings.json");

const LOCAL_FALLBACK_SETTINGS: SiteSettings = {
  ...DEFAULT_SITE_SETTINGS,
  festival_banner_enabled: true,
  festival_banner_headline: "Independence Day Horology Edit",
  festival_banner_subtext:
    "Verified INR prices and owner-curated retailer links across traditional watchmakers.",
  festival_banner_image_url: "/images/festival-wallpaper.svg",
  festival_banner_link: "/deals",
  festival_banner_overlay_opacity: 60,
  festival_accent_color: "#A8864A",
  amazon_affiliate_tag: "watchospec-21",
  flipkart_affiliate_tag: "watchospec",
};

function readLocalSettingsFile(): Partial<SiteSettings> | null {
  try {
    if (!fs.existsSync(LOCAL_SETTINGS_PATH)) return null;
    const raw = fs.readFileSync(LOCAL_SETTINGS_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function writeLocalSettingsFile(settings: SiteSettings): boolean {
  try {
    const dir = path.dirname(LOCAL_SETTINGS_PATH);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_SETTINGS_PATH, JSON.stringify(settings, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}

function hydrateSiteSettings(
  primary: Partial<SiteSettings> | null | undefined,
  localDisk: Partial<SiteSettings> | null
): SiteSettings {
  const mergedBase: SiteSettings = {
    ...LOCAL_FALLBACK_SETTINGS,
    ...(localDisk ?? {}),
    ...(primary ?? {}),
    social_links: {
      ...DEFAULT_SITE_SETTINGS.social_links,
      ...(localDisk?.social_links ?? {}),
      ...(primary?.social_links ?? {}),
    },
    specoscore_weights: {
      ...DEFAULT_SITE_SETTINGS.specoscore_weights,
      ...(localDisk?.specoscore_weights ?? {}),
      ...(primary?.specoscore_weights ?? {}),
    },
    pro_guide_settings: {
      ...DEFAULT_SITE_SETTINGS.pro_guide_settings,
      ...(localDisk?.pro_guide_settings ?? {}),
      ...(primary?.pro_guide_settings ?? {}),
    },
    theme_studio: DEFAULT_SITE_SETTINGS.theme_studio,
  };

  if (
    !mergedBase.contact_gmail ||
    mergedBase.contact_gmail.trim().toLowerCase() === "somkhandai09@gmail.com"
  ) {
    mergedBase.contact_gmail = "watchospec@gmail.com";
  }

  const hasCloudStudio =
    primary?.theme_studio &&
    typeof primary.theme_studio === "object" &&
    Object.keys(primary.theme_studio).length > 0;

  const rawStudio = hasCloudStudio
    ? primary!.theme_studio
    : localDisk?.theme_studio ?? null;

  mergedBase.theme_studio = mergeThemeStudioSettings(rawStudio, {
    festival_banner_headline: mergedBase.festival_banner_headline,
    festival_banner_subtext: mergedBase.festival_banner_subtext,
    festival_banner_image_url: mergedBase.festival_banner_image_url,
    festival_banner_link: mergedBase.festival_banner_link,
    festival_banner_overlay_opacity: mergedBase.festival_banner_overlay_opacity,
    festival_accent_color: mergedBase.festival_accent_color,
  });

  return mergedBase;
}

const fetchSiteSettingsCached = cachedPublicQuery(
  async (): Promise<{
    settings: SiteSettings;
    source: "supabase" | "fallback";
  }> => {
    const localDisk = readLocalSettingsFile();

    if (!isSupabaseConfigured()) {
      return {
        settings: hydrateSiteSettings(null, localDisk),
        source: "fallback",
      };
    }

    const client = createStatelessReadClient();
    if (!client) {
      return {
        settings: hydrateSiteSettings(null, localDisk),
        source: "fallback",
      };
    }

    const queryPromise = client
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle<Partial<SiteSettings>>();

    const { data, error } = await withSupabaseTimeout(queryPromise, {
      data: null,
      error: { message: "timeout" },
    });

    if (error || !data) {
      return {
        settings: hydrateSiteSettings(null, localDisk),
        source: "fallback",
      };
    }

    return {
      settings: hydrateSiteSettings(data, localDisk),
      source: "supabase",
    };
  },
  ["site-settings"],
  { revalidate: 3600, tags: ["site-settings"] }
);

export async function getSiteSettings(): Promise<{
  settings: SiteSettings;
  source: "supabase" | "fallback";
}> {
  return fetchSiteSettingsCached();
}
