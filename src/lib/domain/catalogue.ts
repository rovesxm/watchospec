import type {
  CaseMaterialTier,
  CrystalTier,
  MovementKind,
  MovementType,
  WatchAvailability,
  WatchCategory,
  WatchWithRelations,
} from "@/types/database";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Normalizes water resistance formats ("10 ATM", "10 bar", "100 m", "200m")
 * into internal meters (1 ATM = 10 m) and returns dual display text.
 */
export function parseWaterResistance(
  input: string | number | null | undefined
): { meters: number | null; display: string | null } {
  if (input === null || input === undefined) {
    return { meters: null, display: null };
  }
  if (typeof input === "number") {
    if (!Number.isFinite(input) || input < 0) {
      return { meters: null, display: null };
    }
    const meters = Math.round(input);
    const atm = Number((meters / 10).toFixed(1));
    return {
      meters,
      display: meters === 0 ? "0 m" : `${meters} m (${atm} ATM)`,
    };
  }

  const raw = input.trim();
  if (!raw) return { meters: null, display: null };

  const atmMatch = /^(\d+(?:\.\d+)?)\s*(?:atm|bar)s?$/i.exec(raw);
  if (atmMatch && atmMatch[1]) {
    const atm = Number.parseFloat(atmMatch[1]);
    const meters = Math.round(atm * 10);
    return {
      meters,
      display: `${atm} ATM (${meters} m)`,
    };
  }

  const meterMatch = /^(\d+(?:\.\d+)?)\s*(?:m|meter|meters|metre|metres)?$/i.exec(
    raw
  );
  if (meterMatch && meterMatch[1]) {
    const meters = Math.round(Number.parseFloat(meterMatch[1]));
    const atm = Number((meters / 10).toFixed(1));
    return {
      meters,
      display: meters === 0 ? "0 m" : `${meters} m (${atm} ATM)`,
    };
  }

  return { meters: null, display: raw };
}

export function inferMovementKind(
  movementType: MovementType | null | undefined
): MovementKind {
  if (movementType === "automatic" || movementType === "manual") {
    return "mechanical";
  }
  if (
    movementType === "quartz" ||
    movementType === "solar_quartz" ||
    movementType === "digital"
  ) {
    return "quartz";
  }
  return "other";
}

export function inferCrystalTier(
  crystalMaterial: string | null | undefined
): CrystalTier | null {
  if (!crystalMaterial) return null;
  const v = crystalMaterial.toLowerCase();
  if (v.includes("sapphire")) return "sapphire";
  if (v.includes("hardlex") || v.includes("mineral")) return "hardlex_mineral";
  if (v.includes("acrylic") || v.includes("hesalite") || v.includes("resin")) {
    return "acrylic";
  }
  return "other";
}

export function inferCaseMaterialTier(
  caseMaterial: string | null | undefined
): CaseMaterialTier | null {
  if (!caseMaterial) return null;
  const v = caseMaterial.toLowerCase();
  if (v.includes("titanium") || v.includes("ceramic")) {
    return "titanium_ceramic";
  }
  if (v.includes("steel")) return "steel_316l";
  if (v.includes("brass") || v.includes("alloy") || v.includes("resin")) {
    return "brass_alloy_resin";
  }
  if (v.includes("gold") || v.includes("platinum")) return "precious_metal";
  return "other";
}

export function formatAvailability(status: WatchAvailability): string {
  switch (status) {
    case "in_stock":
      return "In Stock";
    case "out_of_stock":
      return "Out of Stock";
    case "discontinued":
      return "Discontinued";
    case "upcoming":
      return "Upcoming";
    default:
      return "Not available";
  }
}

export type CatalogueSort = "popularity" | "price_asc" | "price_desc" | "newest";

export interface CatalogueFilterParams {
  q?: string;
  brand?: string;
  category?: WatchCategory | "all";
  movement?: MovementType | "all";
  minPrice?: number | null;
  maxPrice?: number | null;
  minDiameter?: number | null;
  maxDiameter?: number | null;
  minWaterResistance?: number | null;
  sort?: CatalogueSort;
}

export function filterAndSortWatches(
  watches: WatchWithRelations[],
  filters: CatalogueFilterParams
): WatchWithRelations[] {
  const q = filters.q?.trim().toLowerCase() ?? "";

  const filtered = watches.filter((w) => {
    if (q) {
      const haystack = [
        w.name,
        w.brand.name,
        w.model_number ?? "",
        w.reference_number ?? "",
        w.collection ?? "",
        w.calibre ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (
      filters.brand &&
      filters.brand !== "all" &&
      w.brand.slug !== filters.brand &&
      w.brand.name.toLowerCase() !== filters.brand.toLowerCase()
    ) {
      return false;
    }

    if (
      filters.category &&
      filters.category !== "all" &&
      w.category !== filters.category
    ) {
      return false;
    }

    if (
      filters.movement &&
      filters.movement !== "all" &&
      w.movement_type !== filters.movement
    ) {
      return false;
    }

    if (
      filters.minPrice !== null &&
      filters.minPrice !== undefined &&
      (w.price_inr === null || w.price_inr < filters.minPrice)
    ) {
      return false;
    }

    if (
      filters.maxPrice !== null &&
      filters.maxPrice !== undefined &&
      (w.price_inr === null || w.price_inr > filters.maxPrice)
    ) {
      return false;
    }

    if (
      filters.minDiameter !== null &&
      filters.minDiameter !== undefined &&
      (w.case_diameter_mm === null || w.case_diameter_mm < filters.minDiameter)
    ) {
      return false;
    }

    if (
      filters.maxDiameter !== null &&
      filters.maxDiameter !== undefined &&
      (w.case_diameter_mm === null || w.case_diameter_mm > filters.maxDiameter)
    ) {
      return false;
    }

    if (
      filters.minWaterResistance !== null &&
      filters.minWaterResistance !== undefined &&
      (w.water_resistance_m === null ||
        w.water_resistance_m < filters.minWaterResistance)
    ) {
      return false;
    }

    return true;
  });

  const sort = filters.sort ?? "popularity";
  return [...filtered].sort((a, b) => {
    if (sort === "price_asc") {
      if (a.price_inr === null && b.price_inr === null) return 0;
      if (a.price_inr === null) return 1;
      if (b.price_inr === null) return -1;
      return a.price_inr - b.price_inr;
    }
    if (sort === "price_desc") {
      if (a.price_inr === null && b.price_inr === null) return 0;
      if (a.price_inr === null) return 1;
      if (b.price_inr === null) return -1;
      return b.price_inr - a.price_inr;
    }
    if (sort === "newest") {
      return (b.launch_year ?? 0) - (a.launch_year ?? 0);
    }
    return b.popularity_score - a.popularity_score;
  });
}
