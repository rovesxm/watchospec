import type {
  CaseMaterialTier,
  CrystalTier,
  SpecoScoreRecord,
  SpecoScoreWeights,
} from "@/types/database";
import { parseWaterResistance } from "./catalogue";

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

export interface NormalizedCrystalInfo {
  rank: 1 | 2 | 3 | 4;
  label: string;
}

/**
 * Normalizes raw crystal strings & tiers to objective Mohs-ordered ranks:
 * sapphire = 4, hardlex = 3, mineral = 2, acrylic/hesalite/resin/plastic = 1.
 */
export function resolveCrystalRank(
  crystalMaterial?: string | null,
  crystalTier?: CrystalTier | null
): NormalizedCrystalInfo | null {
  if (crystalTier === "sapphire") {
    return { rank: 4, label: "Sapphire" };
  }
  if (crystalTier === "acrylic") {
    return { rank: 1, label: "Acrylic / Resin" };
  }

  const raw = crystalMaterial?.trim().toLowerCase() ?? "";
  if (raw && raw !== "not available") {
    if (raw.includes("sapphire")) {
      return { rank: 4, label: "Sapphire" };
    }
    if (raw.includes("hardlex")) {
      return { rank: 3, label: "Hardlex" };
    }
    if (raw.includes("mineral") || raw.includes("k1") || raw.includes("flame")) {
      return { rank: 2, label: "Mineral" };
    }
    if (
      raw.includes("acrylic") ||
      raw.includes("hesalite") ||
      raw.includes("resin") ||
      raw.includes("plastic") ||
      raw.includes("plexiglass")
    ) {
      return { rank: 1, label: "Acrylic / Resin" };
    }
  }

  if (crystalTier === "hardlex_mineral") {
    return { rank: 2, label: "Mineral" };
  }

  return null;
}

export interface WatchSpecScoreInput {
  crystal_material?: string | null;
  crystal_tier?: CrystalTier | null;
  water_resistance_m?: number | null;
  water_resistance?: string | null;
  water_resistance_display?: string | null;
  movement_type?: string | null;
  movement_kind?: string | null;
  calibre?: string | null;
  power_reserve_hours?: number | null;
  case_material?: string | null;
  case_material_tier?: CaseMaterialTier | null;
  price_inr?: number | null;
  approx_inr_price?: number | null;
}

const KNOWN_ENTHUSIAST_CALIBRES = [
  "nh35",
  "nh34",
  "nh36",
  "nh38",
  "4r35",
  "4r36",
  "4r34",
  "6r15",
  "6r35",
  "6r54",
  "8210",
  "8215",
  "8200",
  "9015",
  "9039",
  "powermatic 80",
  "c07",
  "2824",
  "sw200",
  "0231",
  "f6724",
  "f6922",
  "f6b22",
  "st19",
  "spring drive",
  "9r",
  "co-axial",
];

/**
 * Objective deterministic WatchoSpec Spec Score (0-100) usable by both
 * catalogue watches and `/api/compare-live` responses.
 * Returns null only when zero core hardware specs are present.
 */
