import {
  DEFAULT_THEME_STUDIO,
  type ThemePresetName,
  type ThemeStudioFontId,
  type ThemeStudioSettings,
} from "@/types/database";

export interface HorologyFontOption {
  id: ThemeStudioFontId;
  label: string;
  category: "Editorial Serif" | "Clean Sans" | "Technical Mono";
  isCorePreloaded: boolean;
  googleFamilyParam: string;
  cssFamily: string;
  sampleLine: string;
}

export const CURATED_HOROLOGY_FONTS: HorologyFontOption[] = [
  {
    id: "playfair_display",
    label: "Fraunces / Playfair Display",
    category: "Editorial Serif",
    isCorePreloaded: true,
    googleFamilyParam: "Playfair+Display:wght@400;600;700",
    cssFamily: 'var(--font-fraunces), "Playfair Display", Georgia, serif',
    sampleLine: "Swiss & Indian Mechanical Heritage",
  },
  {
    id: "cormorant_garamond",
    label: "Cormorant Garamond",
    category: "Editorial Serif",
    isCorePreloaded: false,
    googleFamilyParam: "Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500",
    cssFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    sampleLine: "Haute Horlogerie Exhibition",
  },
  {
    id: "cinzel",
    label: "Cinzel",
    category: "Editorial Serif",
    isCorePreloaded: false,
    googleFamilyParam: "Cinzel:wght@500;600;700",
    cssFamily: "'Cinzel', Georgia, serif",
    sampleLine: "CALIBRE · CHRONOGRAPH · 1961",
  },
  {
    id: "lora",
    label: "Lora",
    category: "Editorial Serif",
    isCorePreloaded: false,
    googleFamilyParam: "Lora:ital,wght@0,400;0,600;1,400",
    cssFamily: "'Lora', Georgia, serif",
    sampleLine: "Collector Journal & Reviews",
  },
  {
    id: "inter",
    label: "Inter",
    category: "Clean Sans",
    isCorePreloaded: true,
    googleFamilyParam: "Inter:wght@400;500;600;700",
    cssFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    sampleLine: "40 mm Case · Sapphire Crystal · 100 m WR",
  },
  {
    id: "plus_jakarta_sans",
    label: "Plus Jakarta Sans",
    category: "Clean Sans",
    isCorePreloaded: false,
    googleFamilyParam: "Plus+Jakarta+Sans:wght@400;500;600;700",
    cssFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
    sampleLine: "Modern Wristwatch Specification Sheet",
  },
  {
    id: "montserrat",
    label: "Montserrat",
    category: "Clean Sans",
    isCorePreloaded: false,
    googleFamilyParam: "Montserrat:wght@500;600;700",
    cssFamily: "'Montserrat', ui-sans-serif, system-ui, sans-serif",
    sampleLine: "INDEPENDENCE DAY HOROLOGY SALE",
  },
  {
    id: "space_grotesk",
    label: "Space Grotesk",
    category: "Clean Sans",
    isCorePreloaded: false,
    googleFamilyParam: "Space+Grotesk:wght@400;500;600;700",
    cssFamily: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
    sampleLine: "Precision Microbrand Engineering",
  },
  {
    id: "jetbrains_mono",
    label: "JetBrains Mono",
    category: "Technical Mono",
    isCorePreloaded: true,
    googleFamilyParam: "JetBrains+Mono:wght@400;500;600",
    cssFamily: "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
    sampleLine: "28,800 VPH · NH35A · +8s/DAY",
  },
];

export function buildSecondaryGoogleFontsHref(
  studio: Pick<ThemeStudioSettings, "heading_font" | "banner_font" | "body_font">
): string | null {
  const activeIds = new Set<ThemeStudioFontId>([
    studio.heading_font,
    studio.banner_font,
    studio.body_font,
  ]);
  const params: string[] = [];
  for (const id of activeIds) {
    const opt = getFontOption(id);
    if (!opt.isCorePreloaded) {
      params.push(`family=${opt.googleFamilyParam}`);
    }
  }
  if (params.length === 0) return null;
  return `https://fonts.googleapis.com/css2?${params.join("&")}&display=swap`;
}

export function buildAllSecondaryStudioFontsHref(): string {
  const params = CURATED_HOROLOGY_FONTS.filter((f) => !f.isCorePreloaded).map(
    (f) => `family=${f.googleFamilyParam}`
  );
  return `https://fonts.googleapis.com/css2?${params.join("&")}&display=swap`;
}

