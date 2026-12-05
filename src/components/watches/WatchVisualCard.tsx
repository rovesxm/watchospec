"use client";

import * as React from "react";
import { getBrandFallbackWatchImage } from "@/data/watchImages";

export interface WatchVisualCardProps {
  imageUrl?: string | null;
  brand: string;
  model: string;
  category?: string | null;
  movementType?: string | null;
  caseDiameterMm?: number | null;
  crystalMaterial?: string | null;
  waterResistance?: string | null;
  dialColor?: string | null;
  aspectClass?: string;
  className?: string;
  label?: string;
  priority?: boolean;
}

type SilhouetteKind =
  | "digital"
  | "diver"
  | "chronograph"
  | "skeleton"
  | "dress";

function inferSilhouette(
  brand: string,
  model: string,
  category?: string | null,
  movementType?: string | null
): SilhouetteKind {
  const hay = `${brand} ${model} ${category ?? ""} ${movementType ?? ""}`.toLowerCase();
  if (
    hay.includes("f-91w") ||
    hay.includes("f91w") ||
    hay.includes("a158") ||
    hay.includes("dw-5600") ||
    hay.includes("royale") ||
    hay.includes("ae-1200") ||
    category === "digital" ||
    movementType === "digital"
  ) {
    return "digital";
  }
  if (hay.includes("skeleton") || hay.includes("open-heart") || hay.includes("open heart")) {
    return "skeleton";
  }
  if (hay.includes("chronograph") || hay.includes("octane") || hay.includes("chrono")) {
    return "chronograph";
  }
  if (
    category === "diver" ||
    category === "gmt" ||
    hay.includes("duro") ||
    hay.includes("prospex") ||
    hay.includes("havelock") ||
    hay.includes("promaster") ||
    hay.includes("gmt")
  ) {
    return "diver";
  }
  return "dress";
}

function getDialPalette(dialColor?: string | null): {
  dialFill: string;
  indexStroke: string;
} {
  const d = (dialColor ?? "").toLowerCase();
  if (d.includes("blue") || d.includes("navy") || d.includes("ice")) {
    return { dialFill: "#12243A", indexStroke: "#EDE7D9" };
  }
  if (d.includes("green") || d.includes("emerald")) {
    return { dialFill: "#102822", indexStroke: "#EDE7D9" };
  }
  if (d.includes("cream") || d.includes("ivory") || d.includes("champagne")) {
    return { dialFill: "#EAE2CE", indexStroke: "#1C1E1B" };
  }
  if (d.includes("silver") || d.includes("white")) {
    return { dialFill: "#F2EFE8", indexStroke: "#1B1E1B" };
  }
  return { dialFill: "#141A18", indexStroke: "#F3EFE4" };
}

