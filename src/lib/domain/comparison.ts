import { formatINR, formatIndianDate, formatSpecValue } from "./format";
import { formatAvailability, parseWaterResistance } from "./catalogue";
import {
  computeSpecoScore,
  computeWatchSpecScore,
  extractSpecoScoreInputs,
  resolveCrystalRank,
} from "./specoscore";
import type {
  CaseMaterialTier,
  SpecoScoreWeights,
  WatchWithRelations,
} from "@/types/database";

export type ComparisonGroupName =
  | "Movement"
  | "Dimensions"
  | "Materials"
  | "Performance"
  | "Other";

export interface ComparisonCell {
  watchId: string;
  displayValue: string;
  isWinner: boolean;
  reason: string | null;
  barPercent: number | null;
}

export interface ComparisonRow {
  key: string;
  label: string;
  group: ComparisonGroupName;
  isObjective: boolean;
  hasDifference: boolean;
  cells: ComparisonCell[];
}

export interface ComparisonResult {
  watches: WatchWithRelations[];
  groups: Array<{
    name: ComparisonGroupName;
    rows: ComparisonRow[];
  }>;
}

function formatCrystalInfo(watch: WatchWithRelations): {
  rank: number | null;
  label: string;
} {
  const info = resolveCrystalRank(watch.crystal_material, watch.crystal_tier);
  if (!info) return { rank: null, label: "Other" };
  return info;
}

function getCaseMaterialRank(tier: CaseMaterialTier | null): number | null {
  switch (tier) {
    case "titanium_ceramic":
      return 3;
    case "steel_316l":
      return 2;
    case "brass_alloy_resin":
      return 1;
    default:
      return null;
  }
}

function formatCaseTierLabel(tier: CaseMaterialTier | null): string {
  switch (tier) {
    case "titanium_ceramic":
      return "Titanium / Ceramic";
    case "steel_316l":
      return "316L Stainless Steel";
    case "brass_alloy_resin":
      return "Brass / Alloy / Resin";
    default:
      return "Other";
  }
}

