import type {
  SpecoScoreRecord,
  SpecoScoreWeights,
} from "@/types/database";

export type SpecoScoreCategoryKey = keyof SpecoScoreWeights;

export interface SpecoScoreCategoryMeta {
  key: SpecoScoreCategoryKey;
  label: string;
  description: string;
}

export const SPECOSCORE_CATEGORIES: SpecoScoreCategoryMeta[] = [
  {
    key: "movement_quality",
    label: "Movement Quality",
    description:
      "Calibre precision, hacking/hand-winding, escapement pedigree, and reliability.",
  },
  {
    key: "crystal",
    label: "Crystal",
    description:
      "Scratch resistance and clarity (Sapphire, anti-reflective coating, Hardlex/Mineral, Acrylic).",
  },
  {
    key: "case_and_material",
    label: "Case & Material",
    description:
      "Alloy grade (Titanium, Ceramic, 316L steel, brass/resin) and case construction.",
  },
  {
    key: "water_resistance",
    label: "Water Resistance",
    description:
      "Depth rating (ATM / meters), screw-down crown, and real-world gasket sealing.",
  },
  {
    key: "lume",
    label: "Lume",
    description:
      "Low-light legibility, lume compound longevity, and marker application.",
  },
  {
    key: "build_quality",
    label: "Build Quality",
    description:
      "Bezel action, bracelet/strap solidity, clasp machining, and surface finishing.",
  },
  {
    key: "complications",
    label: "Complications",
    description:
      "Useful mechanical or quartz functions (Date, Day-Date, Chronograph, GMT, Perpetual).",
  },
  {
    key: "brand_heritage",
    label: "Brand Heritage",
    description:
      "Horological lineage, service support in India, and model significance.",
  },
  {
    key: "value_for_money",
    label: "Value for Money",
    description:
      "Specification-to-INR-price ratio relative to Indian retail peers.",
  },
];

export type SpecoScoreInputs = Partial<Record<SpecoScoreCategoryKey, number | null>>;

export interface ComputedSpecoScore {
  computedScore: number | null;
  effectiveScore: number | null;
  isIncomplete: boolean;
  scoredCount: number;
  totalCategories: number;
  isOverridden: boolean;
}

/**
 * Pure SpecoScore computation (B5).
 * Strictly enforces "No scores from missing information":
 * if any of the 9 categories is null/undefined, computedScore is null and isIncomplete is true.
 */
export function computeSpecoScore(
  inputs: SpecoScoreInputs,
  weights: SpecoScoreWeights,
  ownerOverrideScore?: number | null
): ComputedSpecoScore {
  const totalCategories = SPECOSCORE_CATEGORIES.length;
  let scoredCount = 0;
  let weightedSum = 0;
  let totalWeight = 0;

  for (const cat of SPECOSCORE_CATEGORIES) {
    const val = inputs[cat.key];
    const weight = weights[cat.key] ?? 0;
    totalWeight += weight;

    if (val !== null && val !== undefined && Number.isFinite(val)) {
      scoredCount++;
      const clamped = Math.max(0, Math.min(100, val));
      weightedSum += clamped * weight;
    }
  }

  const isIncomplete = scoredCount < totalCategories || totalWeight <= 0;
  const computedScore = isIncomplete
    ? null
    : Number((weightedSum / totalWeight).toFixed(1));

  const hasValidOverride =
    ownerOverrideScore !== null &&
    ownerOverrideScore !== undefined &&
    Number.isFinite(ownerOverrideScore);

  const effectiveScore = hasValidOverride
    ? Number(Math.max(0, Math.min(100, ownerOverrideScore)).toFixed(1))
    : computedScore;

  return {
    computedScore,
    effectiveScore,
    isIncomplete: hasValidOverride ? false : isIncomplete,
    scoredCount,
    totalCategories,
    isOverridden: hasValidOverride,
  };
}

export function extractSpecoScoreInputs(
  record: SpecoScoreRecord | null | undefined
): SpecoScoreInputs {
  if (!record) return {};
  return {
    movement_quality: record.movement_quality,
    crystal: record.crystal,
    case_and_material: record.case_and_material,
    water_resistance: record.water_resistance,
    lume: record.lume,
    build_quality: record.build_quality,
    complications: record.complications,
    brand_heritage: record.brand_heritage,
    value_for_money: record.value_for_money,
  };
}
