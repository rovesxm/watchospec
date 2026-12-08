"use client";

import * as React from "react";
import { Watch } from "lucide-react";
import {
  getCategoryStudioFallbackImage,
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
  paddingClass?: string;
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
      className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#EFEAE0]/60 px-4 text-center dark:bg-[#1E2C27]"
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
  aspectClass = "aspect-square",
  paddingClass = "p-5",
  className = "",
  priority = false,
}: WatchVisualCardProps) {
  const [stage, setStage] = React.useState<"primary" | "studio" | "fallback">(
    "primary"
  );

  React.useEffect(() => {
    setStage("primary");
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

  const handleImageError = () => {
    if (stage === "primary" && resolvedPrimary && resolvedPrimary !== studioCategoryUrl) {
      setStage("studio");
    } else if (stage !== "fallback") {
      setStage("fallback");
    }
  };

  return (
    <div
      className={`relative overflow-hidden bg-[#EFEAE0]/60 dark:bg-[#1E2C27] ${aspectClass} ${className}`}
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
          onError={handleImageError}
          className={`h-full w-full object-contain ${paddingClass} transition-transform duration-150 ease-out group-hover:[transform:scale3d(1.03,1.03,1)]`}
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
