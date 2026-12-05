import type {
  ProGuideSettings,
  WatchWithRelations,
} from "@/types/database";
import { DEFAULT_SITE_SETTINGS } from "@/types/database";

export type FitVerdict =
  | "Ideal Everyday Fit"
  | "Compact Vintage Fit"
  | "Bold Statement Fit"
  | "May Overhang Smaller Wrists";

export type SkinUndertone = "fair_cool" | "wheatish_warm" | "dusky_deep";

export type OutfitOccasion =
  | "office_formals"
  | "ethnic_festive"
  | "casual_everyday";

export interface WristPreset {
  label: string;
  inchesLabel: string;
  cm: number;
  inches: number;
}

export const WRIST_CIRCUMFERENCE_PRESETS: WristPreset[] = [
  { label: "Slender", inchesLabel: '5.5"', cm: 14.0, inches: 5.5 },
  { label: "Compact", inchesLabel: '6.0"', cm: 15.2, inches: 6.0 },
  { label: "Standard", inchesLabel: '6.5"', cm: 16.5, inches: 6.5 },
  { label: "Medium-Large", inchesLabel: '7.0"', cm: 17.8, inches: 7.0 },
  { label: "Broad", inchesLabel: '7.5"', cm: 19.0, inches: 7.5 },
  { label: "Statement", inchesLabel: '8.0+"', cm: 20.5, inches: 8.1 },
];

export const SKIN_UNDERTONE_OPTIONS: Array<{
  id: SkinUndertone;
  label: string;
  subtext: string;
  swatchHex: string;
}> = [
  {
    id: "fair_cool",
    label: "Fair / Cool",
    subtext: "Porcelain to light rose or neutral cool undertones",
    swatchHex: "#E8C9B8",
  },
  {
    id: "wheatish_warm",
    label: "Wheatish / Warm",
    subtext: "Golden, olive, and sun-kissed medium Indian skin tones",
    swatchHex: "#C69062",
  },
  {
    id: "dusky_deep",
    label: "Dusky / Deep",
    subtext: "Rich caramel, bronze, and deep espresso skin tones",
    swatchHex: "#7A4B31",
  },
];

export const OCCASION_OPTIONS: Array<{
  id: OutfitOccasion;
  label: string;
  subtext: string;
}> = [
  {
    id: "office_formals",
    label: "Office / Formals",
    subtext: "Shirts, blazers, crisp trousers & monochrome tailoring",
  },
  {
    id: "ethnic_festive",
    label: "Ethnic / Festive",
    subtext: "Kurtas, bandhgalas, sherwanis, silk sarees & weddings",
  },
  {
    id: "casual_everyday",
    label: "Casual / Everyday",
    subtext: "Denim, chinos, polos, weekend travel & monsoon wear",
  },
];

export interface WristFitSummary {
  wristCm: number;
  wristInches: number;
  wristSpanMm: number;
  idealDiameterMinMm: number;
  idealDiameterMaxMm: number;
  idealLugToLugMinMm: number;
  idealLugToLugMaxMm: number;
  maxComfortLugToLugMm: number;
}

export interface WatchWristFitEvaluation {
  summary: WristFitSummary;
  caseDiameterMm: number | null;
  lugToLugMm: number;
  isLugToLugEstimated: boolean;
  wristOccupancyPct: number;
  barWidthPct: number;
  verdict: FitVerdict;
  tone: "success" | "info" | "warning" | "danger";
  explanation: string;
}

export function cmToInches(cm: number): number {
  return Number((cm / 2.54).toFixed(2));
}

export function inchesToCm(inches: number): number {
  return Number((inches * 2.54).toFixed(1));
}

export function clampWristCm(cm: number): number {
  if (!Number.isFinite(cm)) return 16.5;
  return Math.min(21.0, Math.max(13.8, Number(cm.toFixed(1))));
}

