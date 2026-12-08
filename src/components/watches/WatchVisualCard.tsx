"use client";

import * as React from "react";
import Image from "next/image";
import { Watch } from "lucide-react";
import {
  getVerifiedBrandModelWatchImage,
  isVerifiedWatchImageUrl,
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
  paddingClass?: string;
  sizes?: string;
  className?: string;
  label?: string;
  priority?: boolean;
}

/**
 * Official typographic studio frame shown when a watch does not yet have a
 * verified front-facing product photograph (or if an image fails to load).
 * Uses a light neutral studio canvas (#F7F6F2) in both light and dark modes.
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
      className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F7F6F2] px-4 text-center"
      aria-label={`${brand} ${model} studio placeholder`}
    >
      <Watch className="h-6 w-6 text-[#6B7378]" strokeWidth={1.5} />
      <div className="w-full max-w-[180px] space-y-0.5">
        <p className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F2A2E]">
          {brand}
        </p>
        <p className="font-mono truncate text-[10px] font-medium text-[#6B7378] tabular-nums">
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
  aspectClass = "aspect-[4/3]",
  paddingClass = "p-4",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  className = "",
  priority = false,
}: WatchVisualCardProps) {
  const [failed, setFailed] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [imageUrl, slug, brand, model]);

  const trimmedUrl = imageUrl?.trim() ?? "";
  const verifiedLocalUrl = getVerifiedBrandModelWatchImage(slug, brand, model);

  // Only allow verified product images or verified HTTPS/Storage URLs passed in.
  const primaryUsable =
    trimmedUrl.length > 0 &&
    (isVerifiedWatchImageUrl(trimmedUrl, brand) ||
      trimmedUrl.startsWith("https://"));

  const displayUrl = !failed
    ? (primaryUsable ? trimmedUrl : verifiedLocalUrl)
    : null;

  return (
    <div
      className={`relative overflow-hidden bg-[#F7F6F2] ${aspectClass} ${className}`}
    >
      {displayUrl ? (
        <>
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-[#EFEAE0]/60"
            />
          )}
          <Image
            src={displayUrl}
            alt={`${brand} ${model} wristwatch`}
            fill
            sizes={sizes}
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => {
              setLoaded(false);
              setFailed(true);
            }}
            className={`object-contain ${paddingClass} mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-105`}
          />
        </>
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
