import { describe, expect, it } from "vitest";
import { evaluateComparison } from "@/lib/domain/comparison";
import { computeSpecoScore, computeWatchSpecScore } from "@/lib/domain/specoscore";
import { FALLBACK_WATCHES } from "@/lib/data/catalogue";
import {
  DEFAULT_SITE_SETTINGS,
  type SpecoScoreRecord,
  type WatchWithRelations,
} from "@/types/database";

const weights = DEFAULT_SITE_SETTINGS.specoscore_weights;

function makeWatch(
  id: string,
  overrides: Partial<WatchWithRelations>
): WatchWithRelations {
  const base = FALLBACK_WATCHES[0]!;
  return {
    ...base,
    id,
    slug: `watch-${id}`,
    name: `Watch ${id}`,
    water_resistance_m: 50,
    water_resistance_display: "5 ATM (50 m)",
    crystal_material: "Mineral Glass",
    crystal_tier: "hardlex_mineral",
    case_material: "316L Stainless Steel",
    case_material_tier: "steel_316l",
    movement_type: "automatic",
    movement_kind: "mechanical",
    power_reserve_hours: 40,
    power_reserve_display: "40 hours",
    warranty_months: 24,
    price_inr: 25000,
    case_diameter_mm: 40,
    specoscore: null,
    ...overrides,
  };
}

function makeCompleteScore(
  watchId: string,
  scoreVal: number
): SpecoScoreRecord {
  return {
    id: `score-${watchId}`,
    watch_id: watchId,
    movement_quality: scoreVal,
    crystal: scoreVal,
    case_and_material: scoreVal,
    water_resistance: scoreVal,
    lume: scoreVal,
    build_quality: scoreVal,
    complications: scoreVal,
    brand_heritage: scoreVal,
    value_for_money: scoreVal,
    computed_score: scoreVal,
    is_incomplete: false,
    owner_override_score: null,
    explanation: "Test complete score",
    methodology_version: "v1",
    created_at: "2026-12-04T00:00:00Z",
    updated_at: "2026-12-04T00:00:00Z",
  };
}

function findRow(
  res: ReturnType<typeof evaluateComparison>,
  key: string
) {
  for (const g of res.groups) {
    const found = g.rows.find((r) => r.key === key);
    if (found) return found;
  }
  throw new Error(`Row ${key} not found`);
}

describe("SpecoScore Engine", () => {
  it("flags incomplete data when any of the 9 categories is missing", () => {
    const res = computeSpecoScore(
      { movement_quality: 80, crystal: 90 },
      weights
    );
    expect(res.isIncomplete).toBe(true);
    expect(res.computedScore).toBeNull();
    expect(res.scoredCount).toBe(2);
  });

  it("computes weighted score accurately when all 9 categories are provided", () => {
    const res = computeSpecoScore(
      {
        movement_quality: 80,
        crystal: 90,
        case_and_material: 85,
        water_resistance: 80,
        lume: 70,
        build_quality: 85,
        complications: 75,
        brand_heritage: 90,
        value_for_money: 80,
      },
      weights
    );
    expect(res.isIncomplete).toBe(false);
    expect(res.computedScore).toBe(82);
    expect(res.effectiveScore).toBe(82);
  });
});