export function computeWristFitSummary(
  wristCmInput: number,
  guideSettings?: Partial<ProGuideSettings> | null
): WristFitSummary {
  const wristCm = clampWristCm(wristCmInput);
  const wristMm = wristCm * 10;
  const cfg = {
    ...DEFAULT_SITE_SETTINGS.pro_guide_settings,
    ...(guideSettings ?? {}),
  };

  const wristSpanMm = Number((wristMm * cfg.wrist_span_ratio).toFixed(1));
  const idealBaseDiameter = wristMm * cfg.diameter_base_ratio;
  const idealDiameterMinMm = Math.max(
    33,
    Number((idealBaseDiameter - 2.5).toFixed(1))
  );
  const idealDiameterMaxMm = Math.min(
    45,
    Number((idealBaseDiameter + 2.5).toFixed(1))
  );
  const idealLugToLugMinMm = Number(
    (wristSpanMm * cfg.lug_to_lug_min_ratio).toFixed(1)
  );
  const idealLugToLugMaxMm = Number(
    (wristSpanMm * cfg.lug_to_lug_max_ratio).toFixed(1)
  );
  const maxComfortLugToLugMm = Number((wristSpanMm * 0.98).toFixed(1));

  return {
    wristCm,
    wristInches: cmToInches(wristCm),
    wristSpanMm,
    idealDiameterMinMm,
    idealDiameterMaxMm,
    idealLugToLugMinMm,
    idealLugToLugMaxMm,
    maxComfortLugToLugMm,
  };
}

export function evaluateWatchWristFit(
  watch: Pick<
    WatchWithRelations,
    "name" | "case_diameter_mm" | "lug_to_lug_mm" | "case_thickness_mm"
  >,
  wristCmInput: number,
  guideSettings?: Partial<ProGuideSettings> | null
): WatchWristFitEvaluation {
  const summary = computeWristFitSummary(wristCmInput, guideSettings);
  const diameter = watch.case_diameter_mm;
  const hasExactL2L =
    watch.lug_to_lug_mm !== null && watch.lug_to_lug_mm !== undefined;
  const lugToLugMm = hasExactL2L
    ? watch.lug_to_lug_mm!
    : diameter !== null
      ? Number((diameter * 1.15).toFixed(1))
      : 45.0;

  const occupancyRatio = lugToLugMm / summary.wristSpanMm;
  const wristOccupancyPct = Math.round(occupancyRatio * 100);
  const barWidthPct = Math.min(100, Math.max(18, wristOccupancyPct));

  let verdict: FitVerdict;
  let tone: WatchWristFitEvaluation["tone"];
  let explanation: string;

  if (
    occupancyRatio > 0.98 ||
    (diameter !== null && diameter >= 44 && summary.wristCm < 16.5)
  ) {
    verdict = "May Overhang Smaller Wrists";
    tone = "danger";
    explanation = `A ${lugToLugMm} mm lug-to-lug span reaches ${wristOccupancyPct}% of your ~${summary.wristSpanMm} mm flat wrist width, risking lug overhang past the wrist edges.`;
  } else if (
    occupancyRatio < 0.75 ||
    (diameter !== null && diameter <= 36 && summary.wristCm >= 16.5)
  ) {
    verdict = "Compact Vintage Fit";
    tone = "info";
    explanation = `Occupies ${wristOccupancyPct}% of your wrist top—leaving generous cuff clearance with classic mid-century Indian dress proportions.`;
  } else if (occupancyRatio >= 0.9) {
    verdict = "Bold Statement Fit";
    tone = "warning";
    explanation = `Fills ${wristOccupancyPct}% of your ~${summary.wristSpanMm} mm wrist width for noticeable modern wrist presence without crossing the wrist edges.`;
  } else {
    verdict = "Ideal Everyday Fit";
    tone = "success";
    explanation = `Sits right in the ${wristOccupancyPct}% ergonomic sweet spot on your ~${summary.wristSpanMm} mm wrist width—balanced lugs with zero overhang.`;
  }

  return {
    summary,
    caseDiameterMm: diameter,
    lugToLugMm,
    isLugToLugEstimated: !hasExactL2L,
    wristOccupancyPct,
    barWidthPct,
    verdict,
    tone,
    explanation,
  };
}

