import {
  getVerifiedBrandModelWatchImage,
  isVerifiedWatchImageUrl,
} from "@/data/watchImages";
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
  if (!raw || raw.toLowerCase() === "not available") {
    return { meters: null, display: null };
  }

  // Prefer explicit meters anywhere in strings like "30m (3 ATM)" or "WR 200 meters"
  const meterMatch = /(\d+(?:\.\d+)?)\s*(?:m|meter|meters|metre|metres)\b/i.exec(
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

  const atmMatch = /(\d+(?:\.\d+)?)\s*(?:atm|bar)s?\b/i.exec(raw);
  if (atmMatch && atmMatch[1]) {
    const atm = Number.parseFloat(atmMatch[1]);
    const meters = Math.round(atm * 10);
    return {
      meters,
      display: `${atm} ATM (${meters} m)`,
    };
  }

  if (/^\d+(?:\.\d+)?$/.test(raw)) {
    const meters = Math.round(Number.parseFloat(raw));
    const atm = Number((meters / 10).toFixed(1));
    return {
      meters,
      display: meters === 0 ? "0 m" : `${meters} m (${atm} ATM)`,
    };
  }

  if (/\bwater[\s-]*resistant\b/i.test(raw) || /\bsplash\b/i.test(raw)) {
    return { meters: 30, display: "30 m (3 ATM)" };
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
  if (
    v.includes("sapphire coated") ||
    v.includes("sapphire-coated") ||
    v.includes("k1") ||
    v.includes("hardlex") ||
    v.includes("mineral")
  ) {
    return "hardlex_mineral";
  }
  if (v.includes("sapphire")) return "sapphire";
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

export type WatchStyleFilter =
  | "all"
  | "analog"
  | "digital"
  | "ana_digi"
  | "chronograph"
  | "dress"
  | "diver"
  | "field_pilot"
  | "skeleton_open_heart"
  | "retro_vintage"
  | "gmt_world_time";

export type WatchGenderFilter = "all" | "men" | "women" | "unisex";

export type StrapFilter =
  | "all"
  | "stainless_steel"
  | "leather"
  | "rubber_resin"
  | "nato_fabric";

export const HOROLOGY_MOVEMENT_OPTIONS: Array<{
  value: MovementType | "all";
  label: string;
}> = [
  { value: "all", label: "All Movements" },
  { value: "automatic", label: "Automatic" },
  { value: "manual", label: "Mechanical (Manual-Wind)" },
  { value: "quartz", label: "Quartz" },
  { value: "solar_quartz", label: "Solar / Eco-Drive" },
];

export const HOROLOGY_STYLE_OPTIONS: Array<{
  value: WatchStyleFilter;
  label: string;
}> = [
  { value: "all", label: "All Styles & Displays" },
  { value: "analog", label: "Analog" },
  { value: "digital", label: "Digital" },
  { value: "ana_digi", label: "Ana-Digi" },
  { value: "chronograph", label: "Chronograph" },
  { value: "dress", label: "Dress" },
  { value: "diver", label: "Diver" },
  { value: "field_pilot", label: "Field / Pilot" },
  { value: "skeleton_open_heart", label: "Skeleton / Open-Heart" },
  { value: "retro_vintage", label: "Retro / Vintage" },
  { value: "gmt_world_time", label: "GMT / World Time" },
];

export const WATCH_GENDER_OPTIONS: Array<{
  value: WatchGenderFilter;
  label: string;
}> = [
  { value: "all", label: "All Fits" },
  { value: "men", label: "Men's" },
  { value: "women", label: "Women's" },
  { value: "unisex", label: "Unisex" },
];

export const STRAP_MATERIAL_OPTIONS: Array<{
  value: StrapFilter;
  label: string;
}> = [
  { value: "all", label: "All Straps" },
  { value: "stainless_steel", label: "Stainless Steel" },
  { value: "leather", label: "Leather" },
  { value: "rubber_resin", label: "Rubber / Resin" },
  { value: "nato_fabric", label: "NATO / Fabric" },
];

export function matchesWatchStyle(
  watch: WatchWithRelations,
  style: WatchStyleFilter
): boolean {
  if (style === "all") return true;
  if (watch.watch_styles && watch.watch_styles.includes(style)) {
    return true;
  }

  const text = [
    watch.name,
    watch.collection ?? "",
    watch.dial_color ?? "",
    ...(watch.complications ?? []),
  ]
    .join(" ")
    .toLowerCase();

  switch (style) {
    case "digital":
      return watch.category === "digital" || watch.movement_type === "digital";
    case "ana_digi":
      return (
        text.includes("ana-digi") ||
        text.includes("ana digi") ||
        text.includes("anadigi")
      );
    case "analog":
      return (
        watch.category !== "digital" &&
        watch.movement_type !== "digital" &&
        !text.includes("ana-digi")
      );
    case "chronograph":
      return watch.category === "chronograph" || text.includes("chronograph");
    case "dress":
      return watch.category === "dress";
    case "diver":
      return watch.category === "diver" || (watch.water_resistance_m ?? 0) >= 200 && watch.category !== "digital";
    case "field_pilot":
      return (
        watch.category === "field" ||
        watch.category === "pilot" ||
        text.includes("field") ||
        text.includes("pilot") ||
        text.includes("flieger")
      );
    case "skeleton_open_heart":
      return (
        text.includes("skeleton") ||
        text.includes("open-heart") ||
        text.includes("open heart")
      );
    case "retro_vintage":
      return (
        text.includes("retro") ||
        text.includes("vintage") ||
        text.includes("marlin") ||
        text.includes("janata") ||
        text.includes("dw-5600")
      );
    case "gmt_world_time":
      return (
        watch.category === "gmt" ||
        text.includes("gmt") ||
        text.includes("world time")
      );
    default:
      return true;
  }
}

export function matchesWatchGender(
  watch: WatchWithRelations,
  gender: WatchGenderFilter
): boolean {
  if (gender === "all") return true;
  if (watch.gender) {
    if (gender === "unisex") return watch.gender === "unisex";
    return watch.gender === gender || watch.gender === "unisex";
  }

  const diameter = watch.case_diameter_mm;
  if (gender === "women") {
    return diameter !== null && diameter <= 38;
  }
  if (gender === "men") {
    return diameter === null || diameter >= 36;
  }
  return diameter !== null && diameter >= 34 && diameter <= 40;
}

export function matchesStrapMaterial(
  watch: WatchWithRelations,
  strap: StrapFilter
): boolean {
  if (strap === "all") return true;
  const val = (watch.strap_material ?? "").toLowerCase();
  if (!val) return false;
  switch (strap) {
    case "stainless_steel":
      return val.includes("steel") || val.includes("bracelet") || val.includes("mesh");
    case "leather":
      return val.includes("leather") || val.includes("suede") || val.includes("calf");
    case "rubber_resin":
      return (
        val.includes("rubber") ||
        val.includes("resin") ||
        val.includes("silicone") ||
        val.includes("urethane") ||
        val.includes("fkm")
      );
    case "nato_fabric":
      return (
        val.includes("nato") ||
        val.includes("fabric") ||
        val.includes("nylon") ||
        val.includes("canvas") ||
        val.includes("textile")
      );
    default:
      return true;
  }
}

export interface CatalogueFilterParams {
  q?: string;
  brand?: string;
  category?: WatchCategory | "all";
  style?: WatchStyleFilter;
  movement?: MovementType | "all";
  gender?: WatchGenderFilter;
  strap?: StrapFilter;
  minPrice?: number | null;
  maxPrice?: number | null;
  minDiameter?: number | null;
  maxDiameter?: number | null;
  minWaterResistance?: number | null;
  verifiedOnly?: boolean;
  sort?: CatalogueSort;
}

export function hasVerifiedWatchPhoto(watch: WatchWithRelations): boolean {
  const verifiedImg = (watch.images ?? []).some((img) =>
    isVerifiedWatchImageUrl(img.public_url, watch.brand?.name, img.is_verified)
  );
  if (verifiedImg) {
    return true;
  }
  return (
    getVerifiedBrandModelWatchImage(watch.slug, watch.brand?.name, watch.name) !==
    null
  );
}

export function filterAndSortWatches(
  watches: WatchWithRelations[],
  filters: CatalogueFilterParams
): WatchWithRelations[] {
  const q = filters.q?.trim().toLowerCase() ?? "";

  const filtered = watches.filter((w) => {
    // Traditional horology only — exclude smart/hybrid devices
    if (w.category === "smart_hybrid") {
      return false;
    }

    if (filters.verifiedOnly && !hasVerifiedWatchPhoto(w)) {
      return false;
    }

    if (q) {
      const haystack = [
        w.name,
        w.brand.name,
        w.model_number ?? "",
        w.reference_number ?? "",
        w.collection ?? "",
        w.calibre ?? "",
        w.dial_color ?? "",
        w.strap_material ?? "",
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

    if (filters.style && !matchesWatchStyle(w, filters.style)) {
      return false;
    }

    if (
      filters.movement &&
      filters.movement !== "all" &&
      w.movement_type !== filters.movement
    ) {
      return false;
    }

    if (filters.gender && !matchesWatchGender(w, filters.gender)) {
      return false;
    }

    if (filters.strap && !matchesStrapMaterial(w, filters.strap)) {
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
    const aHasPhoto = hasVerifiedWatchPhoto(a);
    const bHasPhoto = hasVerifiedWatchPhoto(b);
    if (aHasPhoto !== bHasPhoto) {
      return aHasPhoto ? -1 : 1;
    }
    if (b.popularity_score !== a.popularity_score) {
      return b.popularity_score - a.popularity_score;
    }
    return a.id.localeCompare(b.id);
  });
}
