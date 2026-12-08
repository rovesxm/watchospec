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
  | "fluted_dress"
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
  if (
    hay.includes("skeleton") ||
    hay.includes("open-heart") ||
    hay.includes("open heart") ||
    hay.includes("unico")
  ) {
    return "skeleton";
  }
  if (
    category === "gmt" ||
    hay.includes("gmt") ||
    hay.includes("zulu") ||
    hay.includes("world time")
  ) {
    return "gmt";
  }
  if (
    category === "chronograph" ||
    hay.includes("chronograph") ||
    hay.includes("daytona") ||
    hay.includes("speedmaster") ||
    hay.includes("navitimer") ||
    hay.includes("el primero")
  ) {
    return "chronograph";
  }
  if (
    category === "pilot" ||
    category === "field" ||
    hay.includes("pilot") ||
    hay.includes("field") ||
    hay.includes("flieger") ||
    hay.includes("mark xx") ||
    hay.includes("khaki")
  ) {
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
    hay.includes("datejust") ||
    hay.includes("day-date") ||
    hay.includes("fluted")
  ) {
    return "fluted_dress";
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
  center: string;
  edge: string;
  indexStroke: string;
  subdialBg: string;
} {
  const d = (dialColor ?? "").toLowerCase();
  if (d.includes("tiffany") || d.includes("glacier") || d.includes("ice")) {
    return { center: "#7CCBD8", edge: "#3F8E9D", indexStroke: "#11181C", subdialBg: "#5CAAB8" };
  }
  if (d.includes("blue") || d.includes("navy") || d.includes("cobalt")) {
    return { center: "#1F436E", edge: "#0C1B31", indexStroke: "#F5F2EA", subdialBg: "#122B4B" };
  }
  if (d.includes("green") || d.includes("emerald") || d.includes("olive")) {
    return { center: "#1B4E3E", edge: "#0B241C", indexStroke: "#F5F2EA", subdialBg: "#123429" };
  }
  if (d.includes("burgundy") || d.includes("red") || d.includes("oxblood") || d.includes("crimson")) {
    return { center: "#6E2330", edge: "#340D15", indexStroke: "#F7F3E8", subdialBg: "#49141E" };
  }
  if (d.includes("salmon") || d.includes("copper") || d.includes("bronze")) {
    return { center: "#DDA082", edge: "#9F6346", indexStroke: "#171715", subdialBg: "#BE8163" };
  }
  if (d.includes("cream") || d.includes("ivory") || d.includes("champagne") || d.includes("gold")) {
    return { center: "#F4ECD6", edge: "#CFC2A1", indexStroke: "#1A1B18", subdialBg: "#DFD4B8" };
  }
  if (d.includes("silver") || d.includes("white") || d.includes("snowflake") || d.includes("opaline")) {
    return { center: "#FAF8F3", edge: "#DCD6CA", indexStroke: "#17191B", subdialBg: "#EAE5DA" };
  }
  if (d.includes("grey") || d.includes("gray") || d.includes("anthracite") || d.includes("meteor")) {
    return { center: "#4B5257", edge: "#24282B", indexStroke: "#F4F1E8", subdialBg: "#31363A" };
  }
  return { center: "#22272D", edge: "#0D1014", indexStroke: "#F6F3EB", subdialBg: "#15191E" };
}

