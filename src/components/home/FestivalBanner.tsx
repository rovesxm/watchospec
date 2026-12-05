"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui";
import { deriveContrastSafeAccent } from "@/lib/domain/contrast";
import { getFontOption, mergeThemeStudioSettings } from "@/lib/domain/theme-studio";
import type { SiteSettings } from "@/types/database";

export interface FestivalBannerOverride {
  enabled: boolean;
  headline: string;
  subtext: string;
  imageUrl: string;
  link: string;
  overlayOpacity: number;
  accentColor: string;
}

export const LOCAL_BANNER_STORAGE_KEY = "watchospec-local-festival-banner";

function hexToRgba(hex: string, alpha: number): string {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.slice(1) : "101214";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function FestivalBanner({
  settings,
  isSampleFallback = false,
  isPreview = false,
}: {
  settings: SiteSettings;
  isSampleFallback?: boolean;
  isPreview?: boolean;
}) {
  const [localOverride, setLocalOverride] =
    React.useState<FestivalBannerOverride | null>(null);

  React.useEffect(() => {
    if (!isSampleFallback || isPreview) return;
    try {
      const raw = window.localStorage.getItem(LOCAL_BANNER_STORAGE_KEY);
      if (raw) {
        setLocalOverride(JSON.parse(raw) as FestivalBannerOverride);
      }
    } catch {
      // ignore invalid storage
    }
  }, [isSampleFallback, isPreview]);

  const studio = React.useMemo(
    () =>
      mergeThemeStudioSettings(settings.theme_studio, {
        festival_banner_headline: settings.festival_banner_headline,
        festival_banner_subtext: settings.festival_banner_subtext,
        festival_banner_image_url: settings.festival_banner_image_url,
        festival_banner_link: settings.festival_banner_link,
        festival_banner_overlay_opacity: settings.festival_banner_overlay_opacity,
        festival_accent_color: settings.festival_accent_color,
      }),
    [settings]
  );

  const enabled = localOverride
    ? localOverride.enabled
    : settings.festival_banner_enabled;
  const headline = localOverride
    ? localOverride.headline
    : studio.banner_title || settings.festival_banner_headline || "";
  const subtext = localOverride
    ? localOverride.subtext
    : studio.banner_subtitle || settings.festival_banner_subtext || "";
  const desktopImageUrl = localOverride
    ? localOverride.imageUrl
    : studio.hero_banner_url || settings.festival_banner_image_url || "";
  const mobileImageUrl = studio.hero_mobile_banner_url || desktopImageUrl;
  const link = localOverride
    ? localOverride.link
    : studio.banner_cta_link || settings.festival_banner_link || "";
  const ctaText = studio.banner_cta_text?.trim() || "Explore Deals";
  const overlayOpacity = localOverride
    ? localOverride.overlayOpacity
    : studio.overlay_opacity ?? settings.festival_banner_overlay_opacity ?? 60;
  const accentHex = localOverride
    ? localOverride.accentColor
    : studio.accent_primary || settings.festival_accent_color || "#A8864A";

  if (!enabled || !headline.trim()) {
    return null;
  }

  const safeAccent = deriveContrastSafeAccent(accentHex);
  const clampedOverlay = Math.max(0, Math.min(85, overlayOpacity)) / 100;
  const overlayRgba = hexToRgba(studio.overlay_color || "#101214", clampedOverlay);
  const bannerFont = getFontOption(studio.banner_font);

  const heightClasses =
    studio.banner_height === "compact"
      ? "py-3 min-h-[68px]"
      : studio.banner_height === "full"
      ? "py-10 sm:py-16 min-h-[168px] sm:min-h-[210px]"
      : "py-5 sm:py-7 min-h-[96px] sm:min-h-[112px]";

  const sizeClass =
    studio.banner_text_style.size === "sm"
      ? "text-base sm:text-lg"
      : studio.banner_text_style.size === "md"
      ? "text-lg sm:text-xl"
      : studio.banner_text_style.size === "xl"
      ? "text-2xl sm:text-4xl"
      : "text-xl sm:text-2xl";

  const trackingClass =
    studio.banner_text_style.letter_spacing === "tight"
      ? "tracking-tight"
      : studio.banner_text_style.letter_spacing === "wide"
      ? "tracking-wide"
      : studio.banner_text_style.letter_spacing === "wider"
      ? "tracking-[0.14em]"
      : "tracking-normal";

  const rawBadge =
    studio.banner_badge !== undefined
      ? studio.banner_badge.trim()
      : studio.active_preset &&
          studio.active_preset !== "Classic Horology" &&
          studio.active_preset !== "Custom"
        ? studio.active_preset.trim()
        : "";
  const badgeLabel =
    !rawBadge || rawBadge.toLowerCase() === "custom" ? null : rawBadge;

  return (
    <section
      aria-label="Seasonal Campaign Banner"
      className="relative overflow-hidden border-b border-[var(--border-hairline)]"
      style={{
        backgroundColor: studio.accent_secondary || "#16302B",
        borderBottomColor: safeAccent?.base ?? accentHex,
      }}
    >
      {desktopImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={desktopImageUrl}
          alt=""
          aria-hidden="true"
          width={1440}
          height={240}
          loading={isPreview ? "lazy" : "eager"}
          fetchPriority={isPreview ? "auto" : "high"}
          decoding="async"
          className="hidden sm:block absolute inset-0 h-full w-full object-cover"
        />
      )}
      {mobileImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mobileImageUrl}
          alt=""
          aria-hidden="true"
          width={640}
          height={240}
          loading={isPreview ? "lazy" : "eager"}
          fetchPriority={isPreview ? "auto" : "high"}
          decoding="async"
          className="sm:hidden absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25"
        style={{
          background: `linear-gradient(110deg, ${accentHex} 0%, transparent 65%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundColor: overlayRgba }}
      />

      <div
        className={`relative mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 ${heightClasses}`}
      >
        <div className="space-y-1.5">
          {(badgeLabel || (isSampleFallback && !localOverride && !isPreview)) && (
            <div className="flex flex-wrap items-center gap-2">
              {badgeLabel && (
                <Badge
                  variant="brass"
                  style={{
                    backgroundColor: studio.badge_bg || "#EFEBE3",
                    borderColor: accentHex,
                    color: studio.badge_text_color || "#7A5C29",
                  }}
                >
                  {badgeLabel}
                </Badge>
              )}
              {isSampleFallback && !localOverride && !isPreview && (
                <Badge variant="sample">Sample Data</Badge>
              )}
            </div>
          )}

          <p
            className={`leading-tight ${sizeClass} ${trackingClass} ${
              studio.banner_text_style.italic ? "italic" : ""
            } ${studio.banner_text_style.uppercase ? "uppercase" : ""}`}
            style={{
              fontFamily: bannerFont.cssFamily,
              fontWeight: Number(studio.banner_text_style.weight) || 600,
              color: studio.banner_title_color || "#F7F4EE",
            }}
          >
            {headline}
          </p>

          {subtext && (
            <p
              className="max-w-2xl text-xs sm:text-sm"
              style={{ color: studio.banner_subtitle_color || "#D8D3C8" }}
            >
              {subtext}
            </p>
          )}
        </div>

        {link && (
          <Link
            href={isPreview ? "#" : link}
            onClick={isPreview ? (e) => e.preventDefault() : undefined}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[5px] border px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: studio.button_bg || "#16302B",
              color: studio.button_text_color || "#F7F4EE",
              borderColor: accentHex,
            }}
          >
            {ctaText} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </section>
  );
}