export function computeWatchSpecScore(specs: WatchSpecScoreInput): number | null {
  // 1. Crystal (up to 25 pts)
  const crystal = resolveCrystalRank(specs.crystal_material, specs.crystal_tier);
  let crystalPts = 0;
  if (crystal) {
    if (crystal.rank === 4) crystalPts = 25;
    else if (crystal.rank === 3) crystalPts = 18;
    else if (crystal.rank === 2) crystalPts = 13;
    else crystalPts = 8;
  }

  // 2. Water Resistance (up to 25 pts)
  let waterMeters: number | null =
    typeof specs.water_resistance_m === "number" &&
    Number.isFinite(specs.water_resistance_m)
      ? specs.water_resistance_m
      : null;
  if (waterMeters === null) {
    const rawWr = specs.water_resistance ?? specs.water_resistance_display ?? null;
    if (rawWr) {
      waterMeters = parseWaterResistance(rawWr).meters;
    }
  }
  let waterPts = 0;
  if (waterMeters !== null && waterMeters > 0) {
    if (waterMeters >= 200) waterPts = 25;
    else if (waterMeters >= 100) waterPts = 20;
    else if (waterMeters >= 50) waterPts = 14;
    else if (waterMeters >= 30) waterPts = 9;
    else waterPts = 5;
  }

  // 3. Movement & Calibre (up to 25 pts)
  const movRaw = (specs.movement_type ?? "").trim().toLowerCase();
  const kindRaw = (specs.movement_kind ?? "").trim().toLowerCase();
  const calRaw = (specs.calibre ?? "").trim().toLowerCase();
  const hasMovInput =
    (movRaw.length > 0 && movRaw !== "not available") ||
    (calRaw.length > 0 && calRaw !== "not available");
  const combinedMov = hasMovInput
    ? `${movRaw} ${kindRaw} ${calRaw}`.trim()
    : "";

  let movementPts = 0;
  if (combinedMov) {
    if (
      combinedMov.includes("eco-drive") ||
      combinedMov.includes("solar")
    ) {
      movementPts = 24;
    } else if (
      combinedMov.includes("automatic") ||
      combinedMov.includes("manual") ||
      combinedMov.includes("hand-wound") ||
      combinedMov.includes("hand wound") ||
      combinedMov.includes("mechanical") ||
      combinedMov.includes("spring drive")
    ) {
      const hasNotableCalibre =
        KNOWN_ENTHUSIAST_CALIBRES.some((k) => calRaw.includes(k)) ||
        (specs.power_reserve_hours !== null &&
          specs.power_reserve_hours !== undefined &&
          specs.power_reserve_hours >= 70);
      movementPts = hasNotableCalibre ? 25 : 23;
    } else if (
      combinedMov.includes("mecha-quartz") ||
      combinedMov.includes("meca-quartz") ||
      combinedMov.includes("vk63") ||
      combinedMov.includes("vk64")
    ) {
      movementPts = 18;
    } else if (
      combinedMov.includes("quartz") ||
      combinedMov.includes("digital") ||
      combinedMov.includes("ana-digi")
    ) {
      movementPts = 16;
    } else if (movRaw && movRaw !== "other") {
      movementPts = 16;
    }
  }

  // 4. Case & Build (up to 15 pts)
  const caseRaw = (specs.case_material ?? "").trim().toLowerCase();
  let casePts = 0;
  if (caseRaw && caseRaw !== "not available") {
    if (
      caseRaw.includes("titanium") ||
      caseRaw.includes("ceramic") ||
      caseRaw.includes("carbon") ||
      caseRaw.includes("316l") ||
      caseRaw.includes("stainless steel") ||
      caseRaw.includes("steel")
    ) {
      casePts = 15;
    } else if (
      caseRaw.includes("brass") ||
      caseRaw.includes("resin") ||
      caseRaw.includes("polycarbonate") ||
      caseRaw.includes("plastic") ||
      caseRaw.includes("ion plated") ||
      caseRaw.includes("alloy")
    ) {
      casePts = 9;
    } else {
      casePts = 11;
    }
  } else if (specs.case_material_tier) {
    if (
      specs.case_material_tier === "titanium_ceramic" ||
      specs.case_material_tier === "steel_316l"
    ) {
      casePts = 15;
    } else if (specs.case_material_tier === "brass_alloy_resin") {
      casePts = 9;
    }
  }

  const hwScore = crystalPts + waterPts + movementPts + casePts;
  if (hwScore === 0) {
    return null;
  }

  // 5. Value-for-Money in INR (up to 10 pts)
  const price =
    typeof specs.price_inr === "number" && Number.isFinite(specs.price_inr)
      ? specs.price_inr
      : typeof specs.approx_inr_price === "number" &&
        Number.isFinite(specs.approx_inr_price)
      ? specs.approx_inr_price
      : null;

  let valuePts = 0;
  if (price !== null && price > 0) {
    if (price <= 5000) {
      valuePts = hwScore >= 40 ? 10 : hwScore >= 25 ? 8 : 7;
    } else if (price <= 15000) {
      valuePts = hwScore >= 60 ? 10 : hwScore >= 45 ? 8 : 6;
    } else if (price <= 35000) {
      valuePts = hwScore >= 72 ? 10 : hwScore >= 58 ? 8 : 6;
    } else if (price <= 75000) {
      valuePts = hwScore >= 78 ? 9 : hwScore >= 65 ? 7 : 5;
    } else {
      valuePts = hwScore >= 80 ? 8 : 6;
    }
  } else {
    // Unknown MSRP: modest neutral value estimate proportional to hardware
    valuePts = hwScore >= 70 ? 7 : hwScore >= 45 ? 6 : 5;
  }

  return Math.max(0, Math.min(100, Math.round(hwScore + valuePts)));
}