export const QUICK_COLOR_SWATCHES = [
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Warm Ivory", hex: "#F7F4EE" },
  { name: "Obsidian Black", hex: "#15181D" },
  { name: "Gold", hex: "#A8864A" },
  { name: "Crimson", hex: "#8B1E24" },
  { name: "Emerald", hex: "#16302B" },
] as const;

export const THEME_STUDIO_PRESETS: Record<
  Exclude<ThemePresetName, "Custom">,
  Partial<ThemeStudioSettings>
> = {
  "Classic Horology": {
    ...DEFAULT_THEME_STUDIO,
    banner_badge: "",
    active_preset: "Classic Horology",
  },
  "Independence Day": {
    bg_primary: "#FAF8F3",
    bg_surface: "#FFFFFF",
    header_bg: "#FAF8F3",
    accent_primary: "#C4551A",
    accent_secondary: "#134E2E",
    button_bg: "#134E2E",
    badge_bg: "#F6EFE4",
    heading_text_color: "#13264A",
    body_text_color: "#1B2230",
    muted_text_color: "#525D70",
    banner_title_color: "#FFFFFF",
    banner_subtitle_color: "#F2EFE8",
    button_text_color: "#FFFFFF",
    badge_text_color: "#9E400E",
    link_hover_color: "#9E400E",
    heading_font: "playfair_display",
    banner_font: "cinzel",
    body_font: "plus_jakarta_sans",
    banner_title: "Independence Day Heritage Watch Edit",
    banner_subtitle:
      "Celebrate Indian horology across HMT, Titan, DWC, Argos, and global icons with verified INR deals.",
    banner_cta_text: "Shop Independence Edit",
    banner_cta_link: "/deals",
    overlay_opacity: 60,
    overlay_color: "#0F1D17",
    banner_height: "medium",
    banner_badge: "Independence Day",
    active_preset: "Independence Day",
  },
  "Republic Day": {
    bg_primary: "#F7F6F1",
    bg_surface: "#FFFFFF",
    header_bg: "#F7F6F1",
    accent_primary: "#1B365D",
    accent_secondary: "#C4551A",
    button_bg: "#1B365D",
    badge_bg: "#EAF0F7",
    heading_text_color: "#101E36",
    body_text_color: "#171E29",
    muted_text_color: "#525D6E",
    banner_title_color: "#FFFFFF",
    banner_subtitle_color: "#E3EAF4",
    button_text_color: "#FFFFFF",
    badge_text_color: "#1B365D",
    link_hover_color: "#9E400E",
    heading_font: "lora",
    banner_font: "cinzel",
    body_font: "inter",
    banner_title: "Republic Day Timepiece Showcase",
    banner_subtitle:
      "Curated mechanical and quartz classics with authentic specifications and transparent pricing.",
    banner_cta_text: "Explore Showcase",
    banner_cta_link: "/watches",
    overlay_opacity: 65,
    overlay_color: "#0F1C30",
    banner_height: "medium",
    banner_badge: "Republic Day",
    active_preset: "Republic Day",
  },
  "Diwali Fest": {
    bg_primary: "#FBF6EC",
    bg_surface: "#FFFFFF",
    header_bg: "#FBF6EC",
    accent_primary: "#B88424",
    accent_secondary: "#7D1A23",
    button_bg: "#7D1A23",
    badge_bg: "#F8EAD2",
    heading_text_color: "#2B1114",
    body_text_color: "#231915",
    muted_text_color: "#6B574C",
    banner_title_color: "#FFF7E8",
    banner_subtitle_color: "#F3DEC0",
    button_text_color: "#FFF7E8",
    badge_text_color: "#7D1A23",
    link_hover_color: "#8D5E10",
    heading_font: "cormorant_garamond",
    banner_font: "cormorant_garamond",
    body_font: "plus_jakarta_sans",
    banner_title: "Diwali Gold & Dress Watch Festival",
    banner_subtitle:
      "Festive gifting editions, sapphire dress pieces, and collector favourites across India.",
    banner_cta_text: "Browse Festive Deals",
    banner_cta_link: "/deals",
    overlay_opacity: 62,
    overlay_color: "#2B0D11",
    banner_height: "full",
    banner_badge: "Diwali Fest",
    active_preset: "Diwali Fest",
  },
  "Year-End Watch Sale": {
    bg_primary: "#F4F5F7",
    bg_surface: "#FFFFFF",
    header_bg: "#F4F5F7",
    accent_primary: "#9C7A3C",
    accent_secondary: "#142B24",
    button_bg: "#142B24",
    badge_bg: "#E6ECE9",
    heading_text_color: "#11161C",
    body_text_color: "#171C22",
    muted_text_color: "#57606A",
    banner_title_color: "#FFFFFF",
    banner_subtitle_color: "#DCE3DF",
    button_text_color: "#FFFFFF",
    badge_text_color: "#142B24",
    link_hover_color: "#7A5C29",
    heading_font: "playfair_display",
    banner_font: "montserrat",
    body_font: "inter",
    banner_title: "Year-End Horology Clearance & Awards",
    banner_subtitle:
      "Compare year-end winners side by side and lock verified Indian store offers before midnight.",
    banner_cta_text: "View Year-End Picks",
    banner_cta_link: "/awards",
    overlay_opacity: 65,
    overlay_color: "#101916",
    banner_height: "medium",
    banner_badge: "Year-End Watch Sale",
    active_preset: "Year-End Watch Sale",
  },
};

