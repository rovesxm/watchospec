"use client";

import * as React from "react";
import Image from "next/image";
import { Watch } from "lucide-react";
import {
  getCategoryStudioFallbackImage,
  getVerifiedBrandModelWatchImage,
  isFullBleedWatchPhoto,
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
  paddingClass?: string;
  sizes?: string;
  className?: string;
  label?: string;
  priority?: boolean;
}

/**
 * Fallback typographic frame used only if even the local category studio image
 * fails to load in a disconnected environment.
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
      className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#FFFFFF] px-4 text-center dark:bg-[#1A2622]"
      aria-label={`${brand} ${model} studio placeholder`}
    >
      <Watch
        className="h-6 w-6 text-[#6B7378] dark:text-[#9BA7A2]"
        strokeWidth={1.5}
      />
      <div className="w-full max-w-[180px] space-y-0.5">
        <p className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7378] dark:text-[#9BA7A2]">
          {brand}
        </p>
        <p className="font-mono truncate text-[10px] font-medium text-[#6B7378] tabular-nums dark:text-[#9BA7A2]">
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
  category,
  movementType,
  aspectClass = "aspect-[4/3]",
  paddingClass = "p-3",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  className = "",
  priority = false,
}: WatchVisualCardProps) {
  const [stage, setStage] = React.useState<"primary" | "studio" | "fallback">(
    "primary"
  );
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    setStage("primary");
    setLoaded(false);
  }, [imageUrl, slug, category, movementType]);

  const trimmedUrl = imageUrl?.trim() ?? "";
  const verifiedLocalUrl = getVerifiedBrandModelWatchImage(slug, brand, model);
  const studioCategoryUrl = getCategoryStudioFallbackImage(
    category,
    movementType
  );

  const primaryUsable =
    trimmedUrl.length > 0 &&
    (trimmedUrl.startsWith("https://") || trimmedUrl.startsWith("/")) &&
    !isMismatchedLocalBrandPhoto(trimmedUrl, brand);

  const resolvedPrimary = primaryUsable ? trimmedUrl : verifiedLocalUrl;

  const displayUrl =
    stage === "primary"
      ? resolvedPrimary ?? studioCategoryUrl
      : stage === "studio"
      ? studioCategoryUrl
      : null;

  const isFullBleed = isFullBleedWatchPhoto(displayUrl);
  const fitClass = isFullBleed ? "object-cover" : `object-contain ${paddingClass}`;

  const handleImageError = () => {
    setLoaded(false);
    if (
      stage === "primary" &&
      resolvedPrimary &&
      resolvedPrimary !== studioCategoryUrl
    ) {
      setStage("studio");
    } else if (stage !== "fallback") {
      setStage("fallback");
    }
  };

  return (
    <div
      className={`relative overflow-hidden bg-[#FFFFFF] dark:bg-[#1A2622] ${aspectClass} ${className}`}
    >
      {displayUrl ? (
        <>
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-[#EFEAE0]/50 dark:bg-[#1E2C27]"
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
            onError={handleImageError}
            className={`${fitClass} transition-transform duration-300 ease-out group-hover:scale-105`}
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