function formatMovementLabel(type: WatchWithRelations["movement_type"]): string {
  if (!type) return "Not available";
  return type
    .split("_")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

function resolveWaterMeters(watch: WatchWithRelations): {
  meters: number | null;
  display: string;
} {
  if (watch.water_resistance_m !== null && watch.water_resistance_m !== undefined) {
    const atm = Number((watch.water_resistance_m / 10).toFixed(1));
    const display =
      watch.water_resistance_display &&
      watch.water_resistance_display.includes("(")
        ? watch.water_resistance_display
        : watch.water_resistance_m === 0
        ? "0 m"
        : `${atm} ATM (${watch.water_resistance_m} m)`;
    return { meters: watch.water_resistance_m, display };
  }
  if (watch.water_resistance_display) {
    const parsed = parseWaterResistance(watch.water_resistance_display);
    return {
      meters: parsed.meters,
      display: parsed.display ?? watch.water_resistance_display,
    };
  }
  return { meters: null, display: "Not available" };
}

/**
 * Finds the single unique highest numeric value.
 * Returns null if ANY item has a null value OR if 2+ items tie at the maximum.
 */
function findStrictMaxWinnerIndex(
  values: Array<number | null>
): { winnerIndex: number; maxValue: number; runnerUpValue: number } | null {
  if (values.length < 2) return null;
  if (values.some((v) => v === null || !Number.isFinite(v))) return null;

  const nums = values as number[];
  const maxValue = Math.max(...nums);
  const topIndices = nums
    .map((v, idx) => (v === maxValue ? idx : -1))
    .filter((idx) => idx !== -1);

  if (topIndices.length !== 1) {
    return null; // Tie: keep all tied cells neutral
  }

  const others = nums.filter((_, idx) => idx !== topIndices[0]);
  const runnerUpValue = Math.max(...others);
  return { winnerIndex: topIndices[0]!, maxValue, runnerUpValue };
}

function computeDifferenceFlag(cells: ComparisonCell[]): boolean {
  const normalized = new Set(
    cells.map((c) => c.displayValue.trim().toLowerCase())
  );
  return normalized.size > 1;
}

function buildNeutralRow(
  key: string,
  label: string,
  group: ComparisonGroupName,
  values: string[]
): ComparisonRow {
  const cells: ComparisonCell[] = values.map((displayValue, idx) => ({
    watchId: String(idx),
    displayValue,
    isWinner: false,
    reason: null,
    barPercent: null,
  }));
  return {
    key,
    label,
    group,
    isObjective: false,
    hasDifference: computeDifferenceFlag(cells),
    cells,
  };
}

/**
 * Pure, unit-tested Green-Bar Comparison Engine (Section B4).
 */
export function evaluateComparison(
  watches: WatchWithRelations[],
  weights: SpecoScoreWeights
): ComparisonResult {
  // Precompute objective rankings
  const waterData = watches.map(resolveWaterMeters);
  const waterWinner = findStrictMaxWinnerIndex(waterData.map((d) => d.meters));

  const crystalInfos = watches.map(formatCrystalInfo);
  const crystalRanks = crystalInfos.map((c) => c.rank);
  const crystalWinner = findStrictMaxWinnerIndex(crystalRanks);

  const caseRanks = watches.map((w) =>
    getCaseMaterialRank(w.case_material_tier)
  );
  const caseWinner = findStrictMaxWinnerIndex(caseRanks);

  const movementKinds = new Set(watches.map((w) => w.movement_kind));
  const sameComparableMovementKind =
    watches.length >= 2 &&
    movementKinds.size === 1 &&
    (movementKinds.has("mechanical") || movementKinds.has("quartz"));

  const powerValues = watches.map((w) => w.power_reserve_hours);
  const powerWinner = sameComparableMovementKind
    ? findStrictMaxWinnerIndex(powerValues)
    : null;

  const warrantyValues = watches.map((w) => w.warranty_months);
  const warrantyWinner = findStrictMaxWinnerIndex(warrantyValues);

  const specoResults = watches.map((w) => {
    if (w.specoscore) {
      const computed = computeSpecoScore(
        extractSpecoScoreInputs(w.specoscore),
        weights,
        w.specoscore.owner_override_score
      );
      if (!computed.isIncomplete && computed.effectiveScore !== null) {
        return computed;
      }
    }
    const objectiveScore = computeWatchSpecScore(w);
    if (objectiveScore !== null) {
      return {
        effectiveScore: objectiveScore,
        isIncomplete: false,
        scoredCount: 9,
      };
    }
    return {
      effectiveScore: null,
      isIncomplete: true,
      scoredCount: 0,
    };
  });
  const allSpecoComplete =
    watches.length >= 2 &&
    specoResults.every(
      (s) => !s.isIncomplete && s.effectiveScore !== null
    );
  const specoWinner = allSpecoComplete
    ? findStrictMaxWinnerIndex(specoResults.map((s) => s.effectiveScore))
    : null;

  // Value / Price Dominance Rule (B4):
  // Cheapest watch wins ONLY if unique lowest price AND no other watch beats it
  // on any objective row above where data exists.
  let priceWinnerIndex: number | null = null;
  let priceWinnerReason: string | null = null;
  const prices = watches.map((w) => w.price_inr);
  if (
    watches.length >= 2 &&
    prices.every((p) => p !== null && Number.isFinite(p))
  ) {
    const numPrices = prices as number[];
    const minPrice = Math.min(...numPrices);
    const minIndices = numPrices
      .map((p, idx) => (p === minPrice ? idx : -1))
      .filter((idx) => idx !== -1);

    if (minIndices.length === 1) {
      const candidateIdx = minIndices[0]!;
      const objectiveSeriesList: Array<Array<number | null>> = [
        waterData.map((d) => d.meters),
        crystalRanks,
        caseRanks,
        ...(sameComparableMovementKind ? [powerValues] : []),
        warrantyValues,
        specoResults.map((s) => (s.isIncomplete ? null : s.effectiveScore)),
      ];

      let dominatedOrIncompleteAgainstPeer = false;
      for (const series of objectiveSeriesList) {
        const candidateVal = series[candidateIdx] ?? null;
        for (let j = 0; j < series.length; j++) {
          if (j === candidateIdx) continue;
          const peerVal = series[j] ?? null;
          if (peerVal !== null) {
            if (candidateVal === null || peerVal > candidateVal) {
              dominatedOrIncompleteAgainstPeer = true;
              break;
            }
          }
        }
        if (dominatedOrIncompleteAgainstPeer) break;
      }

      if (!dominatedOrIncompleteAgainstPeer) {
        priceWinnerIndex = candidateIdx;
        priceWinnerReason = `Lowest price (${formatINR(minPrice)}) with equal or better objective specs`;
      }
    }
  }

  const attachWatchIds = (row: ComparisonRow): ComparisonRow => ({
    ...row,
    cells: row.cells.map((c, idx) => ({
      ...c,
      watchId: watches[idx]!.id,
    })),
  });

  // Construct rows per B4 groups
  const movementRows: ComparisonRow[] = [
    attachWatchIds(
      buildNeutralRow(
        "movement_type",
        "Movement Type",
        "Movement",
        watches.map((w) => formatMovementLabel(w.movement_type))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "movement_manufacturer",
        "Movement Manufacturer",
        "Movement",
        watches.map((w) => formatSpecValue(w.movement_manufacturer))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "calibre",
        "Calibre",
        "Movement",
        watches.map((w) => formatSpecValue(w.calibre))
      )
    ),
    (() => {
      const cells: ComparisonCell[] = watches.map((w, idx) => {
        const display = w.power_reserve_display
          ? w.power_reserve_display
          : w.power_reserve_hours !== null
          ? `${w.power_reserve_hours} hours`
          : "Not available";
        const isWinner = powerWinner?.winnerIndex === idx;
        return {
          watchId: w.id,
          displayValue: display,
          isWinner,
          reason: isWinner
            ? `${display} vs ${powerWinner!.runnerUpValue} hours (${w.movement_kind})`
            : null,
          barPercent: isWinner ? 100 : null,
        };
      });
      return {
        key: "power_reserve",
        label: "Power Reserve / Battery Life",
        group: "Movement",
        isObjective: true,
        hasDifference: computeDifferenceFlag(cells),
        cells,
      };
    })(),
  ];

  const dimensionRows: ComparisonRow[] = [
    attachWatchIds(
      buildNeutralRow(
        "case_diameter_mm",
        "Case Diameter",
        "Dimensions",
        watches.map((w) => formatSpecValue(w.case_diameter_mm, " mm"))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "case_thickness_mm",
        "Case Thickness",
        "Dimensions",
        watches.map((w) => formatSpecValue(w.case_thickness_mm, " mm"))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "lug_to_lug_mm",
        "Lug-to-Lug",
        "Dimensions",
        watches.map((w) => formatSpecValue(w.lug_to_lug_mm, " mm"))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "lug_width_mm",
        "Lug Width",
        "Dimensions",
        watches.map((w) => formatSpecValue(w.lug_width_mm, " mm"))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "weight_g",
        "Weight",
        "Dimensions",
        watches.map((w) => formatSpecValue(w.weight_g, " g"))
      )
    ),
  ];

  const materialRows: ComparisonRow[] = [
    (() => {
      const cells: ComparisonCell[] = watches.map((w, idx) => {
        const isWinner = caseWinner?.winnerIndex === idx;
        const runnerIdx = watches.findIndex(
          (_, i) => caseRanks[i] === caseWinner?.runnerUpValue
        );
        return {
          watchId: w.id,
          displayValue: formatSpecValue(w.case_material),
          isWinner,
          reason: isWinner
            ? `${formatCaseTierLabel(w.case_material_tier)} vs ${formatCaseTierLabel(
                watches[runnerIdx]?.case_material_tier ?? null
              )}`
            : null,
          barPercent: isWinner ? 100 : null,
        };
      });
      return {
        key: "case_material",
        label: "Case Material",
        group: "Materials",
        isObjective: true,
        hasDifference: computeDifferenceFlag(cells),
        cells,
      };
    })(),
    (() => {
      const cells: ComparisonCell[] = watches.map((w, idx) => {
        const isWinner = crystalWinner?.winnerIndex === idx;
        const runnerIdx = watches.findIndex(
          (_, i) => crystalRanks[i] === crystalWinner?.runnerUpValue
        );
        return {
          watchId: w.id,
          displayValue: formatSpecValue(w.crystal_material),
          isWinner,
          reason: isWinner
            ? `${crystalInfos[idx]?.label ?? "Crystal"} vs ${
                crystalInfos[runnerIdx]?.label ?? "Other"
              }`
            : null,
          barPercent: isWinner ? 100 : null,
        };
      });
      return {
        key: "crystal_material",
        label: "Crystal Material",
        group: "Materials",
        isObjective: true,
        hasDifference: computeDifferenceFlag(cells),
        cells,
      };
    })(),
    attachWatchIds(
      buildNeutralRow(
        "dial_color",
        "Dial Color",
        "Materials",
        watches.map((w) => formatSpecValue(w.dial_color))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "strap_material",
        "Strap / Bracelet",
        "Materials",
        watches.map((w) => formatSpecValue(w.strap_material))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "bezel",
        "Bezel",
        "Materials",
        watches.map((w) => formatSpecValue(w.bezel))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "clasp",
        "Clasp",
        "Materials",
        watches.map((w) => formatSpecValue(w.clasp))
      )
    ),
  ];

  const performanceRows: ComparisonRow[] = [
    (() => {
      const cells: ComparisonCell[] = watches.map((w, idx) => {
        const data = waterData[idx]!;
        const isWinner = waterWinner?.winnerIndex === idx;
        const runnerIdx = watches.findIndex(
          (_, i) => waterData[i]?.meters === waterWinner?.runnerUpValue
        );
        return {
          watchId: w.id,
          displayValue: data.display,
          isWinner,
          reason: isWinner
            ? `${data.display} vs ${waterData[runnerIdx]?.display ?? ""}`
            : null,
          barPercent: isWinner ? 100 : null,
        };
      });
      return {
        key: "water_resistance",
        label: "Water Resistance",
        group: "Performance",
        isObjective: true,
        hasDifference: computeDifferenceFlag(cells),
        cells,
      };
    })(),
    attachWatchIds(
      buildNeutralRow(
        "lume",
        "Lume",
        "Performance",
        watches.map((w) => formatSpecValue(w.lume))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "complications",
        "Complications",
        "Performance",
        watches.map((w) =>
          w.complications && w.complications.length > 0
            ? w.complications.join(", ")
            : "Not available"
        )
      )
    ),
  ];

  const otherRows: ComparisonRow[] = [
    attachWatchIds(
      buildNeutralRow(
        "reference_number",
        "Reference / Model",
        "Other",
        watches.map((w) => formatSpecValue(w.reference_number ?? w.model_number))
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "category",
        "Style / Category",
        "Other",
        watches.map((w) =>
          w.category
            .split("_")
            .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
            .join(" ")
        )
      )
    ),
    attachWatchIds(
      buildNeutralRow(
        "brand_heritage",
        "Brand Heritage",
        "Other",
        watches.map((w) =>
          w.brand.founding_year
            ? `${w.brand.name} (Est. ${w.brand.founding_year})`
            : w.brand.country
            ? `${w.brand.name} (${w.brand.country})`
            : w.brand.name
        )
      )
    ),
    (() => {
      const cells: ComparisonCell[] = watches.map((w, idx) => {
        const isWinner = warrantyWinner?.winnerIndex === idx;
        return {
          watchId: w.id,
          displayValue: formatSpecValue(w.warranty_months, " months"),
          isWinner,
          reason: isWinner
            ? `${w.warranty_months} months vs ${warrantyWinner!.runnerUpValue} months`
            : null,
          barPercent: isWinner ? 100 : null,
        };
      });
      return {
        key: "warranty_months",
        label: "Warranty",
        group: "Other",
        isObjective: true,
        hasDifference: computeDifferenceFlag(cells),
        cells,
      };
    })(),
    (() => {
      const cells: ComparisonCell[] = watches.map((w, idx) => {
        const score = specoResults[idx]!;
        const isWinner = specoWinner?.winnerIndex === idx;
        const display =
          !score.isIncomplete && score.effectiveScore !== null
            ? `${score.effectiveScore} / 100`
            : score.scoredCount > 0
            ? `Incomplete (${score.scoredCount}/9)`
            : "Not available";
        return {
          watchId: w.id,
          displayValue: display,
          isWinner,
          reason: isWinner
            ? `${score.effectiveScore} / 100 vs ${specoWinner!.runnerUpValue} / 100`
            : null,
          barPercent:
            !score.isIncomplete && score.effectiveScore !== null
              ? score.effectiveScore
              : null,
        };
      });
      return {
        key: "specoscore",
        label: "SpecoScore",
        group: "Other",
        isObjective: true,
        hasDifference: computeDifferenceFlag(cells),
        cells,
      };
    })(),
    (() => {
      const cells: ComparisonCell[] = watches.map((w, idx) => {
        const isWinner = priceWinnerIndex === idx;
        const display =
          w.price_inr !== null
            ? w.price_as_of
              ? `${formatINR(w.price_inr)} (as of ${formatIndianDate(w.price_as_of)})`
              : formatINR(w.price_inr)
            : "Not available";
        return {
          watchId: w.id,
          displayValue: display,
          isWinner,
          reason: isWinner ? priceWinnerReason : null,
          barPercent: isWinner ? 100 : null,
        };
      });
      return {
        key: "price_value",
        label: "Price (INR) & Value",
        group: "Other",
        isObjective: true,
        hasDifference: computeDifferenceFlag(cells),
        cells,
      };
    })(),
    attachWatchIds(
      buildNeutralRow(
        "availability",
        "Availability",
        "Other",
        watches.map((w) => formatAvailability(w.availability))
      )
    ),
  ];

  return {
    watches,
    groups: [
      { name: "Movement", rows: movementRows },
      { name: "Dimensions", rows: dimensionRows },
      { name: "Materials", rows: materialRows },
      { name: "Performance", rows: performanceRows },
      { name: "Other", rows: otherRows },
    ],
  };
}