export function getFontOption(fontId: ThemeStudioFontId | string | undefined): HorologyFontOption {
  return (
    CURATED_HOROLOGY_FONTS.find((f) => f.id === fontId) ??
    CURATED_HOROLOGY_FONTS[0]!
  );
}

export function mergeThemeStudioSettings(
  partial: Partial<ThemeStudioSettings> | null | undefined,
  legacy?: {
    festival_banner_headline?: string | null;
    festival_banner_subtext?: string | null;
    festival_banner_image_url?: string | null;
    festival_banner_link?: string | null;
    festival_banner_overlay_opacity?: number | null;
    festival_accent_color?: string | null;
  }
): ThemeStudioSettings {
  const base: ThemeStudioSettings = {
    ...DEFAULT_THEME_STUDIO,
    ...(partial ?? {}),
    banner_text_style: {
      ...DEFAULT_THEME_STUDIO.banner_text_style,
      ...(partial?.banner_text_style ?? {}),
    },
    uploaded_media_gallery: Array.isArray(partial?.uploaded_media_gallery)
      ? partial.uploaded_media_gallery
      : DEFAULT_THEME_STUDIO.uploaded_media_gallery,
  };

  if (partial?.banner_badge === undefined) {
    base.banner_badge =
      base.active_preset &&
      base.active_preset !== "Classic Horology" &&
      base.active_preset !== "Custom"
        ? base.active_preset
        : "";
  }

  // Backfill from legacy Phase 1-4 flat columns only if studio fields weren't explicitly saved yet
  if (!partial?.banner_title && legacy?.festival_banner_headline) {
    base.banner_title = legacy.festival_banner_headline;
  }
  if (!partial?.banner_subtitle && legacy?.festival_banner_subtext) {
    base.banner_subtitle = legacy.festival_banner_subtext;
  }
  if (!partial?.hero_banner_url && legacy?.festival_banner_image_url) {
    base.hero_banner_url = legacy.festival_banner_image_url;
  }
  if (!partial?.banner_cta_link && legacy?.festival_banner_link) {
    base.banner_cta_link = legacy.festival_banner_link;
  }
  if (
    partial?.overlay_opacity === undefined &&
    typeof legacy?.festival_banner_overlay_opacity === "number"
  ) {
    base.overlay_opacity = Math.min(85, Math.max(0, legacy.festival_banner_overlay_opacity));
  }
  if (!partial?.accent_primary && legacy?.festival_accent_color) {
    base.accent_primary = legacy.festival_accent_color;
  }

  // Upgrade legacy pre-redesign default tokens cleanly unless a custom seasonal preset is active
  if (
    base.bg_primary === "#FFFFFF" ||
    base.bg_primary === "#F7F4EE"
  ) {
    base.bg_primary = DEFAULT_THEME_STUDIO.bg_primary;
    base.bg_surface = DEFAULT_THEME_STUDIO.bg_surface;
    base.header_bg = DEFAULT_THEME_STUDIO.header_bg;
    base.accent_primary = DEFAULT_THEME_STUDIO.accent_primary;
    base.accent_secondary = DEFAULT_THEME_STUDIO.accent_secondary;
    base.button_bg = DEFAULT_THEME_STUDIO.button_bg;
    base.badge_bg = DEFAULT_THEME_STUDIO.badge_bg;
    base.heading_text_color = DEFAULT_THEME_STUDIO.heading_text_color;
    base.body_text_color = DEFAULT_THEME_STUDIO.body_text_color;
    base.muted_text_color = DEFAULT_THEME_STUDIO.muted_text_color;
    base.badge_text_color = DEFAULT_THEME_STUDIO.badge_text_color;
    base.link_hover_color = DEFAULT_THEME_STUDIO.link_hover_color;
    base.heading_font = DEFAULT_THEME_STUDIO.heading_font;
    base.body_font = DEFAULT_THEME_STUDIO.body_font;
  }
  if (
    base.dark_bg_primary === "#0A0A0A" ||
    base.dark_bg_primary === "#0E1211"
  ) {
    base.dark_bg_primary = DEFAULT_THEME_STUDIO.dark_bg_primary;
    base.dark_bg_surface = DEFAULT_THEME_STUDIO.dark_bg_surface;
    base.dark_header_bg = DEFAULT_THEME_STUDIO.dark_header_bg;
    base.dark_border_color = DEFAULT_THEME_STUDIO.dark_border_color;
    base.dark_accent_primary = DEFAULT_THEME_STUDIO.dark_accent_primary;
    base.dark_heading_text_color = DEFAULT_THEME_STUDIO.dark_heading_text_color;
    base.dark_body_text_color = DEFAULT_THEME_STUDIO.dark_body_text_color;
    base.dark_muted_text_color = DEFAULT_THEME_STUDIO.dark_muted_text_color;
    base.dark_badge_bg = DEFAULT_THEME_STUDIO.dark_badge_bg;
    base.dark_badge_text_color = DEFAULT_THEME_STUDIO.dark_badge_text_color;
  }

  return base;
}