export function findAlternativeFitWatches(
  watches: WatchWithRelations[],
  wristCm: number,
  excludeSlug?: string,
  limit = 4,
  guideSettings?: Partial<ProGuideSettings> | null
): Array<{
  watch: WatchWithRelations;
  evaluation: WatchWristFitEvaluation;
}> {
  const scored = watches
    .filter((w) => w.slug !== excludeSlug && w.case_diameter_mm !== null)
    .map((watch) => ({
      watch,
      evaluation: evaluateWatchWristFit(watch, wristCm, guideSettings),
    }))
    .sort((a, b) => {
      const rank = (v: FitVerdict) =>
        v === "Ideal Everyday Fit"
          ? 0
          : v === "Compact Vintage Fit"
            ? 1
            : v === "Bold Statement Fit"
              ? 2
              : 3;
      const diff = rank(a.evaluation.verdict) - rank(b.evaluation.verdict);
      if (diff !== 0) return diff;
      return (
        Math.abs(a.evaluation.wristOccupancyPct - 84) -
        Math.abs(b.evaluation.wristOccupancyPct - 84)
      );
    });

  return scored.slice(0, limit);
}

export interface DialMatchRecommendation {
  headline: string;
  proStylingNote: string;
  dials: Array<{
    name: string;
    hex: string;
    filterQuery: string;
    reason: string;
  }>;
  straps: Array<{
    name: string;
    strapParam: "stainless_steel" | "leather" | "rubber_resin" | "nato_fabric";
    finishNote: string;
  }>;
  primaryCatalogueHref: string;
  secondaryCatalogueHref: string;
}

const DIAL_RECOMMENDATION_MATRIX: Record<
  SkinUndertone,
  Record<OutfitOccasion, DialMatchRecommendation>