export function HorologicalDialSvg({
  brand,
  model,
  category,
  movementType,
  caseDiameterMm,
  waterResistance,
  dialColor,
  label,
}: {
  brand: string;
  model: string;
  category?: string | null;
  movementType?: string | null;
  caseDiameterMm?: number | null;
  waterResistance?: string | null;
  dialColor?: string | null;
  label?: string;
}) {
  const kind = inferSilhouette(brand, model, category, movementType);
  const { dialFill, indexStroke } = getDialPalette(dialColor);
  const accentGold = "#C4A05E";

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#172823] via-[#101D1A] to-[#0C1513] p-3 text-[#F7F4EE]">
      {/* Subtle brand watermark top */}
      <div className="flex w-full items-center justify-between gap-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#C4A05E]">
        <span className="truncate">{brand}</span>
        {caseDiameterMm ? (
          <span className="shrink-0 rounded border border-[#C4A05E]/35 px-1.5 py-0.5 text-[8px] tabular-nums text-[#E5DEC9]">
            {caseDiameterMm}mm
          </span>
        ) : null}
      </div>

      {/* Precision watch silhouette SVG */}
      <svg
        viewBox="0 0 200 220"
        className="h-[68%] w-full max-w-[148px]"
        fill="none"
        aria-label={`${brand} ${model} watch illustration`}
      >
        {/* Top & bottom strap / bracelet */}
        <path
          d="M72 16 H128 L124 62 H76 L72 16 Z"
          fill="#222C29"
          stroke="#43524D"
          strokeWidth="1.4"
        />
        <path
          d="M76 158 H124 L128 204 H72 L76 158 Z"
          fill="#222C29"
          stroke="#43524D"
          strokeWidth="1.4"
        />
        <line x1="75" y1="34" x2="125" y2="34" stroke="#36443F" strokeWidth="1" />
        <line x1="75" y1="48" x2="125" y2="48" stroke="#36443F" strokeWidth="1" />
        <line x1="75" y1="172" x2="125" y2="172" stroke="#36443F" strokeWidth="1" />
        <line x1="75" y1="186" x2="125" y2="186" stroke="#36443F" strokeWidth="1" />

        {/* Lugs */}
        <path
          d="M62 72 L76 58 H124 L138 72 L138 148 L124 162 H76 L62 148 Z"
          fill="#2A3330"
          stroke="#9E9788"
          strokeWidth="1.3"
        />

        {kind === "digital" ? (
          <>
            {/* Square retro/G-Shock case */}
            <rect
              x="46"
              y="60"
              width="108"
              height="100"
              rx="16"
              fill="#1E2422"
              stroke="#A9A192"
              strokeWidth="2.2"
            />
            <rect
              x="58"
              y="74"
              width="84"
              height="68"
              rx="6"
              fill="#8DA18F"
              stroke="#121615"
              strokeWidth="2"
            />
            <text
              x="100"
              y="102"
              textAnchor="middle"
              fill="#121914"
              fontSize="18"
              fontWeight="700"
              fontFamily="monospace"
            >
              10:10
            </text>
            <text
              x="100"
              y="122"
              textAnchor="middle"
              fill="#1D2820"
              fontSize="8.5"
              fontWeight="600"
              fontFamily="monospace"
            >
              HOROLOGY · 593
            </text>
            {/* Pushers */}
            <rect x="41" y="84" width="5" height="12" rx="1" fill="#A9A192" />
            <rect x="154" y="84" width="5" height="12" rx="1" fill="#A9A192" />
            <rect x="154" y="122" width="5" height="12" rx="1" fill="#A9A192" />
          </>
        ) : (
          <>
            {/* Crown (and chrono pushers if applicable) */}
            <rect
              x="152"
              y="102"
              width="8"
              height="16"
              rx="2"
              fill="#C4A05E"
              stroke="#EDE7D9"
              strokeWidth="0.9"
            />
            {kind === "chronograph" && (
              <>
                <rect x="148" y="78" width="6" height="10" rx="1.5" fill="#B2A894" />
                <rect x="148" y="132" width="6" height="10" rx="1.5" fill="#B2A894" />
              </>
            )}

            {/* Outer Metallic Case & Bezel */}
            <circle
              cx="100"
              cy="110"
              r="54"
              fill={kind === "diver" ? "#16201D" : "#343D3A"}
              stroke="#C9C1B0"
              strokeWidth="2"
            />
            {kind === "diver" && (
              <>
                <circle
                  cx="100"
                  cy="110"
                  r="49"
                  stroke={accentGold}
                  strokeWidth="1.2"
                  strokeDasharray="3 5"
                />
                <polygon points="100,60 96,68 104,68" fill={accentGold} />
              </>
            )}

            {/* Inner Dial */}
            <circle
              cx="100"
              cy="110"
              r="43"
              fill={dialFill}
              stroke={accentGold}
              strokeWidth="1.2"
            />

            {/* Hour markers */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
              (deg) => {
                const rad = (deg * Math.PI) / 180;
                const x1 = 100 + Math.sin(rad) * 35;
                const y1 = 110 - Math.cos(rad) * 35;
                const x2 = 100 + Math.sin(rad) * 40;
                const y2 = 110 - Math.cos(rad) * 40;
                return (
                  <line
                    key={deg}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={deg % 90 === 0 ? accentGold : indexStroke}
                    strokeWidth={deg % 90 === 0 ? "2.4" : "1.3"}
                    strokeLinecap="round"
                  />
                );
              }
            )}

            {/* Open-heart / skeleton wheel */}
            {kind === "skeleton" && (
              <g>
                <circle
                  cx="87"
                  cy="119"
                  r="11"
                  fill="#0E1311"
                  stroke={accentGold}
                  strokeWidth="1.2"
                />
                <circle cx="87" cy="119" r="3" fill={accentGold} />
              </g>
            )}

            {/* Chronograph subdials */}
            {kind === "chronograph" && (
              <g>
                <circle
                  cx="82"
                  cy="110"
                  r="9"
                  stroke={accentGold}
                  strokeWidth="0.9"
                />
                <circle
                  cx="118"
                  cy="110"
                  r="9"
                  stroke={accentGold}
                  strokeWidth="0.9"
                />
                <circle
                  cx="100"
                  cy="128"
                  r="9"
                  stroke={accentGold}
                  strokeWidth="0.9"
                />
              </g>
            )}

            {/* Signature 10:10 Dauphine Hands + Gold Sweep Second */}
            <line
              x1="100"
              y1="110"
              x2="80"
              y2="97"
              stroke={indexStroke}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <line
              x1="100"
              y1="110"
              x2="127"
              y2="90"
              stroke={indexStroke}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <line
              x1="93"
              y1="118"
              x2="122"
              y2="132"
              stroke={accentGold}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="100" cy="110" r="3" fill={accentGold} />
          </>
        )}
      </svg>

      {/* Crisp Model Nameplate + WR pill */}
      <div className="w-full space-y-0.5 border-t border-white/10 pt-1.5 text-center">
        <p className="truncate font-editorial text-[12px] leading-tight text-[#F7F4EE]">
          {model}
        </p>
        <p className="truncate text-[9px] uppercase tracking-[0.14em] text-[#C4A05E]">
          {label ?? waterResistance ?? (movementType ? movementType.replace("_", " ") : "Horology")}
        </p>
      </div>
    </div>
  );
}

export function WatchVisualCard({
  imageUrl,
  brand,
  model,
  category,
  aspectClass = "aspect-[4/5]",
  className = "",
  priority = false,
}: WatchVisualCardProps) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  const trimmedUrl = imageUrl?.trim() ?? "";
  const canUsePrimary =
    !failed &&
    trimmedUrl.length > 0 &&
    (trimmedUrl.startsWith("https://") || trimmedUrl.startsWith("/"));
  const fallbackUrl = getBrandFallbackWatchImage(brand, model, category);
  const displayUrl = canUsePrimary ? trimmedUrl : fallbackUrl;

  return (
    <div
      className={`relative overflow-hidden bg-[var(--watch-stage-bg,#F7F5F0)] dark:ring-1 dark:ring-inset dark:ring-white/10 ${aspectClass} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={displayUrl}
        alt={`${brand} ${model} wristwatch`}
        width={400}
        height={300}
        referrerPolicy="no-referrer"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onError={() => {
          if (!failed && displayUrl !== fallbackUrl) {
            setFailed(true);
          }
        }}
        className="h-full w-full object-contain p-2.5 transition-transform duration-150 ease-out hover:will-change-transform group-hover:[transform:scale3d(1.03,1.03,1)]"
      />
    </div>
  );
}
