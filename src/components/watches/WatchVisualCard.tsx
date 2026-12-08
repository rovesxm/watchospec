"use client";

import * as React from "react";
import { Watch } from "lucide-react";
import {
  getVerifiedBrandModelWatchImage,
  isMismatchedLocalBrandPhoto,
} from "@/data/watchImages";

export interface WatchVisualCardProps {
  imageUrl?: string | null;
  slug?: string | null;
  brand: string;
  model: string;
  referenceNumber?: string | null;
  category?: string | null;
  movementType?: string | null;
  caseDiameterMm?: number | null;
  crystalMaterial?: string | null;
  waterResistance?: string | null;
  dialColor?: string | null;
  strapMaterial?: string | null;
  caseMaterial?: string | null;
  bezel?: string | null;
  aspectClass?: string;
  className?: string;
  label?: string;
  priority?: boolean;
}

/**
 * Clean, official typographic studio placeholder when no verified product photo
 * is attached (or if an external image fails to load). Zero cartoon drawings.
 */
function TypographicStudioFrame({
  brand,
  model,
  referenceNumber,
}: {
  brand: string;
  model: string;
  referenceNumber?: string | null;
}) {
  const refText =
    referenceNumber && referenceNumber.toLowerCase() !== "not available"
      ? `Ref. ${referenceNumber}`
      : model;

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F5F5F7] px-4 text-center dark:bg-[#1A1A1A]"
      aria-label={`${brand} ${model} studio placeholder`}
    >
      <Watch
        className="h-6 w-6 text-[#9CA3AF] dark:text-[#6B7280]"
        strokeWidth={1.5}
      />
      <div className="w-full max-w-[180px] space-y-0.5">
        <p className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280] dark:text-[#9CA3AF]">
          {brand}
        </p>
        <p className="truncate text-[10px] font-medium text-[#9CA3AF] tabular-nums dark:text-[#6B7280]">
          {refText}
        </p>
      </div>
    </div>
  );
}

export function WatchVisualCard({
  imageUrl,
  slug,
  brand,
  model,
  referenceNumber,
  aspectClass = "aspect-square",
  className = "",
  priority = false,
}: WatchVisualCardProps) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [imageUrl, slug]);

  const trimmedUrl = imageUrl?.trim() ?? "";
  const verifiedLocalUrl = getVerifiedBrandModelWatchImage(slug, brand, model);

  // Strict 2-tier visual resolver:
  // 1) Verified loadable model-accurate photograph (zero cross-brand fallback)
  // 2) Official typographic studio frame on neutral #F5F5F7 / #1A1A1A
  const primaryUsable =
    !failed &&
    trimmedUrl.length > 0 &&
    (trimmedUrl.startsWith("https://") || trimmedUrl.startsWith("/")) &&
    !isMismatchedLocalBrandPhoto(trimmedUrl, brand);

  const displayUrl = primaryUsable
    ? trimmedUrl
    : !failed && verifiedLocalUrl
    ? verifiedLocalUrl
    : null;

  return (
    <div
      className={`relative overflow-hidden bg-[#F5F5F7] dark:bg-[#1A1A1A] ${aspectClass} ${className}`}
    >
      {displayUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={displayUrl}
          alt={`${brand} ${model} wristwatch`}
          width={400}
          height={400}
          referrerPolicy="no-referrer"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onError={() => {
            if (!failed) {
              setFailed(true);
            }
          }}
          className="h-full w-full object-contain p-4 transition-transform duration-150 ease-out group-hover:[transform:scale3d(1.03,1.03,1)]"
        />
      ) : (
        <TypographicStudioFrame
          brand={brand}
          model={model}
          referenceNumber={referenceNumber}
        />
      )}
    </div>
  );
}
