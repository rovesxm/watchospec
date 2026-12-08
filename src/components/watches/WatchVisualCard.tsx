"use client";

import * as React from "react";
import {
  getVerifiedBrandModelWatchImage,
  isMismatchedLocalBrandPhoto,
} from "@/data/watchImages";

export interface WatchVisualCardProps {
  imageUrl?: string | null;
  slug?: string | null;
  brand: string;
  model: string;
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

type SilhouetteKind =
  | "digital"
  | "gshock"
  | "gmt"
  | "diver"
  | "chronograph"
  | "pilot"
  | "skeleton"
  | "integrated"
  | "dress";

function inferSilhouette(
  brand: string,
  model: string,
  category?: string | null,
  movementType?: string | null,
  strapMaterial?: string | null,
  bezel?: string | null
): SilhouetteKind {
  const hay =
    `${brand} ${model} ${category ?? ""} ${movementType ?? ""} ${strapMaterial ?? ""} ${bezel ?? ""}`.toLowerCase();

  if (
    hay.includes("g-shock") ||
    hay.includes("gshock") ||
    hay.includes("ga-2100") ||
    hay.includes("dw-5600") ||
    hay.includes("mudmaster") ||
    hay.includes("frogman")
  ) {
    return "gshock";
  }
  if (
    hay.includes("f-91w") ||
    hay.includes("f91w") ||
    hay.includes("a158") ||
    hay.includes("a168") ||
    hay.includes("royale") ||
    hay.includes("ae-1200") ||
    category === "digital" ||
    movementType === "digital"
  ) {
    return "digital";
  }
  if (hay.includes("skeleton") || hay.includes("open-heart") || hay.includes("open heart") || hay.includes("unico")) {
    return "skeleton";
  }
  if (category === "gmt" || hay.includes("gmt") || hay.includes("zulu") || hay.includes("world time")) {
    return "gmt";
  }
  if (category === "chronograph" || hay.includes("chronograph") || hay.includes("daytona") || hay.includes("speedmaster") || hay.includes("navitimer") || hay.includes("el primero")) {
    return "chronograph";
  }
  if (category === "pilot" || category === "field" || hay.includes("pilot") || hay.includes("field") || hay.includes("flieger") || hay.includes("mark xx") || hay.includes("khaki")) {
    return "pilot";
  }
  if (
    category === "diver" ||
    hay.includes("diver") ||
    hay.includes("submariner") ||
    hay.includes("seamaster") ||
    hay.includes("fifty fathoms") ||
    hay.includes("prospex") ||
    hay.includes("promaster") ||
    hay.includes("pelagos") ||
    hay.includes("black bay") ||
    hay.includes("sea wolf") ||
    hay.includes("unidirectional")
  ) {
    return "diver";
  }
  if (
    hay.includes("integrated") ||
    hay.includes("royal oak") ||
    hay.includes("nautilus") ||
    hay.includes("prx") ||
    hay.includes("tsuyosa") ||
    hay.includes("laureato") ||
    hay.includes("highlife") ||
    hay.includes("overseas") ||
    hay.includes("defy skyline")
  ) {
    return "integrated";
  }
  return "dress";
}

function getDialPalette(dialColor?: string | null): {
  dialFill: string;
  dialRing: string;
  indexStroke: string;
} {
  const d = (dialColor ?? "").toLowerCase();
  if (d.includes("tiffany") || d.includes("glacier") || d.includes("ice")) {
    return { dialFill: "#5FB3C2", dialRing: "#4A99A8", indexStroke: "#10181B" };
  }
  if (d.includes("blue") || d.includes("navy") || d.includes("cobalt")) {
    return { dialFill: "#132944", dialRing: "#0D1E33", indexStroke: "#EDE7D9" };
  }
  if (d.includes("green") || d.includes("emerald") || d.includes("olive")) {
    return { dialFill: "#12352B", dialRing: "#0C261F", indexStroke: "#EDE7D9" };
  }
  if (d.includes("burgundy") || d.includes("red") || d.includes("oxblood") || d.includes("crimson")) {
    return { dialFill: "#4A1822", dialRing: "#371018", indexStroke: "#F2ECE0" };
  }
  if (d.includes("salmon") || d.includes("copper") || d.includes("bronze")) {
    return { dialFill: "#C78A6B", dialRing: "#AE7355", indexStroke: "#1A1B19" };
  }
  if (d.includes("cream") || d.includes("ivory") || d.includes("champagne") || d.includes("gold")) {
    return { dialFill: "#EAE0CA", dialRing: "#D8CDB3", indexStroke: "#1C1E1B" };
  }
  if (d.includes("silver") || d.includes("white") || d.includes("snowflake") || d.includes("opaline")) {
    return { dialFill: "#F2EFE8", dialRing: "#E0DBD0", indexStroke: "#1B1E1B" };
  }
  if (d.includes("grey") || d.includes("gray") || d.includes("anthracite") || d.includes("meteor")) {
    return { dialFill: "#33383B", dialRing: "#25292B", indexStroke: "#EDE7D9" };
  }
  return { dialFill: "#141A18", dialRing: "#0E1210", indexStroke: "#F3EFE4" };
}

function getCaseAndStrapColors(
  caseMaterial?: string | null,
  strapMaterial?: string | null,
  kind?: SilhouetteKind
): { caseFill: string; caseStroke: string; strapFill: string; strapStitch: string } {
  const c = (caseMaterial ?? "").toLowerCase();
  const s = (strapMaterial ?? "").toLowerCase();

  let caseFill = "#37413E";
  let caseStroke = "#C9C1B0";
  if (c.includes("rose gold") || c.includes("pink gold") || c.includes("sedna")) {
    caseFill = "#9E6D55";
    caseStroke = "#E5B49A";
  } else if (c.includes("gold") || c.includes("brass")) {
    caseFill = "#9A7B3E";
    caseStroke = "#E7CA84";
  } else if (c.includes("titanium")) {
    caseFill = "#505756";
    caseStroke = "#B2BAB8";
  } else if (c.includes("ceramic") || c.includes("resin") || c.includes("carbon") || kind === "gshock") {
    caseFill = "#1C2020";
    caseStroke = "#6E7673";
  }

  let strapFill = "#283230";
  let strapStitch = "#465550";
  if (s.includes("leather") || s.includes("alligator") || s.includes("calf") || s.includes("suede")) {
    strapFill = "#4C3122";
    strapStitch = "#8E654A";
  } else if (s.includes("rubber") || s.includes("fkm") || s.includes("resin") || s.includes("silicone") || kind === "gshock") {
    strapFill = "#181C1C";
    strapStitch = "#2E3534";
  } else if (s.includes("nato") || s.includes("fabric") || s.includes("sailcloth") || s.includes("textile")) {
    strapFill = "#2D3B32";
    strapStitch = "#7A8C7E";
  } else if (c.includes("gold")) {
    strapFill = "#8F733A";
    strapStitch = "#D9BC7A";
  } else if (s.includes("bracelet") || s.includes("steel") || s.includes("titanium")) {
    strapFill = "#424B49";
    strapStitch = "#9BA3A0";
  }

  return { caseFill, caseStroke, strapFill, strapStitch };
}

export function HorologicalDialSvg({
  brand,
  model,
  category,
  movementType,
  caseDiameterMm,
  waterResistance,
  dialColor,
  strapMaterial,
  caseMaterial,
  bezel,
  label,
}: {
  brand: string;
  model: string;
  category?: string | null;
  movementType?: string | null;
  caseDiameterMm?: number | null;
  waterResistance?: string | null;
  dialColor?: string | null;
  strapMaterial?: string | null;
  caseMaterial?: string | null;
  bezel?: string | null;
  label?: string;
}) {
  const kind = inferSilhouette(
    brand,
    model,
    category,
    movementType,
    strapMaterial,
    bezel
  );
  const { dialFill, dialRing, indexStroke } = getDialPalette(dialColor);
  const { caseFill, caseStroke, strapFill, strapStitch } =
    getCaseAndStrapColors(caseMaterial, strapMaterial, kind);
  const accentGold = "#C4A05E";
  const shortBrand = brand.length > 14 ? brand.slice(0, 14).toUpperCase() : brand.toUpperCase();

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#172823] via-[#101D1A] to-[#0C1513] p-3 text-[#F7F4EE]">
      {/* Top brand & diameter header */}
      <div className="flex w-full items-center justify-between gap-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#C4A05E]">
        <span className="truncate">{brand}</span>
        {caseDiameterMm ? (
          <span className="shrink-0 rounded border border-[#C4A05E]/35 px-1.5 py-0.5 text-[8px] tabular-nums text-[#E5DEC9]">
            {caseDiameterMm}mm
          </span>
        ) : null}
      </div>

      {/* Category-, case-, strap-, and dial-matched horology SVG */}
      <svg
        viewBox="0 0 200 220"
        className="h-[68%] w-full max-w-[152px]"
        fill="none"
        aria-label={`${brand} ${model} watch illustration`}
      >
        {/* Top & bottom strap or bracelet */}
        <path
          d={kind === "integrated" ? "M66 16 H134 L126 62 H74 L66 16 Z" : "M72 16 H128 L124 62 H76 L72 16 Z"}
          fill={strapFill}
          stroke={strapStitch}
          strokeWidth="1.4"
        />
        <path
          d={kind === "integrated" ? "M74 158 H126 L134 204 H66 L74 158 Z" : "M76 158 H124 L128 204 H72 L76 158 Z"}
          fill={strapFill}
          stroke={strapStitch}
          strokeWidth="1.4"
        />
        <line x1="75" y1="34" x2="125" y2="34" stroke={strapStitch} strokeWidth="1" />
        <line x1="75" y1="48" x2="125" y2="48" stroke={strapStitch} strokeWidth="1" />
        <line x1="75" y1="172" x2="125" y2="172" stroke={strapStitch} strokeWidth="1" />
        <line x1="75" y1="186" x2="125" y2="186" stroke={strapStitch} strokeWidth="1" />

        {/* Case lugs */}
        <path
          d={kind === "integrated"
            ? "M58 68 L74 56 H126 L142 68 L142 152 L126 164 H74 L58 152 Z"
            : "M62 72 L76 58 H124 L138 72 L138 148 L124 162 H76 L62 148 Z"}
          fill={caseFill}
          stroke={caseStroke}
          strokeWidth="1.3"
        />

        {kind === "digital" || kind === "gshock" ? (
          <>
            <rect
              x={kind === "gshock" ? "42" : "46"}
              y={kind === "gshock" ? "56" : "60"}
              width={kind === "gshock" ? "116" : "108"}
              height={kind === "gshock" ? "108" : "100"}
              rx={kind === "gshock" ? "22" : "16"}
              fill={kind === "gshock" ? "#1A1E1E" : caseFill}
              stroke={kind === "gshock" ? "#68706C" : caseStroke}
              strokeWidth={kind === "gshock" ? "3" : "2.2"}
            />
            <rect
              x="58"
              y="74"
              width="84"
              height="68"
              rx="6"
              fill={kind === "gshock" ? "#1F2B24" : "#8DA18F"}
              stroke="#121615"
              strokeWidth="2"
            />
            <text
              x="100"
              y="102"
              textAnchor="middle"
              fill={kind === "gshock" ? "#D5E6D6" : "#121914"}
              fontSize="18"
              fontWeight="700"
              fontFamily="monospace"
            >
              10:08
            </text>
            <text
              x="100"
              y="122"
              textAnchor="middle"
              fill={kind === "gshock" ? "#C4A05E" : "#1D2820"}
              fontSize="7.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              {shortBrand}
            </text>
            <rect x="41" y="84" width="5" height="12" rx="1" fill="#A9A192" />
            <rect x="154" y="84" width="5" height="12" rx="1" fill="#A9A192" />
            <rect x="154" y="122" width="5" height="12" rx="1" fill="#A9A192" />
          </>
        ) : (
          <>
            {/* Crown + pushers */}
            <rect
              x="152"
              y="102"
              width="8"
              height="16"
              rx="2"
              fill={accentGold}
              stroke="#EDE7D9"
              strokeWidth="0.9"
            />
            {kind === "chronograph" && (
              <>
                <rect x="148" y="78" width="6" height="10" rx="1.5" fill={caseStroke} />
                <rect x="148" y="132" width="6" height="10" rx="1.5" fill={caseStroke} />
              </>
            )}

            {/* Outer Metallic Case & Bezel */}
            <circle
              cx="100"
              cy="110"
              r="54"
              fill={kind === "diver" || kind === "gmt" ? "#16201D" : caseFill}
              stroke={caseStroke}
              strokeWidth="2"
            />
            {kind === "gmt" && (
              <>
                <path
                  d="M 48 110 A 52 52 0 0 1 152 110"
                  stroke="#20467A"
                  strokeWidth="7"
                  fill="none"
                />
                <path
                  d="M 152 110 A 52 52 0 0 1 48 110"
                  stroke="#6D1E26"
                  strokeWidth="7"
                  fill="none"
                />
                <polygon points="100,60 96,67 104,67" fill={accentGold} />
              </>
            )}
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
            {kind === "chronograph" && (
              <circle
                cx="100"
                cy="110"
                r="49"
                stroke="#C9C1B0"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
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
            <circle
              cx="100"
              cy="110"
              r="39"
              stroke={dialRing}
              strokeWidth="1"
            />

            {/* Pilot triangle at 12 */}
            {kind === "pilot" && (
              <polygon points="100,72 95,80 105,80" fill={accentGold} />
            )}

            {/* Hour markers */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
              (deg) => {
                if (kind === "pilot" && deg === 0) return null;
                const rad = (deg * Math.PI) / 180;
                const x1 = 100 + Math.sin(rad) * 34;
                const y1 = 110 - Math.cos(rad) * 34;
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

            {/* Dial brand signature */}
            <text
              x="100"
              y="91"
              textAnchor="middle"
              fill={indexStroke}
              fontSize="5.2"
              fontWeight="600"
              letterSpacing="0.8"
            >
              {shortBrand}
            </text>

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
                <line x1="78" y1="119" x2="96" y2="119" stroke={accentGold} strokeWidth="0.7" />
                <line x1="87" y1="110" x2="87" y2="128" stroke={accentGold} strokeWidth="0.7" />
              </g>
            )}

            {/* Chronograph subdials */}
            {kind === "chronograph" && (
              <g>
                <circle cx="82" cy="110" r="9" stroke={accentGold} strokeWidth="0.9" />
                <circle cx="118" cy="110" r="9" stroke={accentGold} strokeWidth="0.9" />
                <circle cx="100" cy="128" r="9" stroke={accentGold} strokeWidth="0.9" />
              </g>
            )}

            {/* GMT 24-hour arrow hand */}
            {kind === "gmt" && (
              <g>
                <line
                  x1="100"
                  y1="110"
                  x2="78"
                  y2="132"
                  stroke="#E06D3B"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <polygon points="75,135 81,134 77,128" fill="#E06D3B" />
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

      {/* Crisp Model Nameplate + WR/category pill */}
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
  slug,
  brand,
  model,
  category,
  movementType,
  caseDiameterMm,
  waterResistance,
  dialColor,
  strapMaterial,
  caseMaterial,
  bezel,
  label,
  aspectClass = "aspect-[4/5]",
  className = "",
  priority = false,
}: WatchVisualCardProps) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [imageUrl, slug]);

  const trimmedUrl = imageUrl?.trim() ?? "";
  const verifiedLocalUrl = getVerifiedBrandModelWatchImage(slug, brand, model);

  // Only allow primary URL if it is https:// OR a /watches/ photo verified to belong to this brand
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
      className={`relative overflow-hidden bg-[var(--watch-stage-bg,#F7F5F0)] dark:ring-1 dark:ring-inset dark:ring-white/10 ${aspectClass} ${className}`}
    >
      {displayUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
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
            if (!failed) {
              setFailed(true);
            }
          }}
          className="h-full w-full object-contain p-2.5 transition-transform duration-150 ease-out hover:will-change-transform group-hover:[transform:scale3d(1.03,1.03,1)]"
        />
      ) : (
        <HorologicalDialSvg
          brand={brand}
          model={model}
          category={category}
          movementType={movementType}
          caseDiameterMm={caseDiameterMm}
          waterResistance={waterResistance}
          dialColor={dialColor}
          strapMaterial={strapMaterial}
          caseMaterial={caseMaterial}
          bezel={bezel}
          label={label}
        />
      )}
    </div>
  );
}
