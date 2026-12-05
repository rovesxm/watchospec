"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Image as ImageIcon,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Type,
} from "lucide-react";
import { Alert, Badge, Button, Card, Input, Select } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import {
  FestivalBanner,
  LOCAL_BANNER_STORAGE_KEY,
} from "@/components/home/FestivalBanner";
import { ColorControl } from "@/components/owner/ColorControl";
import { MediaUploadControl } from "@/components/owner/MediaUploadControl";
import {
  buildAllSecondaryStudioFontsHref,
  CURATED_HOROLOGY_FONTS,
  getFontOption,
  mergeThemeStudioSettings,
  THEME_STUDIO_PRESETS,
} from "@/lib/domain/theme-studio";
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_THEME_STUDIO,
  type SiteSettings,
  type ThemePresetName,
  type ThemeStudioFontId,
  type ThemeStudioMediaItem,
  type ThemeStudioSettings,
} from "@/types/database";

const PRESET_NAMES = [
  "Classic Horology",
  "Independence Day",
  "Republic Day",
  "Diwali Fest",
  "Year-End Watch Sale",
] as const;

export function SiteSettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const { pushToast } = useToast();

  const initialStudio = React.useMemo(
    () =>
      mergeThemeStudioSettings(initial.theme_studio, {
        festival_banner_headline: initial.festival_banner_headline,
        festival_banner_subtext: initial.festival_banner_subtext,
        festival_banner_image_url: initial.festival_banner_image_url,
        festival_banner_link: initial.festival_banner_link,
        festival_banner_overlay_opacity: initial.festival_banner_overlay_opacity,
        festival_accent_color: initial.festival_accent_color,
      }),
    [initial]
  );

  // Core Site & Affiliate state
  const [contactGmail, setContactGmail] = React.useState(initial.contact_gmail);
  const [footerTagline, setFooterTagline] = React.useState(
    initial.footer_tagline
  );
  const [instagram, setInstagram] = React.useState(
    initial.social_links?.instagram ?? ""
  );
  const [youtube, setYoutube] = React.useState(
    initial.social_links?.youtube ?? ""
  );
  const [xUrl, setXUrl] = React.useState(initial.social_links?.x ?? "");
  const [festivalEnabled, setFestivalEnabled] = React.useState(
    initial.festival_banner_enabled
  );
  const [amazonTag, setAmazonTag] = React.useState(
    initial.amazon_affiliate_tag ?? ""
  );
  const [flipkartTag, setFlipkartTag] = React.useState(
    initial.flipkart_affiliate_tag ?? ""
  );
  const [proModePrice, setProModePrice] = React.useState(
    String(initial.pro_mode_price_inr ?? 49)
  );
  const [proModeFreePreview, setProModeFreePreview] = React.useState(
    initial.pro_guide_settings?.pro_mode_free_preview !== false
  );

  // Visual Theme, Media & Typography Studio state
  const [studio, setStudio] = React.useState<ThemeStudioSettings>(initialStudio);
  const [previewMode, setPreviewMode] = React.useState<"light" | "dark">("light");
  const [galleryItems, setGalleryItems] = React.useState<ThemeStudioMediaItem[]>(
    initialStudio.uploaded_media_gallery
  );
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [saveWarning, setSaveWarning] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/owner/upload")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items && Array.isArray(d.items)) {
          setGalleryItems(d.items as ThemeStudioMediaItem[]);
        }
      })
      .catch(() => {
        // non-fatal
      });

    // Load secondary curated Google Fonts dynamically inside Owner Studio only
    const linkId = "watchospec-studio-secondary-fonts";
    if (!document.getElementById(linkId)) {
      const linkEl = document.createElement("link");
      linkEl.id = linkId;
      linkEl.rel = "stylesheet";
      linkEl.href = buildAllSecondaryStudioFontsHref();
      document.head.appendChild(linkEl);
    }
  }, []);

  const updateStudioField = <K extends keyof ThemeStudioSettings>(
    key: K,
    value: ThemeStudioSettings[K],
    markCustom = true
  ) => {
    setStudio((prev) => ({
      ...prev,
      [key]: value,
      ...(markCustom && key !== "active_preset"
        ? { active_preset: "Custom" as ThemePresetName }
        : {}),
    }));
  };

  const handleApplyPreset = (presetName: Exclude<ThemePresetName, "Custom">) => {
    const preset = THEME_STUDIO_PRESETS[presetName];
    setStudio((prev) => ({
      ...prev,
      ...preset,
      uploaded_media_gallery: galleryItems,
      active_preset: presetName,
    }));
    setFestivalEnabled(true);
    pushToast(`Applied "${presetName}" preset to live preview.`, "info");
  };

  const handleResetToDefault = async () => {
    setStudio({
      ...DEFAULT_THEME_STUDIO,
      uploaded_media_gallery: galleryItems,
      active_preset: "Classic Horology",
    });
    setFestivalEnabled(DEFAULT_SITE_SETTINGS.festival_banner_enabled);
    setContactGmail(DEFAULT_SITE_SETTINGS.contact_gmail);
    setFooterTagline(DEFAULT_SITE_SETTINGS.footer_tagline);
    pushToast(
      'Reset preview to Classic Horology defaults. Click "Save & Publish Forever" to publish.',
      "info"
    );
  };

  const handleMediaUploaded = (item: ThemeStudioMediaItem) => {
    setGalleryItems((prev) => {
      const next = [item, ...prev.filter((m) => m.url !== item.url)].slice(0, 60);
      setStudio((s) => ({ ...s, uploaded_media_gallery: next }));
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveWarning(null);

    const payloadStudio: ThemeStudioSettings = {
      ...studio,
      uploaded_media_gallery: galleryItems,
    };

    try {
      const res = await fetch("/api/owner/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact_gmail: contactGmail,
          footer_tagline: footerTagline,
          social_links: { instagram, youtube, x: xUrl },
          festival_banner_enabled: festivalEnabled,
          festival_banner_headline: payloadStudio.banner_title,
          festival_banner_subtext: payloadStudio.banner_subtitle,
          festival_banner_image_url: payloadStudio.hero_banner_url,
          festival_banner_link: payloadStudio.banner_cta_link,
          festival_banner_overlay_opacity: payloadStudio.overlay_opacity,
          festival_accent_color: payloadStudio.accent_primary,
          amazon_affiliate_tag: amazonTag,
          flipkart_affiliate_tag: flipkartTag,
          pro_mode_price_inr: proModePrice,
          pro_mode_free_preview: proModeFreePreview,
          theme_studio: payloadStudio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const message = data.error ?? "Failed to update site settings.";
        setSaveError(message);
        pushToast(message, "danger");
        return;
      }

      try {
        window.localStorage.removeItem(LOCAL_BANNER_STORAGE_KEY);
      } catch {
        // ignore
      }

      if (data.warning) {
        setSaveWarning(data.warning);
      }
      pushToast(
        "Theme, Media & Site Settings published permanently!",
        "success"
      );
      router.refresh();
    } catch {
      const message = "Network error while saving site settings.";
      setSaveError(message);
      pushToast(message, "danger");
    } finally {
      setSaving(false);
    }
  };

  const previewSettings: SiteSettings = {
    ...initial,
    festival_banner_enabled: true,
    festival_banner_headline:
      studio.banner_title || "Independence Day Horology Edit",
    festival_banner_subtext: studio.banner_subtitle,
    festival_banner_image_url: studio.hero_banner_url,
    festival_banner_link: studio.banner_cta_link || "/deals",
    festival_banner_overlay_opacity: studio.overlay_opacity,
    festival_accent_color: studio.accent_primary,
    theme_studio: studio,
  };

  const headingFontOpt = getFontOption(studio.heading_font);
  const bannerFontOpt = getFontOption(studio.banner_font);
  const bodyFontOpt = getFontOption(studio.body_font);

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-6xl">
      {/* 1. LIVE MINI-PREVIEW + PRESETS */}
      <Card variant="surface" className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-text)]" />
              <h2 className="font-editorial text-xl text-[var(--text-primary)]">
                Live Studio Preview &amp; Festival Presets
              </h2>
              <Badge variant="brass">{studio.active_preset}</Badge>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Changes preview instantaneously below across banner photography,
              backgrounds, granular text colors, buttons, badges, and curated
              fonts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleResetToDefault}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Default
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={saving}>
              <Check className="h-3.5 w-3.5" />
              Save &amp; Publish Forever
            </Button>
          </div>
        </div>

        {/* One-Click Presets + Preview Light/Dark Switcher */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              One-Click Editable Presets
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESET_NAMES.map((preset) => {
                const active = studio.active_preset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className={`rounded-[5px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[var(--brand-deep)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-color)]"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="group"
            aria-label="Preview Theme Mode"
            className="inline-flex shrink-0 items-center rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setPreviewMode("light")}
              className={`inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors ${
                previewMode === "light"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
              }`}
            >
              <Sun className="h-3.5 w-3.5" /> Light Mode
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("dark")}
              className={`inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors ${
                previewMode === "dark"
                  ? "bg-[#161C1A] text-[#F7F4EE] border border-[#26302D]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
              }`}
            >
              <Moon className="h-3.5 w-3.5" /> Dark Mode
            </button>
          </div>
        </div>

        {/* Live Mini-Preview Window */}
        {(() => {
          const isDarkPrev = previewMode === "dark";
          const pBg = isDarkPrev ? studio.dark_bg_primary : studio.bg_primary;
          const pSurface = isDarkPrev ? studio.dark_bg_surface : studio.bg_surface;
          const pHeader = isDarkPrev ? studio.dark_header_bg : studio.header_bg;
          const pBorder = isDarkPrev ? studio.dark_border_color : "#DDD7CB";
          const pAccent = isDarkPrev ? studio.dark_accent_primary : studio.accent_primary;
          const pHeading = isDarkPrev ? studio.dark_heading_text_color : studio.heading_text_color;
          const pBody = isDarkPrev ? studio.dark_body_text_color : studio.body_text_color;
          const pMuted = isDarkPrev ? studio.dark_muted_text_color : studio.muted_text_color;
          const pBadgeBg = isDarkPrev ? studio.dark_badge_bg : studio.badge_bg;
          const pBadgeText = isDarkPrev ? studio.dark_badge_text_color : studio.badge_text_color;
          const pLink = isDarkPrev ? studio.dark_badge_text_color : studio.link_hover_color;
          const pStage = isDarkPrev ? "#1D2422" : "#F7F5F0";
          const pBtnBg = isDarkPrev ? "#1E443C" : studio.button_bg;
          const pBtnText = isDarkPrev ? "#F7F4EE" : studio.button_text_color;

          return (
            <div
              className="overflow-hidden rounded-[6px] border"
              style={{
                backgroundColor: pBg,
                borderColor: pBorder,
                ...(studio.page_wallpaper_url
                  ? {
                      backgroundImage: `linear-gradient(${
                        isDarkPrev ? "rgba(14,18,17,0.86), rgba(14,18,17,0.86)" : "rgba(255,255,255,0.68), rgba(255,255,255,0.68)"
                      }), url("${studio.page_wallpaper_url.replace(/"/g, "%22")}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : {}),
              }}
            >
              {/* Mini Header Bar */}
              <div
                className="flex items-center justify-between border-b px-4 py-2.5"
                style={{ backgroundColor: pHeader, borderColor: pBorder }}
              >
                <div className="flex items-center gap-2">
                  {studio.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={studio.logo_url}
                      alt="Site Logo Preview"
                      className="h-6 w-auto max-w-[110px] object-contain"
                    />
                  ) : (
                    <span
                      className="text-base font-semibold"
                      style={{
                        fontFamily: headingFontOpt.cssFamily,
                        color: pHeading,
                      }}
                    >
                      WatchoSpec
                    </span>
                  )}
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: pBadgeBg,
                      color: pBadgeText,
                    }}
                  >
                    {isDarkPrev ? "DARK PREVIEW" : "LIGHT PREVIEW"}
                  </span>
                </div>
                <span
                  className="text-xs font-medium underline underline-offset-4"
                  style={{ color: pLink }}
                >
                  Browse Watches →
                </span>
              </div>

              {/* Live Banner Component */}
              <FestivalBanner settings={previewSettings} isPreview />

              {/* Mini Content Specimen Card */}
              <div className="p-4">
                <div
                  className="flex flex-col gap-4 rounded-[6px] border p-4 sm:flex-row sm:items-center sm:justify-between"
                  style={{ backgroundColor: pSurface, borderColor: pBorder }}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="h-16 w-16 shrink-0 overflow-hidden rounded-[5px] border"
                      style={{ backgroundColor: pStage, borderColor: pBorder }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/watches/tissot-prx-powermatic-80.webp"
                        alt="Tissot PRX preview"
                        className="h-full w-full object-contain p-1.5"
                      />
                    </div>
                    <div className="space-y-1">
                      <p
                        className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                        style={{ color: pAccent }}
                      >
                        SWISS AUTOMATIC · 80 HOURS POWER RESERVE
                      </p>
                      <h3
                        className="text-lg font-semibold"
                        style={{
                          fontFamily: headingFontOpt.cssFamily,
                          color: pHeading,
                        }}
                      >
                        Tissot PRX Powermatic 80 (40mm Blue)
                      </h3>
                      <p
                        className="text-xs"
                        style={{
                          fontFamily: bodyFontOpt.cssFamily,
                          color: pBody,
                        }}
                      >
                        Sapphire crystal with 100 m water resistance in 316L stainless
                        steel.
                      </p>
                      <p
                        className="text-[11px]"
                        style={{
                          fontFamily: bodyFontOpt.cssFamily,
                          color: pMuted,
                        }}
                      >
                        Last verified 04 Dec 2026 · Muted metadata caption example
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span
                      className="rounded-[4px] px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: pBadgeBg,
                        color: pBadgeText,
                      }}
                    >
                      SpecoScore 94
                    </span>
                    <span
                      className="rounded-[5px] px-3.5 py-2 text-xs font-semibold"
                      style={{
                        backgroundColor: pBtnBg,
                        color: pBtnText,
                      }}
                    >
                      Compare Watches
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Card>

      {/* 2. HERO & FESTIVAL BANNER + DEVICE MEDIA UPLOADS */}
      <Card variant="surface" className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[var(--accent-text)]" />
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Hero &amp; Festival Banner + Device Photo Upload
            </h2>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={festivalEnabled}
              onChange={(e) => setFestivalEnabled(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-deep)]"
            />
            Show Campaign Banner
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Banner Badge (optional)"
            value={studio.banner_badge ?? ""}
            onChange={(e) => updateStudioField("banner_badge", e.target.value)}
            placeholder="Leave empty or 'Custom' to hide badge pill"
          />
          <Input
            label="Banner Title"
            value={studio.banner_title}
            onChange={(e) => updateStudioField("banner_title", e.target.value)}
            placeholder="Independence Day Horology Edit"
          />
          <Input
            label="Banner CTA Text"
            value={studio.banner_cta_text}
            onChange={(e) =>
              updateStudioField("banner_cta_text", e.target.value)
            }
            placeholder="Explore Deals"
          />
          <Input
            label="Banner Subtitle"
            value={studio.banner_subtitle}
            onChange={(e) =>
              updateStudioField("banner_subtitle", e.target.value)
            }
            placeholder="Verified INR prices across traditional watchmakers."
          />
          <div className="sm:col-span-2">
            <Input
              label="Banner CTA Link"
              value={studio.banner_cta_link}
              onChange={(e) =>
                updateStudioField("banner_cta_link", e.target.value)
              }
              placeholder="/deals"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-3">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              Banner Height
            </label>
            <Select
              value={studio.banner_height}
              onChange={(e) =>
                updateStudioField(
                  "banner_height",
                  e.target.value as ThemeStudioSettings["banner_height"]
                )
              }
              options={[
                { value: "compact", label: "Compact Strip" },
                { value: "medium", label: "Medium Showcase" },
                { value: "full", label: "Full Campaign Hero" },
              ]}
            />
          </div>

          <div className="space-y-1.5 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-3">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              Scrim Darkness ({studio.overlay_opacity}%)
            </label>
            <input
              type="range"
              min={0}
              max={85}
              value={studio.overlay_opacity}
              onChange={(e) =>
                updateStudioField("overlay_opacity", Number(e.target.value))
              }
              className="mt-2 w-full accent-[var(--brand-deep)]"
            />
          </div>

          <ColorControl
            label="Overlay Tint Color"
            value={studio.overlay_color}
            onChange={(hex) => updateStudioField("overlay_color", hex)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <MediaUploadControl
            label="Hero Banner Photo (Desktop)"
            helperText="JPG, PNG, or WebP up to 10 MB — saved to cloud + /public/uploads/"
            kind="hero"
            value={studio.hero_banner_url}
            onChange={(url) => updateStudioField("hero_banner_url", url)}
            onUploadedItem={handleMediaUploaded}
            placeholder="/images/festival-wallpaper.svg"
          />
          <MediaUploadControl
            label="Hero Banner Photo (Mobile Optional)"
            helperText="Defaults to Desktop hero banner if left blank"
            kind="hero"
            value={studio.hero_mobile_banner_url}
            onChange={(url) => updateStudioField("hero_mobile_banner_url", url)}
            onUploadedItem={handleMediaUploaded}
            placeholder="Optional mobile banner URL"
          />
          <MediaUploadControl
            label="Site Page Background / Wallpaper"
            helperText="Subtle tiled or cover background applied across WatchoSpec pages"
            kind="wallpaper"
            value={studio.page_wallpaper_url}
            onChange={(url) => updateStudioField("page_wallpaper_url", url)}
            onUploadedItem={handleMediaUploaded}
            placeholder="Leave blank for solid theme color"
          />
          <MediaUploadControl
            label="Custom Brand Logo (Navbar)"
            helperText="Replaces text wordmark in the public header when set"
            kind="logo"
            value={studio.logo_url}
            onChange={(url) => updateStudioField("logo_url", url)}
            onUploadedItem={handleMediaUploaded}
            placeholder="Optional logo URL"
          />
        </div>

        {/* Saved Uploaded Photos Gallery */}
        {galleryItems.length > 0 && (
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                Saved Owner Photo Library ({galleryItems.length})
              </p>
              <span className="text-[11px] text-[var(--text-secondary)]">
                Click to reuse any previously uploaded image anytime
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {galleryItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-2.5 text-xs"
                >
                  <div>
                    <div className="h-24 w-full overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.url}
                        alt={item.filename}
                        className="h-full w-full object-contain p-1"
                      />
                    </div>
                    <p className="mt-1.5 truncate font-medium text-[var(--text-primary)]">
                      {item.filename}
                    </p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => updateStudioField("hero_banner_url", item.url)}
                      className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] hover:border-[var(--accent-color)]"
                    >
                      Use Hero
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateStudioField("page_wallpaper_url", item.url)
                      }
                      className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] hover:border-[var(--accent-color)]"
                    >
                      Wallpaper
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStudioField("logo_url", item.url)}
                      className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] hover:border-[var(--accent-color)]"
                    >
                      Logo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(item.url);
                        pushToast("Copied image URL.", "info");
                      }}
                      className="inline-flex items-center gap-0.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] hover:border-[var(--accent-color)]"
                    >
                      <Copy className="h-2.5 w-2.5" /> URL
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* 3. BACKGROUND & SURFACE COLORS */}
      <Card variant="surface" className="p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
          <Palette className="h-4 w-4 text-[var(--accent-text)]" />
          <h2 className="font-editorial text-xl text-[var(--text-primary)]">
            Background, Header &amp; Interactive Surface Colors
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ColorControl
            label="Page Background"
            description="Main light-mode canvas (--bg-primary)"
            value={studio.bg_primary}
            onChange={(hex) => updateStudioField("bg_primary", hex)}
          />
          <ColorControl
            label="Card Surface"
            description="Watch cards & panels (--bg-surface)"
            value={studio.bg_surface}
            onChange={(hex) => updateStudioField("bg_surface", hex)}
          />
          <ColorControl
            label="Navbar / Header"
            description="Top navigation background (--header-bg)"
            value={studio.header_bg}
            onChange={(hex) => updateStudioField("header_bg", hex)}
          />
          <ColorControl
            label="Primary Accent"
            description="Horology brass/gold borders & rings"
            value={studio.accent_primary}
            onChange={(hex) => updateStudioField("accent_primary", hex)}
          />
          <ColorControl
            label="Secondary Deep Tone"
            description="Hero dark backdrop & hover accents"
            value={studio.accent_secondary}
            onChange={(hex) => updateStudioField("accent_secondary", hex)}
          />
          <ColorControl
            label="Button Fill (--button-bg)"
            description="Primary CTA button background"
            value={studio.button_bg}
            onChange={(hex) => updateStudioField("button_bg", hex)}
          />
          <ColorControl
            label="Badge Fill (--badge-bg)"
            description="Pill badges & category tags"
            value={studio.badge_bg}
            onChange={(hex) => updateStudioField("badge_bg", hex)}
          />
        </div>
      </Card>

      {/* 4. GRANULAR INDIVIDUAL TEXT COLORS */}
      <Card variant="surface" className="p-6 space-y-4">
        <div className="border-b border-[var(--border-hairline)] pb-3">
          <h2 className="font-editorial text-xl text-[var(--text-primary)]">
            Granular Text &amp; Link Colors
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Independently customize every text hierarchy with hex inputs and
            quick contrast swatches.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ColorControl
            label="Heading Text Color"
            description="H1/H2 & watch card titles"
            value={studio.heading_text_color}
            onChange={(hex) => updateStudioField("heading_text_color", hex)}
          />
          <ColorControl
            label="Body Text Color"
            description="Paragraphs & specification rows"
            value={studio.body_text_color}
            onChange={(hex) => updateStudioField("body_text_color", hex)}
          />
          <ColorControl
            label="Muted / Caption Color"
            description="Dates, subtitles & helper text"
            value={studio.muted_text_color}
            onChange={(hex) => updateStudioField("muted_text_color", hex)}
          />
          <ColorControl
            label="Banner Title Color"
            description="Campaign banner main headline"
            value={studio.banner_title_color}
            onChange={(hex) => updateStudioField("banner_title_color", hex)}
          />
          <ColorControl
            label="Banner Subtitle Color"
            description="Campaign banner description"
            value={studio.banner_subtitle_color}
            onChange={(hex) => updateStudioField("banner_subtitle_color", hex)}
          />
          <ColorControl
            label="Button Text Color"
            description="Label color inside primary buttons"
            value={studio.button_text_color}
            onChange={(hex) => updateStudioField("button_text_color", hex)}
          />
          <ColorControl
            label="Badge Text Color"
            description="Text color inside badges & pills"
            value={studio.badge_text_color}
            onChange={(hex) => updateStudioField("badge_text_color", hex)}
          />
          <ColorControl
            label="Link & Accent Hover Color"
            description="Brand links, kickers & interactive CTAs"
            value={studio.link_hover_color}
            onChange={(hex) => updateStudioField("link_hover_color", hex)}
          />
        </div>
      </Card>

      {/* 4b. DARK MODE PALETTE OVERRIDES */}
      <Card variant="surface" className="p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
          <Moon className="h-4 w-4 text-[var(--accent-text)]" />
          <div>
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Dark Mode Palette (Obsidian &amp; Brushed Gold)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Dedicated surfaces and readable text tokens applied strictly when
              Dark Mode is toggled on.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <ColorControl
            label="Dark Page Background"
            value={studio.dark_bg_primary}
            onChange={(hex) => updateStudioField("dark_bg_primary", hex)}
          />
          <ColorControl
            label="Dark Card Surface"
            value={studio.dark_bg_surface}
            onChange={(hex) => updateStudioField("dark_bg_surface", hex)}
          />
          <ColorControl
            label="Dark Navbar Header"
            value={studio.dark_header_bg}
            onChange={(hex) => updateStudioField("dark_header_bg", hex)}
          />
          <ColorControl
            label="Dark Hairline Borders"
            value={studio.dark_border_color}
            onChange={(hex) => updateStudioField("dark_border_color", hex)}
          />
          <ColorControl
            label="Dark Champagne Gold"
            value={studio.dark_accent_primary}
            onChange={(hex) => updateStudioField("dark_accent_primary", hex)}
          />
          <ColorControl
            label="Dark Heading Ivory"
            value={studio.dark_heading_text_color}
            onChange={(hex) => updateStudioField("dark_heading_text_color", hex)}
          />
          <ColorControl
            label="Dark Body Alabaster"
            value={studio.dark_body_text_color}
            onChange={(hex) => updateStudioField("dark_body_text_color", hex)}
          />
          <ColorControl
            label="Dark Muted Slate"
            value={studio.dark_muted_text_color}
            onChange={(hex) => updateStudioField("dark_muted_text_color", hex)}
          />
          <ColorControl
            label="Dark Badge Fill"
            value={studio.dark_badge_bg}
            onChange={(hex) => updateStudioField("dark_badge_bg", hex)}
          />
          <ColorControl
            label="Dark Badge Text"
            value={studio.dark_badge_text_color}
            onChange={(hex) => updateStudioField("dark_badge_text_color", hex)}
          />
        </div>
      </Card>

      {/* 5. CURATED HOROLOGY GOOGLE FONTS STUDIO */}
      <Card variant="surface" className="p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
          <Type className="h-4 w-4 text-[var(--accent-text)]" />
          <div>
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Curated Horology Typography Studio
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              9 preloaded Google Fonts with instant live specimen rendering.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-4">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              Heading &amp; Watch Title Font
            </label>
            <Select
              value={studio.heading_font}
              onChange={(e) =>
                updateStudioField(
                  "heading_font",
                  e.target.value as ThemeStudioFontId
                )
              }
              options={CURATED_HOROLOGY_FONTS.map((f) => ({
                value: f.id,
                label: `${f.label} (${f.category})`,
              }))}
            />
            <p
              className="pt-1 text-base font-semibold text-[var(--text-primary)]"
              style={{ fontFamily: headingFontOpt.cssFamily }}
            >
              {headingFontOpt.sampleLine}
            </p>
          </div>

          <div className="space-y-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-4">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              Hero Banner Headline Font
            </label>
            <Select
              value={studio.banner_font}
              onChange={(e) =>
                updateStudioField(
                  "banner_font",
                  e.target.value as ThemeStudioFontId
                )
              }
              options={CURATED_HOROLOGY_FONTS.map((f) => ({
                value: f.id,
                label: `${f.label} (${f.category})`,
              }))}
            />
            <p
              className={`pt-1 text-base text-[var(--text-primary)] ${
                studio.banner_text_style.italic ? "italic" : ""
              } ${studio.banner_text_style.uppercase ? "uppercase" : ""}`}
              style={{
                fontFamily: bannerFontOpt.cssFamily,
                fontWeight: Number(studio.banner_text_style.weight),
              }}
            >
              {bannerFontOpt.sampleLine}
            </p>
          </div>

          <div className="space-y-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-4">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              Body &amp; Spec Sheet Font
            </label>
            <Select
              value={studio.body_font}
              onChange={(e) =>
                updateStudioField(
                  "body_font",
                  e.target.value as ThemeStudioFontId
                )
              }
              options={CURATED_HOROLOGY_FONTS.map((f) => ({
                value: f.id,
                label: `${f.label} (${f.category})`,
              }))}
            />
            <p
              className="pt-1 text-xs text-[var(--text-primary)]"
              style={{ fontFamily: bodyFontOpt.cssFamily }}
            >
              {bodyFontOpt.sampleLine}
            </p>
          </div>
        </div>

        {/* Banner Headline Styling Controls */}
        <div className="grid grid-cols-2 gap-4 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/25 p-4 sm:grid-cols-5">
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
              Banner Size
            </label>
            <Select
              value={studio.banner_text_style.size}
              onChange={(e) =>
                updateStudioField("banner_text_style", {
                  ...studio.banner_text_style,
                  size: e.target.value as ThemeStudioSettings["banner_text_style"]["size"],
                })
              }
              options={[
                { value: "sm", label: "Compact (SM)" },
                { value: "md", label: "Standard (MD)" },
                { value: "lg", label: "Editorial (LG)" },
                { value: "xl", label: "Display (XL)" },
              ]}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
              Weight
            </label>
            <Select
              value={studio.banner_text_style.weight}
              onChange={(e) =>
                updateStudioField("banner_text_style", {
                  ...studio.banner_text_style,
                  weight: e.target.value as ThemeStudioSettings["banner_text_style"]["weight"],
                })
              }
              options={[
                { value: "400", label: "Regular (400)" },
                { value: "500", label: "Medium (500)" },
                { value: "600", label: "SemiBold (600)" },
                { value: "700", label: "Bold (700)" },
              ]}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-[var(--text-primary)]">
              Letter Spacing
            </label>
            <Select
              value={studio.banner_text_style.letter_spacing}
              onChange={(e) =>
                updateStudioField("banner_text_style", {
                  ...studio.banner_text_style,
                  letter_spacing:
                    e.target.value as ThemeStudioSettings["banner_text_style"]["letter_spacing"],
                })
              }
              options={[
                { value: "tight", label: "Tight" },
                { value: "normal", label: "Normal" },
                { value: "wide", label: "Wide" },
                { value: "wider", label: "Editorial Caps" },
              ]}
            />
          </div>

          <label className="flex items-center gap-2 pt-4 text-xs font-medium text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={studio.banner_text_style.italic}
              onChange={(e) =>
                updateStudioField("banner_text_style", {
                  ...studio.banner_text_style,
                  italic: e.target.checked,
                })
              }
              className="h-4 w-4 accent-[var(--brand-deep)]"
            />
            Italic Style
          </label>

          <label className="flex items-center gap-2 pt-4 text-xs font-medium text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={studio.banner_text_style.uppercase}
              onChange={(e) =>
                updateStudioField("banner_text_style", {
                  ...studio.banner_text_style,
                  uppercase: e.target.checked,
                })
              }
              className="h-4 w-4 accent-[var(--brand-deep)]"
            />
            UPPERCASE
          </label>
        </div>
      </Card>

      {/* 6. CONTACT, AFFILIATES & PRO MODE */}
      <Card variant="surface" className="p-6 space-y-4">
        <h2 className="font-editorial text-xl text-[var(--text-primary)]">
          Contact, Footer, Social Links &amp; Affiliates
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Owner Contact Gmail (shown in Footer & Contact page)"
            type="email"
            value={contactGmail}
            onChange={(e) => setContactGmail(e.target.value)}
            required
          />
          <Input
            label="Footer Tagline"
            value={footerTagline}
            onChange={(e) => setFooterTagline(e.target.value)}
            required
          />
          <Input
            label="Amazon India Associate Tag (?tag=)"
            value={amazonTag}
            onChange={(e) => setAmazonTag(e.target.value)}
            placeholder="watchospec-21"
          />
          <Input
            label="Flipkart Affiliate ID (?affid=)"
            value={flipkartTag}
            onChange={(e) => setFlipkartTag(e.target.value)}
            placeholder="watchospec"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Input
            label="Instagram URL"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="https://instagram.com/..."
          />
          <Input
            label="YouTube URL"
            value={youtube}
            onChange={(e) => setYoutube(e.target.value)}
            placeholder="https://youtube.com/..."
          />
          <Input
            label="X (Twitter) URL"
            value={xUrl}
            onChange={(e) => setXUrl(e.target.value)}
            placeholder="https://x.com/..."
          />
          <Input
            label="Pro Mode Price (₹ INR)"
            type="number"
            min={0}
            value={proModePrice}
            onChange={(e) => setProModePrice(e.target.value)}
            required
          />
        </div>
        <label className="flex items-center gap-2.5 pt-1 text-xs font-medium text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={proModeFreePreview}
            onChange={(e) => setProModeFreePreview(e.target.checked)}
            className="h-4 w-4 accent-[var(--brand-deep)]"
          />
          Enable Free Pro Fit Studio Preview (allows visitors to unlock multi-watch wrist fit &amp; skin-tone dial notes interactively)
        </label>
      </Card>

      {saveError && <Alert variant="danger">{saveError}</Alert>}
      {saveWarning && <Alert variant="warning">{saveWarning}</Alert>}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" loading={saving}>
          <Check className="h-4 w-4" />
          Save &amp; Publish Forever
        </Button>
        <Button type="button" variant="secondary" onClick={handleResetToDefault}>
          <RotateCcw className="h-4 w-4" />
          Reset to Default
        </Button>
      </div>
    </form>
  );
}