> = {
  fair_cool: {
    office_formals: {
      headline: "Crisp Ice Blue, Glacier & Silver Dials on Brushed Steel",
      proStylingNote:
        "Cool silver-white and glacier/sunburst blue dials amplify cool skin undertones without harsh yellow cast, pairing naturally with white/light-blue poplin cuffs and brushed 316L steel links.",
      dials: [
        {
          name: "Sunburst / Ice Blue",
          hex: "#2B5B84",
          filterQuery: "Blue",
          reason: "Sharp contrast against cool undertones under office lighting.",
        },
        {
          name: "Silver White",
          hex: "#E8ECEF",
          filterQuery: "Silver",
          reason: "Clean dress legibility that disappears neatly under shirt cuffs.",
        },
      ],
      straps: [
        {
          name: "Brushed Steel",
          strapParam: "stainless_steel",
          finishNote: "316L brushed bracelet echoes cool wrist undertones cleanly.",
        },
        {
          name: "Tan Leather",
          strapParam: "leather",
          finishNote: "Espresso or saddle-tan leather softens crisp white dials.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Blue&strap=stainless_steel&style=dress",
      secondaryCatalogueHref: "/watches?q=Silver&strap=leather",
    },
    ethnic_festive: {
      headline: "Ivory Sunburst, Silver & Deep Navy with Tan Leather or Steel",
      proStylingNote:
        "Against ivory, pastel, or jewel-toned kurtas and bandhgalas, creamy ivory and deep navy dials balance bright festive fabrics while warm tan calfskin adds celebratory warmth.",
      dials: [
        {
          name: "Ivory Sunburst",
          hex: "#EFE7D2",
          filterQuery: "Ivory",
          reason: "Complements chikankari, off-white silk, and pastel bandhgalas.",
        },
        {
          name: "Deep / Sunburst Blue",
          hex: "#193A5E",
          filterQuery: "Blue",
          reason: "Rich depth beside metallic buttons and pocket squares.",
        },
      ],
      straps: [
        {
          name: "Tan Leather",
          strapParam: "leather",
          finishNote: "Stitched brown or tan leather anchors traditional silhouettes.",
        },
        {
          name: "Brushed Steel",
          strapParam: "stainless_steel",
          finishNote: "Integrated bracelets wear effortlessly from sangeet to reception.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Ivory&strap=leather",
      secondaryCatalogueHref: "/watches?q=Blue&style=dress",
    },
    casual_everyday: {
      headline: "Tiffany Blue, Glacier Blue & Stealth Matte Black",
      proStylingNote:
        "Cool-toned skin carries vibrant turquoise/Tiffany dials and matte charcoal/resin tool watches effortlessly alongside weekend denim and linen.",
      dials: [
        {
          name: "Tiffany / Glacier Blue",
          hex: "#67B7C4",
          filterQuery: "Tiffany",
          reason: "Stands out cleanly without clashing with cool undertones.",
        },
        {
          name: "Matte Black",
          hex: "#1B1E23",
          filterQuery: "Black",
          reason: "High-contrast tool versatility for tees, overshirts, and travel.",
        },
      ],
      straps: [
        {
          name: "Brushed Steel",
          strapParam: "stainless_steel",
          finishNote: "Low-maintenance daily bracelet resistant to Indian humidity.",
        },
        {
          name: "Black Resin",
          strapParam: "rubber_resin",
          finishNote: "Featherweight G-Shock/Casio resin for monsoon and gym duty.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Blue&strap=stainless_steel",
      secondaryCatalogueHref: "/watches?q=Black&strap=rubber_resin",
    },
  },
  wheatish_warm: {
    office_formals: {
      headline: "Warm Cream, Sunburst Blue & Anthracite with Tan Leather or Steel",
      proStylingNote:
        "Wheatish and olive-golden Indian skin tones glow against warm cream/champagne dials and rich sapphire blues—tan calfskin and brushed two-tone steel mirror that natural warmth.",
      dials: [
        {
          name: "Cream / Ivory",
          hex: "#E6DAC0",
          filterQuery: "Cream",
          reason: "Harmonizes naturally with warm undertones instead of stark chalk white.",
        },
        {
          name: "Sunburst Blue",
          hex: "#1F4970",
          filterQuery: "Blue",
          reason: "Balanced complementary hue that pops subtly against golden skin.",
        },
      ],
      straps: [
        {
          name: "Tan Leather",
          strapParam: "leather",
          finishNote: "Warm chestnut or tan strap elevates formal shirts and chinos.",
        },
        {
          name: "Brushed Steel",
          strapParam: "stainless_steel",
          finishNote: "Satin steel links bridge boardroom shirts and evening plans.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Cream&strap=leather",
      secondaryCatalogueHref: "/watches?q=Blue&strap=stainless_steel",
    },
    ethnic_festive: {
      headline: "Champagne/Ivory, Racing Green & Gold-Tone Warmth",
      proStylingNote:
        "Golden and warm undertones shine brightest at Indian weddings with racing green, ivory sunburst, or gilt-indexed dials paired with gold-tone accents or cognac leather.",
      dials: [
        {
          name: "Racing Green",
          hex: "#164A37",
          filterQuery: "Green",
          reason: "Regal contrast against mustard, ivory, maroon, and bottle-green attire.",
        },
        {
          name: "Ivory / Champagne",
          hex: "#EADCB8",
          filterQuery: "Ivory",
          reason: "Echoes zari, brass buttons, and warm festive lighting.",
        },
      ],
      straps: [
        {
          name: "Tan Leather / Gold-Tone",
          strapParam: "leather",
          finishNote: "Rich cognac leather with gilt/steel hardware matches festive silks.",
        },
        {
          name: "Brushed Steel / Gold-Tone",
          strapParam: "stainless_steel",
          finishNote: "Polished bevel bracelets gleam softly under mandap and reception lights.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Green",
      secondaryCatalogueHref: "/watches?q=Ivory&strap=leather",
    },
    casual_everyday: {
      headline: "Deep Sea Blue, Racing Green & Matte Black Field/Diver Classics",
      proStylingNote:
        "Warm medium skin tones can rock saturated emerald green, deep dive blues, and classic black resin G-Shocks without looking washed out.",
      dials: [
        {
          name: "Deep Sea / Navy Blue",
          hex: "#163554",
          filterQuery: "Blue",
          reason: "Sporty diver presence that bridges office Fridays and coastal trips.",
        },
        {
          name: "Matte Black",
          hex: "#181B1F",
          filterQuery: "Black",
          reason: "Rugged legibility across field watches, chronographs, and squares.",
        },
      ],
      straps: [
        {
          name: "Black Resin",
          strapParam: "rubber_resin",
          finishNote: "Sweat-proof FKM rubber or Casio resin built for 40°C summers.",
        },
        {
          name: "Brushed Steel",
          strapParam: "stainless_steel",
          finishNote: "All-season bracelet versatility on integrated or Oyster links.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Blue&style=diver",
      secondaryCatalogueHref: "/watches?q=Black&strap=rubber_resin",
    },
  },
  dusky_deep: {
    office_formals: {
      headline: "High-Contrast Silver White, Tiffany Blue & Ivory on Brushed Steel",
      proStylingNote:
        "Deep undertones create extraordinary visual contrast with crisp silver-white, luminous ivory, and sunburst/ice-blue dials—polished indices and steel bracelets gleam unmistakably.",
      dials: [
        {
          name: "Silver White",
          hex: "#EFECE4",
          filterQuery: "Silver",
          reason: "Effortless, razor-sharp wrist contrast in boardrooms and briefings.",
        },
        {
          name: "Glacier / Sunburst Blue",
          hex: "#2C6B9E",
          filterQuery: "Blue",
          reason: "Luminous metallic blue sunburst pops dramatically against deeper skin.",
        },
      ],
      straps: [
        {
          name: "Brushed Steel",
          strapParam: "stainless_steel",
          finishNote: "Bright steel or champagne-toned links frame the dial with luxury poise.",
        },
        {
          name: "Tan Leather",
          strapParam: "leather",
          finishNote: "Light tan or warm cognac straps stand out cleanly against deep wrists.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Silver&style=dress",
      secondaryCatalogueHref: "/watches?q=Blue&strap=stainless_steel",
    },
    ethnic_festive: {
      headline: "Gold-Tone Accents, Ivory Sunburst & Emerald Green Elegance",
      proStylingNote:
        "Warm gold-tone cases, gilt hands, emerald green dials, and creamy sunburst dials look regal on deep complexions—especially beside black, ivory, or deep jewel-toned festive wear.",
      dials: [
        {
          name: "Ivory Sunburst",
          hex: "#EFE4C8",
          filterQuery: "Ivory",
          reason: "Radiant contrast that echoes warm metallic gold accents.",
        },
        {
          name: "Racing Green",
          hex: "#19523B",
          filterQuery: "Green",
          reason: "Rich jewel-tone dial that complements gold-tone bezels and cuffs.",
        },
      ],
      straps: [
        {
          name: "Gold-Tone / Brushed Steel",
          strapParam: "stainless_steel",
          finishNote: "Champagne gold-tone or brushed steel bracelets celebrate festive dressing.",
        },
        {
          name: "Tan Leather",
          strapParam: "leather",
          finishNote: "Butterscotch or saddle-tan leather contrasts cleanly on evening wear.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Ivory&style=dress",
      secondaryCatalogueHref: "/watches?q=Green",
    },
    casual_everyday: {
      headline: "Tiffany Blue, Sunburst Blue & High-Contrast Black Tool Pieces",
      proStylingNote:
        "Bold pastel/Tiffany blues, silvery-blue diver dials, and crisp negative/positive LCDs or luminous indices deliver unmistakable character on deeper skin tones.",
      dials: [
        {
          name: "Tiffany / Ice Blue",
          hex: "#6FC0CC",
          filterQuery: "Tiffany",
          reason: "One of the most striking everyday dial contrasts on deep skin tones.",
        },
        {
          name: "Midnight Black",
          hex: "#15181C",
          filterQuery: "Black",
          reason: "Stealthy monochrome pairing with bright white indices or lume.",
        },
      ],
      straps: [
        {
          name: "Brushed Steel",
          strapParam: "stainless_steel",
          finishNote: "Integrated steel links catch daylight sharply alongside casual outfits.",
        },
        {
          name: "Black Resin",
          strapParam: "rubber_resin",
          finishNote: "Matte black resin keeps attention on bright indices and gold/steel hardware.",
        },
      ],
      primaryCatalogueHref: "/watches?q=Tiffany",
      secondaryCatalogueHref: "/watches?q=Black&strap=rubber_resin",
    },
  },
};

export function recommendDialAndStrap(
  undertone: SkinUndertone,
  occasion: OutfitOccasion
): DialMatchRecommendation {
  return DIAL_RECOMMENDATION_MATRIX[undertone][occasion];
}