/**
 * Produces CSS variable rules injected globally so all pages immediately reflect
 * the owner's chosen backgrounds, granular text colors, wallpaper, and fonts.
 */
export function buildThemeStudioCssRules(studio: ThemeStudioSettings): string {
  const headingFont = getFontOption(studio.heading_font);
  const bannerFont = getFontOption(studio.banner_font);
  const bodyFont = getFontOption(studio.body_font);
  const monoFont = getFontOption("jetbrains_mono");

  const sanitizeColor = (c: string, fallback: string) =>
    /^#[0-9a-fA-F]{6}$/.test(c.trim()) ? c.trim() : fallback;

  const bgPrimary = sanitizeColor(studio.bg_primary, DEFAULT_THEME_STUDIO.bg_primary);
  const bgSurface = sanitizeColor(studio.bg_surface, DEFAULT_THEME_STUDIO.bg_surface);
  const headerBg = sanitizeColor(studio.header_bg, DEFAULT_THEME_STUDIO.header_bg);
  const accentPrimary = sanitizeColor(studio.accent_primary, DEFAULT_THEME_STUDIO.accent_primary);
  const accentSecondary = sanitizeColor(
    studio.accent_secondary,
    DEFAULT_THEME_STUDIO.accent_secondary
  );
  const buttonBg = sanitizeColor(studio.button_bg, DEFAULT_THEME_STUDIO.button_bg);
  const badgeBg = sanitizeColor(studio.badge_bg, DEFAULT_THEME_STUDIO.badge_bg);

  const headingColor = sanitizeColor(
    studio.heading_text_color,
    DEFAULT_THEME_STUDIO.heading_text_color
  );
  const bodyColor = sanitizeColor(studio.body_text_color, DEFAULT_THEME_STUDIO.body_text_color);
  const mutedColor = sanitizeColor(studio.muted_text_color, DEFAULT_THEME_STUDIO.muted_text_color);
  const bannerTitleColor = sanitizeColor(
    studio.banner_title_color,
    DEFAULT_THEME_STUDIO.banner_title_color
  );
  const bannerSubtitleColor = sanitizeColor(
    studio.banner_subtitle_color,
    DEFAULT_THEME_STUDIO.banner_subtitle_color
  );
  const buttonTextColor = sanitizeColor(
    studio.button_text_color,
    DEFAULT_THEME_STUDIO.button_text_color
  );
  const badgeTextColor = sanitizeColor(
    studio.badge_text_color,
    DEFAULT_THEME_STUDIO.badge_text_color
  );
  const linkHoverColor = sanitizeColor(
    studio.link_hover_color,
    DEFAULT_THEME_STUDIO.link_hover_color
  );

  const wallpaper = studio.page_wallpaper_url?.trim();
  const safeWallpaperCss =
    wallpaper &&
    (/^https?:\/\/.+/.test(wallpaper) ||
      (wallpaper.startsWith("/") && !wallpaper.startsWith("//")))
      ? `body {
  background-image: linear-gradient(rgba(255,255,255,0.68), rgba(255,255,255,0.68)), url("${wallpaper.replace(/"/g, "%22")}");
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}
html.dark body,
[data-theme="dark"] body {
  background-image: linear-gradient(rgba(14,18,17,0.86), rgba(14,18,17,0.86)), url("${wallpaper.replace(/"/g, "%22")}");
}`
      : "";

  const darkBgPrimary = sanitizeColor(
    studio.dark_bg_primary ?? "",
    DEFAULT_THEME_STUDIO.dark_bg_primary
  );
  const darkBgSurface = sanitizeColor(
    studio.dark_bg_surface ?? "",
    DEFAULT_THEME_STUDIO.dark_bg_surface
  );
  const darkHeaderBg = sanitizeColor(
    studio.dark_header_bg ?? "",
    DEFAULT_THEME_STUDIO.dark_header_bg
  );
  const darkAccent = sanitizeColor(
    studio.dark_accent_primary ?? "",
    DEFAULT_THEME_STUDIO.dark_accent_primary
  );
  const darkHeading = sanitizeColor(
    studio.dark_heading_text_color ?? "",
    DEFAULT_THEME_STUDIO.dark_heading_text_color
  );
  const darkBody = sanitizeColor(
    studio.dark_body_text_color ?? "",
    DEFAULT_THEME_STUDIO.dark_body_text_color
  );
  const darkMuted = sanitizeColor(
    studio.dark_muted_text_color ?? "",
    DEFAULT_THEME_STUDIO.dark_muted_text_color
  );
  const darkBadgeBg = sanitizeColor(
    studio.dark_badge_bg ?? "",
    DEFAULT_THEME_STUDIO.dark_badge_bg
  );
  const darkBadgeText = sanitizeColor(
    studio.dark_badge_text_color ?? "",
    DEFAULT_THEME_STUDIO.dark_badge_text_color
  );

  return `:root {
  --font-heading: ${headingFont.cssFamily};
  --font-banner: ${bannerFont.cssFamily};
  --font-body: ${bodyFont.cssFamily};
  --font-mono: ${monoFont.cssFamily};

  --banner-title-color: ${bannerTitleColor};
  --banner-subtitle-color: ${bannerSubtitleColor};
  --button-bg: ${buttonBg};
  --button-text-color: ${buttonTextColor};
}
:root:not(.dark):not([data-theme="dark"]),
[data-theme="light"] {
  --bg-primary: ${bgPrimary};
  --bg-surface: ${bgSurface};
  --bg-subtle: #EFEAE0;
  --header-bg: ${headerBg};
  --border-hairline: #E4DECF;
  --text-primary: ${bodyColor};
  --text-secondary: ${mutedColor};
  --heading-color: ${headingColor};
  --body-color: ${bodyColor};
  --muted-color: ${mutedColor};
  --accent-color: ${accentPrimary};
  --accent-gold: ${accentPrimary};
  --accent-text: ${linkHoverColor};
  --accent-hover: ${linkHoverColor};
  --brand-deep: ${buttonBg};
  --brand-deep-hover: ${accentSecondary};
  --brand-deep-foreground: ${buttonTextColor};
  --badge-bg: ${badgeBg};
  --badge-text-color: ${badgeTextColor};
  --link-hover-color: ${linkHoverColor};
  --watch-stage-bg: #EFEAE0;
}
html.dark,
[data-theme="dark"] {
  --bg-primary: ${darkBgPrimary};
  --bg-surface: ${darkBgSurface};
  --bg-subtle: #1E2C27;
  --header-bg: ${darkHeaderBg};
  --border-hairline: #26332E;
  --text-primary: ${darkBody};
  --text-secondary: ${darkMuted};
  --heading-color: ${darkHeading};
  --body-color: ${darkBody};
  --muted-color: ${darkMuted};
  --accent-color: ${darkAccent};
  --accent-gold: ${darkAccent};
  --accent-text: ${darkBadgeText};
  --accent-hover: ${darkBadgeText};
  --brand-deep: #2E6B56;
  --brand-deep-hover: #388067;
  --brand-deep-foreground: #EDE8DC;
  --badge-bg: ${darkBadgeBg};
  --badge-text-color: ${darkBadgeText};
  --link-hover-color: ${darkBadgeText};
  --watch-stage-bg: #1A2622;
}
${safeWallpaperCss}`;
}