describe("Green-Bar Comparison Rules (B4)", () => {
  it("5 ATM beats 3 ATM, while 50 m equals 5 ATM (tie shows no green)", () => {
    const w5atm = makeWatch("a", {
      water_resistance_m: 50,
      water_resistance_display: "5 ATM (50 m)",
    });
    const w3atm = makeWatch("b", {
      water_resistance_m: 30,
      water_resistance_display: "3 ATM (30 m)",
    });

    const resWin = evaluateComparison([w5atm, w3atm], weights);
    const wrWin = findRow(resWin, "water_resistance");
    expect(wrWin.cells[0]?.isWinner).toBe(true);
    expect(wrWin.cells[1]?.isWinner).toBe(false);
    expect(wrWin.cells[0]?.reason).toContain("5 ATM");

    const w50m = makeWatch("c", {
      water_resistance_m: 50,
      water_resistance_display: "50 m (5 ATM)",
    });
    const resTie = evaluateComparison([w5atm, w50m], weights);
    const wrTie = findRow(resTie, "water_resistance");
    expect(wrTie.cells.every((c) => !c.isWinner)).toBe(true);
  });

  it("Sapphire (4) beats Hardlex (3), Hardlex beats Mineral (2), and Mineral beats Acrylic (1)", () => {
    const wSapphire = makeWatch("a", {
      crystal_material: "Sapphire Crystal",
      crystal_tier: "sapphire",
    });
    const wHardlex = makeWatch("b", {
      crystal_material: "Hardlex Crystal",
      crystal_tier: "hardlex_mineral",
    });
    const wMineral = makeWatch("c", {
      crystal_material: "Mineral Glass",
      crystal_tier: "hardlex_mineral",
    });
    const wAcrylic = makeWatch("d", {
      crystal_material: "Acrylic",
      crystal_tier: "acrylic",
    });

    const resSapphireVsHardlex = evaluateComparison([wSapphire, wHardlex], weights);
    const r1 = findRow(resSapphireVsHardlex, "crystal_material");
    expect(r1.cells[0]?.isWinner).toBe(true);
    expect(r1.cells[1]?.isWinner).toBe(false);

    const resHardlexVsMineral = evaluateComparison([wHardlex, wMineral], weights);
    const r2 = findRow(resHardlexVsMineral, "crystal_material");
    expect(r2.cells[0]?.isWinner).toBe(true);
    expect(r2.cells[1]?.isWinner).toBe(false);

    const resMineralVsAcrylic = evaluateComparison([wMineral, wAcrylic], weights);
    const r3 = findRow(resMineralVsAcrylic, "crystal_material");
    expect(r3.cells[0]?.isWinner).toBe(true);
    expect(r3.cells[1]?.isWinner).toBe(false);

    const wMineral2 = makeWatch("e", {
      crystal_material: "Mineral",
      crystal_tier: "hardlex_mineral",
    });
    const resTie = evaluateComparison([wMineral, wMineral2], weights);
    expect(findRow(resTie, "crystal_material").cells.every((c) => !c.isWinner)).toBe(true);
  });

  it("Titanium and Ceramic tie on top tier, while beating 316L Stainless Steel", () => {
    const wTi = makeWatch("a", {
      case_material: "Titanium",
      case_material_tier: "titanium_ceramic",
    });
    const wCeramic = makeWatch("b", {
      case_material: "Ceramic",
      case_material_tier: "titanium_ceramic",
    });
    const wSteel = makeWatch("c", {
      case_material: "316L Stainless Steel",
      case_material_tier: "steel_316l",
    });

    const resTie = evaluateComparison([wTi, wCeramic], weights);
    expect(findRow(resTie, "case_material").cells.every((c) => !c.isWinner)).toBe(
      true
    );

    const resWin = evaluateComparison([wTi, wSteel], weights);
    const rowWin = findRow(resWin, "case_material");
    expect(rowWin.cells[0]?.isWinner).toBe(true);
    expect(rowWin.cells[1]?.isWinner).toBe(false);
  });

  it("compares Power Reserve only within matching movement kinds", () => {
    const mech80 = makeWatch("a", {
      movement_type: "automatic",
      movement_kind: "mechanical",
      power_reserve_hours: 80,
      power_reserve_display: "80 hours",
    });
    const mech41 = makeWatch("b", {
      movement_type: "automatic",
      movement_kind: "mechanical",
      power_reserve_hours: 41,
      power_reserve_display: "41 hours",
    });
    const quartz3yr = makeWatch("c", {
      movement_type: "quartz",
      movement_kind: "quartz",
      power_reserve_hours: 26280,
      power_reserve_display: "3 years",
    });

    const sameKind = evaluateComparison([mech80, mech41], weights);
    const prSame = findRow(sameKind, "power_reserve");
    expect(prSame.cells[0]?.isWinner).toBe(true);
    expect(prSame.cells[1]?.isWinner).toBe(false);

    const mixedKind = evaluateComparison([mech80, quartz3yr], weights);
    const prMixed = findRow(mixedKind, "power_reserve");
    expect(prMixed.cells.every((c) => !c.isWinner)).toBe(true);
  });

  it("shows no winner when core specs are missing, and computes objective SpecScore when core specs exist", () => {
    const w1 = makeWatch("a", {
      water_resistance_m: 100,
      water_resistance_display: "10 ATM (100 m)",
      specoscore: makeCompleteScore("a", 85),
    });
    const wMissingAll = makeWatch("b", {
      water_resistance_m: null,
      water_resistance_display: null,
      crystal_material: null,
      crystal_tier: null,
      movement_type: null,
      movement_kind: "other",
      calibre: null,
      power_reserve_hours: null,
      case_material: null,
      case_material_tier: null,
      specoscore: null,
    });

    const resMissing = evaluateComparison([w1, wMissingAll], weights);
    expect(
      findRow(resMissing, "water_resistance").cells.every((c) => !c.isWinner)
    ).toBe(true);
    expect(
      findRow(resMissing, "specoscore").cells.every((c) => !c.isWinner)
    ).toBe(true);

    // Watches with core specs always get deterministic objective SpecScore (0-100)
    const wSapphireAuto = makeWatch("c", {
      crystal_material: "Sapphire Crystal",
      crystal_tier: "sapphire",
      water_resistance_m: 200,
      movement_type: "automatic",
      calibre: "Powermatic 80",
      case_material: "316L Stainless Steel",
      price_inr: 65000,
      specoscore: null,
    });
    const wMineralQuartz = makeWatch("d", {
      crystal_material: "Mineral Glass",
      crystal_tier: "hardlex_mineral",
      water_resistance_m: 30,
      movement_type: "quartz",
      calibre: "Miyota 2035",
      case_material: "Brass",
      price_inr: 4500,
      specoscore: null,
    });

    const s1 = computeWatchSpecScore(wSapphireAuto);
    const s2 = computeWatchSpecScore(wMineralQuartz);
    expect(s1).not.toBeNull();
    expect(s2).not.toBeNull();
    expect(s1!).toBeGreaterThan(s2!);

    const resScored = evaluateComparison([wSapphireAuto, wMineralQuartz], weights);
    const scoreRow = findRow(resScored, "specoscore");
    expect(scoreRow.cells[0]?.isWinner).toBe(true);
    expect(scoreRow.cells[1]?.isWinner).toBe(false);
    expect(scoreRow.cells[0]?.displayValue).toBe(`${s1} / 100`);
  });

  it("awards Price/Value green ONLY when cheapest watch wins or ties all objective rows", () => {
    const cheapBetter = makeWatch("a", {
      price_inr: 15000,
      water_resistance_m: 100,
      crystal_tier: "sapphire",
      specoscore: makeCompleteScore("a", 84),
    });
    const priceyLower = makeWatch("b", {
      price_inr: 25000,
      water_resistance_m: 50,
      crystal_tier: "hardlex_mineral",
      specoscore: makeCompleteScore("b", 76),
    });

    const winRes = evaluateComparison([cheapBetter, priceyLower], weights);
    const priceRowWin = findRow(winRes, "price_value");
    expect(priceRowWin.cells[0]?.isWinner).toBe(true);
    expect(priceRowWin.cells[1]?.isWinner).toBe(false);

    // Cheaper watch loses on crystal -> NO price winner
    const cheapWorseCrystal = makeWatch("c", {
      price_inr: 12000,
      water_resistance_m: 100,
      crystal_tier: "acrylic",
      specoscore: makeCompleteScore("c", 84),
    });
    const priceySapphire = makeWatch("d", {
      price_inr: 25000,
      water_resistance_m: 100,
      crystal_tier: "sapphire",
      specoscore: makeCompleteScore("d", 84),
    });

    const noWinRes = evaluateComparison(
      [cheapWorseCrystal, priceySapphire],
      weights
    );
    expect(
      findRow(noWinRes, "price_value").cells.every((c) => !c.isWinner)
    ).toBe(true);
  });

  it("keeps subjective dimensions neutral and supports 2, 3, and 4 watches", () => {
    const watches = [
      makeWatch("1", { case_diameter_mm: 44 }),
      makeWatch("2", { case_diameter_mm: 40 }),
      makeWatch("3", { case_diameter_mm: 38 }),
      makeWatch("4", { case_diameter_mm: 36 }),
    ];

    const res4 = evaluateComparison(watches, weights);
    expect(res4.watches).toHaveLength(4);
    const diameterRow = findRow(res4, "case_diameter_mm");
    expect(diameterRow.isObjective).toBe(false);
    expect(diameterRow.cells.every((c) => !c.isWinner)).toBe(true);
  });
});