function getMetalAndStrapPalette(
  caseMaterial?: string | null,
  strapMaterial?: string | null,
  kind?: SilhouetteKind
): {
  metalLight: string;
  metalMid: string;
  metalDark: string;
  strapBase: string;
  strapHighlight: string;
  strapBorder: string;
  isMetalBracelet: boolean;
} {
  const c = (caseMaterial ?? "").toLowerCase();
  const s = (strapMaterial ?? "").toLowerCase();

  let metalLight = "#EAECEF";
  let metalMid = "#A8AFB7";
  let metalDark = "#5D646C";

  if (c.includes("rose gold") || c.includes("pink gold") || c.includes("sedna")) {
    metalLight = "#F3CEBA";
    metalMid = "#C99377";
    metalDark = "#7C513B";
  } else if (c.includes("gold") || c.includes("brass")) {
    metalLight = "#F4E0A0";
    metalMid = "#C8A44D";
    metalDark = "#7D6224";
  } else if (c.includes("titanium")) {
    metalLight = "#C4CAC9";
    metalMid = "#7E8685";
    metalDark = "#484E4D";
  } else if (
    c.includes("ceramic") ||
    c.includes("resin") ||
    c.includes("carbon") ||
    kind === "gshock"
  ) {
    metalLight = "#4B5158";
    metalMid = "#262B31";
    metalDark = "#121519";
  }

  let strapBase = "#9FA7AF";
  let strapHighlight = "#CED4DA";
  let strapBorder = "#616870";
  let isMetalBracelet = true;

  if (s.includes("leather") || s.includes("alligator") || s.includes("calf") || s.includes("suede")) {
    isMetalBracelet = false;
    strapBase = "#523322";
    strapHighlight = "#6E4731";
    strapBorder = "#331E13";
  } else if (
    s.includes("rubber") ||
    s.includes("fkm") ||
    s.includes("resin") ||
    s.includes("silicone") ||
    kind === "gshock"
  ) {
    isMetalBracelet = false;
    strapBase = "#202429";
    strapHighlight = "#323840";
    strapBorder = "#121518";
  } else if (
    s.includes("nato") ||
    s.includes("fabric") ||
    s.includes("sailcloth") ||
    s.includes("textile")
  ) {
    isMetalBracelet = false;
    strapBase = "#2F3E34";
    strapHighlight = "#45594B";
    strapBorder = "#1B251F";
  } else if (c.includes("gold")) {
    strapBase = "#B8933F";
    strapHighlight = "#E2C374";
    strapBorder = "#73581E";
  } else if (c.includes("titanium")) {
    strapBase = "#747C7B";
    strapHighlight = "#9DA5A4";
    strapBorder = "#454B4A";
  }

  return {
    metalLight,
    metalMid,
    metalDark,
    strapBase,
    strapHighlight,
    strapBorder,
    isMetalBracelet,
  };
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
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const kind = inferSilhouette(
    brand,
    model,
    category,
    movementType,
    strapMaterial,
    bezel
  );
  const { center, edge, indexStroke, subdialBg } = getDialPalette(dialColor);
  const {
    metalLight,
    metalMid,
    metalDark,
    strapBase,
    strapHighlight,
    strapBorder,
    isMetalBracelet,
  } = getMetalAndStrapPalette(caseMaterial, strapMaterial, kind);

  const accentGold = "#D4AF37";
  const shortBrand =
    brand.length > 14 ? brand.slice(0, 14).toUpperCase() : brand.toUpperCase();
  const isPepsi = `${model} ${bezel ?? ""}`.toLowerCase().includes("pepsi");
  const isBatman = `${model} ${bezel ?? ""}`.toLowerCase().includes("batman");

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[var(--watch-stage-bg,#F5F2EC)] p-2.5">
      {/* Soft overhead studio vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_44%,rgba(255,255,255,0.65),rgba(17,19,21,0.06))] dark:bg-[radial-gradient(circle_at_50%_44%,rgba(255,255,255,0.07),rgba(0,0,0,0.45))]"
      />

      {/* Top right subtle diameter pill */}
      {caseDiameterMm ? (
        <span className="absolute right-2 top-2 z-10 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-1.5 py-0.5 font-mono text-[9px] font-medium text-[var(--text-secondary)] tabular-nums">
          {caseDiameterMm}mm
        </span>
      ) : null}

      <svg
        viewBox="0 0 220 240"
        className="relative z-10 h-full w-full max-h-[210px] max-w-[190px] drop-shadow-[0_8px_14px_rgba(0,0,0,0.22)]"
        fill="none"
        aria-label={`${brand} ${model} studio timepiece`}
      >
        <defs>
          <linearGradient id={`metal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={metalLight} />
            <stop offset="48%" stopColor={metalMid} />
            <stop offset="100%" stopColor={metalDark} />
          </linearGradient>
          <linearGradient id={`strap-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={strapBorder} />
            <stop offset="30%" stopColor={strapHighlight} />
            <stop offset="68%" stopColor={strapBase} />
            <stop offset="100%" stopColor={strapBorder} />
          </linearGradient>
          <radialGradient id={`dial-${uid}`} cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor={center} />
            <stop offset="100%" stopColor={edge} />
          </radialGradient>
        </defs>

        {/* Top & Bottom Bracelet / Strap */}
        <path
          d={
            kind === "integrated"
              ? "M70 12 H150 L142 66 H78 L70 12 Z"
              : "M78 12 H142 L138 66 H82 L78 12 Z"
          }
          fill={`url(#strap-${uid})`}
          stroke={strapBorder}
          strokeWidth="1.2"
        />
        <path
          d={
            kind === "integrated"
              ? "M78 174 H142 L150 228 H70 L78 174 Z"
              : "M82 174 H138 L142 228 H78 L82 174 Z"
          }
          fill={`url(#strap-${uid})`}
          stroke={strapBorder}
          strokeWidth="1.2"
        />

        {/* Bracelet links or leather contrast stitching */}
        {isMetalBracelet ? (
          <g stroke={strapBorder} strokeWidth="0.9" opacity="0.75">
            <line x1="80" y1="26" x2="140" y2="26" />
            <line x1="81" y1="40" x2="139" y2="40" />
            <line x1="82" y1="53" x2="138" y2="53" />
            <line x1="82" y1="187" x2="138" y2="187" />
            <line x1="81" y1="200" x2="139" y2="200" />
            <line x1="80" y1="214" x2="140" y2="214" />
            <line x1="99" y1="14" x2="99" y2="65" />
            <line x1="121" y1="14" x2="121" y2="65" />
            <line x1="99" y1="175" x2="99" y2="226" />
            <line x1="121" y1="175" x2="121" y2="226" />
          </g>
        ) : (
          <g stroke="#D4AF37" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.55">
            <line x1="86" y1="16" x2="86" y2="62" />
            <line x1="134" y1="16" x2="134" y2="62" />
            <line x1="86" y1="178" x2="86" y2="224" />
            <line x1="134" y1="178" x2="134" y2="224" />
          </g>
        )}

        {/* Sculpted Case Lugs */}
        <path
          d={
            kind === "integrated"
              ? "M62 72 L78 56 H142 L158 72 L158 168 L142 184 H78 L62 168 Z"
              : "M68 74 L82 58 H138 L152 74 L152 166 L138 182 H82 L68 166 Z"
          }
          fill={`url(#metal-${uid})`}
          stroke={metalDark}
          strokeWidth="1.2"
        />

        {kind === "digital" || kind === "gshock" ? (
          <>
            <rect
              x={kind === "gshock" ? "44" : "50"}
              y={kind === "gshock" ? "56" : "62"}
              width={kind === "gshock" ? "132" : "120"}
              height={kind === "gshock" ? "128" : "116"}
              rx={kind === "gshock" ? "26" : "18"}
              fill={`url(#metal-${uid})`}
              stroke={metalDark}
              strokeWidth="2.2"
            />
            <rect
              x="60"
              y="76"
              width="100"
              height="88"
              rx="10"
              fill="#15191E"
              stroke={metalLight}
              strokeWidth="1.2"
            />
            <rect
              x="68"
              y="84"
              width="84"
              height="68"
              rx="5"
              fill={kind === "gshock" ? "#1E2B24" : "#9AAEA0"}
              stroke="#0C100E"
              strokeWidth="1.6"
            />
            <text
              x="110"
              y="100"
              textAnchor="middle"
              fill={kind === "gshock" ? "#D4AF37" : "#18211C"}
              fontSize="7"
              fontWeight="700"
              fontFamily="monospace"
              letterSpacing="1"
            >
              {shortBrand}
            </text>
            <text
              x="110"
              y="124"
              textAnchor="middle"
              fill={kind === "gshock" ? "#E2EFE4" : "#111813"}
              fontSize="21"
              fontWeight="700"
              fontFamily="monospace"
            >
              10:08
            </text>
            <text
              x="110"
              y="141"
              textAnchor="middle"
              fill={kind === "gshock" ? "#98B89E" : "#223027"}
              fontSize="7"
              fontWeight="600"
              fontFamily="monospace"
            >
              DEC 08 · WR 200M
            </text>
            <rect x="44" y="88" width="6" height="14" rx="1.5" fill={metalLight} />
            <rect x="170" y="88" width="6" height="14" rx="1.5" fill={metalLight} />
            <rect x="170" y="136" width="6" height="14" rx="1.5" fill={metalLight} />
          </>
        ) : (
          <>
            {/* Fluted Crown & Chrono Pushers */}
            <rect
              x="167"
              y="110"
              width="10"
              height="20"
              rx="2.5"
              fill={`url(#metal-${uid})`}
              stroke={metalDark}
              strokeWidth="1"
            />
            {kind === "chronograph" && (
              <>
                <rect x="161" y="84" width="8" height="12" rx="2" fill={`url(#metal-${uid})`} stroke={metalDark} strokeWidth="0.9" />
                <rect x="161" y="144" width="8" height="12" rx="2" fill={`url(#metal-${uid})`} stroke={metalDark} strokeWidth="0.9" />
              </>
            )}

            {/* Outer Brushed Case Ring */}
            <circle
              cx="110"
              cy="120"
              r="60"
              fill={`url(#metal-${uid})`}
              stroke={metalDark}
              strokeWidth="1.5"
            />

            {/* Bezel Styling */}
            {(kind === "diver" || kind === "gmt") && (
              <>
                <circle
                  cx="110"
                  cy="120"
                  r="56"
                  fill={kind === "diver" ? "#151A20" : "#132238"}
                  stroke={metalDark}
                  strokeWidth="1"
                />
                {kind === "gmt" && (
                  <>
                    <path
                      d="M 57 120 A 53 53 0 0 1 163 120"
                      stroke={isBatman ? "#161B22" : "#1D447B"}
                      strokeWidth="8"
                      fill="none"
                    />
                    <path
                      d="M 163 120 A 53 53 0 0 1 57 120"
                      stroke={isPepsi ? "#821D27" : isBatman ? "#1F4F8C" : "#6F1D26"}
                      strokeWidth="8"
                      fill="none"
                    />
                  </>
                )}
                <circle
                  cx="110"
                  cy="120"
                  r="52"
                  stroke="#E5E1D6"
                  strokeWidth="1"
                  strokeDasharray="1.5 6.8"
                  opacity="0.7"
                />
                <polygon points="110,64 105.5,72 114.5,72" fill={accentGold} />
                <circle cx="110" cy="67.5" r="1.5" fill="#FAF8F5" />
              </>
            )}

            {kind === "fluted_dress" && (
              <circle
                cx="110"
                cy="120"
                r="55"
                stroke={metalLight}
                strokeWidth="3.5"
                strokeDasharray="2 2.2"
              />
            )}

            {kind === "chronograph" && (
              <circle
                cx="110"
                cy="120"
                r="55"
                fill="#181C22"
                stroke="#C9C3B6"
                strokeWidth="0.9"
                strokeDasharray="1.2 4.2"
              />
            )}

            {/* Inner Sunburst Dial */}
            <circle
              cx="110"
              cy="120"
              r="47"
              fill={`url(#dial-${uid})`}
              stroke={metalDark}
              strokeWidth="1.2"
            />
            <circle
              cx="110"
              cy="120"
              r="44"
              stroke={indexStroke}
              strokeWidth="0.5"
              opacity="0.25"
            />

            {/* Pilot triangle at 12 */}
            {kind === "pilot" && (
              <polygon points="110,77 104.5,86 115.5,86" fill={accentGold} />
            )}

            {/* Applied Baton / Diver Hour Indices */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              if (kind === "pilot" && deg === 0) return null;
              if (kind !== "chronograph" && kind !== "skeleton" && deg === 90) return null;
              const rad = (deg * Math.PI) / 180;
              if (kind === "diver" && deg % 90 !== 0) {
                const cx = 110 + Math.sin(rad) * 39;
                const cy = 120 - Math.cos(rad) * 39;
                return (
                  <circle
                    key={deg}
                    cx={cx}
                    cy={cy}
                    r="2.4"
                    fill="#FAF8F5"
                    stroke={accentGold}
                    strokeWidth="0.6"
                  />
                );
              }
              const x1 = 110 + Math.sin(rad) * 36;
              const y1 = 120 - Math.cos(rad) * 36;
              const x2 = 110 + Math.sin(rad) * 43;
              const y2 = 120 - Math.cos(rad) * 43;
              return (
                <line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={deg % 90 === 0 ? accentGold : indexStroke}
                  strokeWidth={deg === 0 ? "3" : deg % 90 === 0 ? "2.4" : "1.5"}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Date aperture at 3 o'clock (clean studio touch) */}
            {kind !== "chronograph" && kind !== "skeleton" && (
              <g>
                <rect
                  x="145"
                  y="115.5"
                  width="9"
                  height="9"
                  rx="1.2"
                  fill="#FAF8F5"
                  stroke={accentGold}
                  strokeWidth="0.8"
                />
                <text
                  x="149.5"
                  y="122"
                  textAnchor="middle"
                  fill="#111315"
                  fontSize="5.8"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  8
                </text>
              </g>
            )}

            {/* Dial brand signature */}
            <text
              x="110"
              y="99"
              textAnchor="middle"
              fill={indexStroke}
              fontSize="5.6"
              fontWeight="700"
              letterSpacing="1.1"
            >
              {shortBrand}
            </text>

            {/* Openworked Skeleton Escapement & Bridges */}
            {kind === "skeleton" && (
              <g>
                <circle
                  cx="96"
                  cy="132"
                  r="13"
                  fill="#101317"
                  stroke={accentGold}
                  strokeWidth="1.4"
                />
                <circle cx="96" cy="132" r="9" stroke={metalMid} strokeWidth="0.8" />
                <circle cx="96" cy="132" r="3" fill="#B23A48" />
                <line x1="84" y1="132" x2="108" y2="132" stroke={accentGold} strokeWidth="0.8" />
                <line x1="96" y1="120" x2="96" y2="144" stroke={accentGold} strokeWidth="0.8" />
                <circle
                  cx="126"
                  cy="128"
                  r="9"
                  fill="#181C22"
                  stroke={metalMid}
                  strokeWidth="1"
                  strokeDasharray="2 1.5"
                />
              </g>
            )}

            {/* Tri-Compax Chronograph Subdials */}
            {kind === "chronograph" && (
              <g>
                <circle cx="89" cy="120" r="10" fill={subdialBg} stroke={accentGold} strokeWidth="0.9" />
                <line x1="89" y1="120" x2="89" y2="113" stroke={indexStroke} strokeWidth="1" />
                <circle cx="131" cy="120" r="10" fill={subdialBg} stroke={accentGold} strokeWidth="0.9" />
                <line x1="131" y1="120" x2="136" y2="116" stroke={indexStroke} strokeWidth="1" />
                <circle cx="110" cy="141" r="10" fill={subdialBg} stroke={accentGold} strokeWidth="0.9" />
                <line x1="110" y1="141" x2="110" y2="134" stroke={accentGold} strokeWidth="1" />
              </g>
            )}

            {/* GMT 24-hour arrow hand */}
            {kind === "gmt" && (
              <g>
                <line
                  x1="110"
                  y1="120"
                  x2="85"
                  y2="145"
                  stroke="#E05A2B"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <polygon points="81,149 88,147 83,142" fill="#E05A2B" />
              </g>
            )}

            {/* Signature 10:10 Dauphine Hands + Gold Sweep Second */}
            <line
              x1="110"
              y1="120"
              x2="88"
              y2="106"
              stroke={indexStroke}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1="110"
              y1="120"
              x2="139"
              y2="98"
              stroke={indexStroke}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="102"
              y1="129"
              x2="133"
              y2="145"
              stroke={accentGold}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="110" cy="120" r="3.2" fill={accentGold} stroke="#111315" strokeWidth="0.7" />
          </>
        )}
      </svg>

      {label ? (
        <span className="absolute bottom-2 left-2 z-10 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
          {label}
        </span>
      ) : waterResistance ? (
        <span className="sr-only">{waterResistance}</span>
      ) : null}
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

  // Strict 2-tier visual resolver:
  // 1) Verified loadable model-accurate photograph (zero cross-brand fallback)
  // 2) Spec-matched photorealistic layered studio SVG dial render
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
      className={`relative overflow-hidden bg-[var(--watch-stage-bg,#F5F2EC)] dark:ring-1 dark:ring-inset dark:ring-white/10 ${aspectClass} ${className}`}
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
