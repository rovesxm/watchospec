"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui";
import { deriveContrastSafeAccent } from "@/lib/domain/contrast";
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

export function FestivalBanner({
  settings,
  isSampleFallback = false,
}: {
  settings: SiteSettings;
  isSampleFallback?: boolean;
}) {
  const [localOverride, setLocalOverride] =
    React.useState<FestivalBannerOverride | null>(null);

  React.useEffect(() => {
    if (!isSampleFallback) return;
    try {
      const raw = window.localStorage.getItem(LOCAL_BANNER_STORAGE_KEY);
      if (raw) {
        setLocalOverride(JSON.parse(raw) as FestivalBannerOverride);
      }
    } catch {
      // ignore invalid storage
    }
  }, [isSampleFallback]);

  const enabled = localOverride
    ? localOverride.enabled
    : settings.festival_banner_enabled;
  const headline = localOverride
    ? localOverride.headline
    : settings.festival_banner_headline ?? "";
  const subtext = localOverride
    ? localOverride.subtext
    : settings.festival_banner_subtext ?? "";
  const imageUrl = localOverride
    ? localOverride.imageUrl
    : settings.festival_banner_image_url ?? "";
  const link = localOverride
    ? localOverride.link
    : settings.festival_banner_link ?? "";
  const overlayOpacity = localOverride
    ? localOverride.overlayOpacity
    : settings.festival_banner_overlay_opacity ?? 65;
  const accentHex = localOverride
    ? localOverride.accentColor
    : settings.festival_accent_color ?? "#A8864A";

  if (!enabled || !headline.trim()) {
    return null;
  }

  const safeAccent = deriveContrastSafeAccent(accentHex);
  const clampedOverlay = Math.max(0, Math.min(90, overlayOpacity)) / 100;

  return (
    <section
      aria-label="Seasonal Campaign Banner"
      className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[#16302B] text-[#F7F4EE]"
      style={
        safeAccent
          ? {
              borderBottomColor: safeAccent.base,
            }
          : undefined
      }
    >
      {imageUrl && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${imageUrl}")` }}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundColor: `rgba(16, 18, 20, ${clampedOverlay})` }}
      />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="brass"
              className="border-[#C4A05E] text-[#F7F4EE] bg-black/30"
              style={
                safeAccent
                  ? {
                      borderColor: safeAccent.darkText,
                      color: safeAccent.darkText,
                    }
                  : undefined
              }
            >
              Featured Sale
            </Badge>
            {isSampleFallback && !localOverride && (
              <Badge variant="sample">Sample Data</Badge>
            )}
          </div>
          <p className="font-editorial text-lg text-[#F7F4EE] sm:text-xl">
            {headline}
          </p>
          {subtext && (
            <p className="text-xs text-[#D8D3C8] max-w-2xl">{subtext}</p>
          )}
        </div>

        {link && (
          <Link
            href={link}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[5px] border border-[#C4A05E]/70 bg-[#F7F4EE] px-4 py-2 text-xs font-semibold text-[#15181D] transition-colors hover:bg-[#EFEBE3]"
          >
            Explore Deals <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </section>
  );
}
