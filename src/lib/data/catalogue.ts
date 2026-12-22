import fs from "node:fs";
import path from "node:path";
import { EXPANDED_BRANDS, EXPANDED_WATCHES } from "@/data/expandedCatalogue";
import worldBrandsRaw from "@/data/worldBrands.json";
import {
  getVerifiedBrandModelWatchImage,
  isVerifiedWatchImageUrl,
} from "@/data/watchImages";
import { isSupabaseConfigured } from "@/lib/env";
import {
  createStatelessReadClient,
  fetchAllPaginatedRows,
} from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  filterAndSortWatches,
  inferCaseMaterialTier,
  inferCrystalTier,
  inferMovementKind,
  type CatalogueFilterParams,
} from "@/lib/domain/catalogue";
import { computeWatchSpecScore } from "@/lib/domain/specoscore";
import type {
  Brand,
  MovementType,
  Watch,
  WatchCategory,
  WatchImage,
  WatchWithRelations,
} from "@/types/database";

const ISO_DATE = "2026-12-04T00:00:00.000Z";

export const FALLBACK_BRANDS: Brand[] = [
  {
    id: "00000000-0000-4000-8000-000000000101",
    name: "Casio",
    slug: "casio",
    country: "Japan",
    founding_year: null,
    logo_url: null,
    logo_source: null,
    logo_license_note: null,
    story: null,
    official_url: "https://www.casio.com/in/watches/",
    is_featured: true,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    name: "Titan",
    slug: "titan",
    country: "India",
    founding_year: null,
    logo_url: null,
    logo_source: null,
    logo_license_note: null,
    story: null,
    official_url: "https://www.titan.co.in/",
    is_featured: true,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000103",
    name: "Seiko",
    slug: "seiko",
    country: "Japan",
    founding_year: null,
    logo_url: null,
    logo_source: null,
    logo_license_note: null,
    story: null,
    official_url: "https://www.seikowatches.com/in-en",
    is_featured: true,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000104",
    name: "Timex",
    slug: "timex",
    country: "United States",
    founding_year: null,
    logo_url: null,
    logo_source: null,
    logo_license_note: null,
    story: null,
    official_url: "https://www.timexindia.com/",
    is_featured: true,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000105",
    name: "Citizen",
    slug: "citizen",
    country: "Japan",
    founding_year: null,
    logo_url: null,
    logo_source: null,
    logo_license_note: null,
    story: null,
    official_url: "https://www.citizenwatches.co.in/",
    is_featured: true,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000106",
    name: "G-Shock",
    slug: "g-shock",
    country: "Japan",
    founding_year: null,
    logo_url: null,
    logo_source: null,
    logo_license_note: null,
    story: null,
    official_url: "https://www.casio.com/in/watches/gshock/",
    is_featured: true,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000107",
    name: "HMT",
    slug: "hmt",
    country: "India",
    founding_year: null,
    logo_url: null,
    logo_source: null,
    logo_license_note: null,
    story: null,
    official_url: "https://www.hmtwatches.in/",
    is_featured: true,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000108",
    name: "Tissot",
    slug: "tissot",
    country: "Switzerland",
    founding_year: null,
    logo_url: null,
    logo_source: null,
    logo_license_note: null,
    story: null,
    official_url: "https://www.tissotwatches.com/en-in/",
    is_featured: true,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
  },
];

function brandBySlug(slug: string): Brand {
  return (
    FALLBACK_BRANDS.find((b) => b.slug === slug) ?? FALLBACK_BRANDS[0]!
  );
}

function resolveWatchImagesFallback(
  watchId: string,
  slug: string,
  brandName: string,
  watchName: string,
  _category: string,
  existing: WatchImage[] | null | undefined
): WatchImage[] {
  const sorted = [...(existing ?? [])]
    .filter((img) =>
      isVerifiedWatchImageUrl(img.public_url, brandName, img.is_verified)
    )
    .sort((a, b) => a.sort_order - b.sort_order);

  if (sorted.length > 0) {
    return sorted;
  }

  const verifiedLocal = getVerifiedBrandModelWatchImage(slug, brandName, watchName);
  if (!verifiedLocal) {
    return [];
  }

  return [
    {
      id: `${watchId}-local-img`,
      watch_id: watchId,
      storage_path: verifiedLocal,
      public_url: verifiedLocal,
      alt_text: `${brandName} ${watchName}`,
      image_source: "Official Brand / WatchoSpec Verified Catalogue",
      license_note: "Verified horology product photograph",
      sort_order: 0,
      is_primary: true,
      is_verified: true,
      created_at: ISO_DATE,
    },
  ];
}

function makeSampleWatch(
  id: string,
  brandSlug: string,
  partial: Partial<Watch> & Pick<Watch, "name" | "slug" | "category">
): WatchWithRelations {
  const brand = brandBySlug(brandSlug);
  const localImages = resolveWatchImagesFallback(
    id,
    partial.slug,
    brand.name,
    partial.name,
    partial.category,
    []
  );
  const watch: WatchWithRelations = {
    id,
    brand_id: brand.id,
    model_number: null,
    reference_number: null,
    collection: null,
    launch_year: null,
    availability: "unknown",
    price_inr: null,
    original_price_inr: null,
    price_as_of: null,
    movement_type: null,
    movement_kind: "other",
    movement_manufacturer: null,
    calibre: null,
    power_reserve_hours: null,
    power_reserve_display: null,
    case_diameter_mm: null,
    case_thickness_mm: null,
    lug_to_lug_mm: null,
    lug_width_mm: null,
    case_material: null,
    case_material_tier: null,
    crystal_material: null,
    crystal_tier: null,
    dial_color: null,
    strap_material: null,
    water_resistance_m: null,
    water_resistance_display: null,
    lume: null,
    complications: [],
    bezel: null,
    clasp: null,
    weight_g: null,
    warranty_months: null,
    official_url: brand.official_url,
    last_verified_at: null,
    popularity_score: 0,
    status: "published",
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
    ...partial,
    brand,
    images: localImages,
    sources: partial.official_url
      ? [
          {
            id: `${id}-src`,
            watch_id: id,
            source_name: `${brand.name} Official Site`,
            source_url: partial.official_url,
            verified_date: "2026-12-04",
            notes: "Sample development record; verify full sheet in Owner Panel.",
            created_at: ISO_DATE,
          },
        ]
      : [],
    specifications: [],
  };
  return watch;
}

export const FALLBACK_WATCHES: WatchWithRelations[] = [
  makeSampleWatch("00000000-0000-4000-8000-000000000201", "casio", {
    name: "Duro MDV-106",
    slug: "casio-duro-mdv-106",
    model_number: "MDV-106",
    reference_number: "MDV106-1AV",
    collection: "Duro",
    category: "diver",
    price_inr: 6995,
    original_price_inr: 8495,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    movement_type: "quartz",
    movement_kind: "quartz",
    movement_manufacturer: "Miyota",
    calibre: "Casio Module 2784",
    case_diameter_mm: 44.2,
    case_thickness_mm: 12.1,
    lug_to_lug_mm: 48.5,
    lug_width_mm: 22,
    case_material: "Stainless Steel",
    case_material_tier: "steel_316l",
    crystal_material: "Mineral Glass",
    crystal_tier: "hardlex_mineral",
    strap_material: "Resin Strap",
    gender: "men",
    watch_styles: ["analog", "diver"],
    water_resistance_m: 200,
    water_resistance_display: "200 m (20 ATM)",
    bezel: "Unidirectional rotating",
    weight_g: 92,
    official_url: "https://www.casio.com/us/watches/casio/product.MDV106-1AV/",
    last_verified_at: "2026-12-04",
    popularity_score: 92,
  }),
  makeSampleWatch("00000000-0000-4000-8000-000000000202", "titan", {
    name: "Edge Slim Dress",
    slug: "titan-edge-slim-dress",
    model_number: "1696NC01",
    collection: "Edge",
    category: "dress",
    price_inr: 15995,
    original_price_inr: null,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    movement_type: "quartz",
    movement_kind: "quartz",
    case_diameter_mm: 40,
    case_material: "Stainless Steel",
    case_material_tier: "steel_316l",
    crystal_material: "Sapphire Crystal",
    crystal_tier: "sapphire",
    strap_material: "Stainless Steel Bracelet",
    gender: "unisex",
    watch_styles: ["analog", "dress"],
    water_resistance_m: 30,
    water_resistance_display: "3 ATM (30 m)",
    official_url: "https://www.titan.co.in/",
    last_verified_at: "2026-12-04",
    popularity_score: 88,
  }),
  makeSampleWatch("00000000-0000-4000-8000-000000000209", "seiko", {
    name: "5 Sports SKX Skeleton Style",
    slug: "seiko-5-sports-srpj45k1",
    model_number: "SRPJ45K1",
    reference_number: "SRPJ45K1",
    collection: "5 Sports",
    category: "everyday",
    price_inr: 40000,
    original_price_inr: null,
    price_as_of: "2026-12-04",
    availability: "unknown",
    movement_type: "automatic",
    movement_kind: "mechanical",
    movement_manufacturer: "Seiko",
    calibre: "4R36",
    power_reserve_hours: 41,
    power_reserve_display: "41 hours",
    case_diameter_mm: 42.5,
    case_thickness_mm: 13.4,
    lug_to_lug_mm: 46,
    lug_width_mm: 22,
    case_material: "Stainless Steel",
    case_material_tier: "steel_316l",
    crystal_material: "Hardlex",
    crystal_tier: "hardlex_mineral",
    strap_material: "NATO Fabric Strap",
    gender: "men",
    watch_styles: ["analog", "skeleton_open_heart"],
    water_resistance_m: 100,
    water_resistance_display: "10 bar (100 m)",
    complications: ["Day", "Date"],
    official_url: "https://www.seikowatches.co.in/",
    last_verified_at: "2026-12-04",
    popularity_score: 97,
  }),
  makeSampleWatch("00000000-0000-4000-8000-000000000203", "seiko", {
    name: "5 Sports Automatic",
    slug: "seiko-5-sports-srpd",
    model_number: "SRPD55K1",
    reference_number: "SRPD55K1",
    collection: "5 Sports",
    category: "everyday",
    price_inr: 22500,
    original_price_inr: 25000,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    movement_type: "automatic",
    movement_kind: "mechanical",
    movement_manufacturer: "Seiko",
    calibre: "4R36",
    power_reserve_hours: 41,
    power_reserve_display: "41 hours",
    case_diameter_mm: 42.5,
    case_thickness_mm: 13.4,
    lug_to_lug_mm: 46,
    lug_width_mm: 22,
    case_material: "Stainless Steel",
    case_material_tier: "steel_316l",
    crystal_material: "Hardlex",
    crystal_tier: "hardlex_mineral",
    strap_material: "Stainless Steel Bracelet",
    gender: "men",
    watch_styles: ["analog", "diver"],
    water_resistance_m: 100,
    water_resistance_display: "10 bar (100 m)",
    complications: ["Day", "Date"],
    official_url: "https://www.seikowatches.com/in-en/products/5sports",
    last_verified_at: "2026-12-04",
    popularity_score: 96,
  }),
  makeSampleWatch("00000000-0000-4000-8000-000000000204", "tissot", {
    name: "PRX Powermatic 80",
    slug: "tissot-prx-powermatic-80",
    model_number: "T137.407",
    reference_number: "T137.407.11.041.00",
    collection: "PRX",
    category: "everyday",
    price_inr: 68500,
    original_price_inr: null,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    movement_type: "automatic",
    movement_kind: "mechanical",
    movement_manufacturer: "ETA / Tissot",
    calibre: "Powermatic 80",
    power_reserve_hours: 80,
    power_reserve_display: "80 hours",
    case_diameter_mm: 40,
    case_thickness_mm: 10.9,
    case_material: "316L Stainless Steel",
    case_material_tier: "steel_316l",
    crystal_material: "Sapphire Crystal",
    crystal_tier: "sapphire",
    strap_material: "Integrated Stainless Steel Bracelet",
    gender: "men",
    watch_styles: ["analog", "dress", "retro_vintage"],
    water_resistance_m: 100,
    water_resistance_display: "10 bar (100 m)",
    complications: ["Date"],
    official_url: "https://www.tissotwatches.com/en-in/",
    last_verified_at: "2026-12-04",
    popularity_score: 98,
  }),
  makeSampleWatch("00000000-0000-4000-8000-000000000205", "hmt", {
    name: "Janata Hand-Wound",
    slug: "hmt-janata-mechanical",
    model_number: "Janata",
    collection: "Janata",
    category: "dress",
    movement_type: "manual",
    movement_kind: "mechanical",
    movement_manufacturer: "HMT",
    case_diameter_mm: 35,
    case_material: "Stainless Steel",
    case_material_tier: "steel_316l",
    crystal_material: "Acrylic",
    crystal_tier: "acrylic",
    strap_material: "Leather Strap",
    gender: "unisex",
    watch_styles: ["analog", "dress", "retro_vintage"],
    official_url: "https://www.hmtwatches.in/",
    last_verified_at: "2026-12-04",
    popularity_score: 84,
  }),
  makeSampleWatch("00000000-0000-4000-8000-000000000206", "g-shock", {
    name: "DW-5600 Classic Square",
    slug: "g-shock-dw-5600",
    model_number: "DW-5600E",
    reference_number: "DW-5600E-1V",
    collection: "Origin",
    category: "digital",
    price_inr: 5995,
    original_price_inr: 7995,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    movement_type: "digital",
    movement_kind: "quartz",
    case_diameter_mm: 42.8,
    case_material: "Resin",
    case_material_tier: "brass_alloy_resin",
    crystal_material: "Mineral Glass",
    crystal_tier: "hardlex_mineral",
    strap_material: "Resin Strap",
    gender: "unisex",
    watch_styles: ["digital", "retro_vintage"],
    water_resistance_m: 200,
    water_resistance_display: "20 bar (200 m)",
    complications: ["Stopwatch", "Countdown Timer", "Alarm"],
    official_url: "https://www.casio.com/in/watches/gshock/",
    last_verified_at: "2026-12-04",
    popularity_score: 91,
  }),
  makeSampleWatch("00000000-0000-4000-8000-000000000207", "citizen", {
    name: "Promaster Eco-Drive",
    slug: "citizen-promaster-eco-drive",
    model_number: "BN0150",
    reference_number: "BN0150-28E",
    collection: "Promaster Marine",
    category: "diver",
    price_inr: 24900,
    original_price_inr: 28900,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    movement_type: "solar_quartz",
    movement_kind: "quartz",
    movement_manufacturer: "Citizen",
    calibre: "E168",
    case_diameter_mm: 44,
    case_material: "Stainless Steel",
    case_material_tier: "steel_316l",
    crystal_material: "Mineral Glass",
    crystal_tier: "hardlex_mineral",
    strap_material: "Resin Strap",
    gender: "men",
    watch_styles: ["analog", "diver"],
    water_resistance_m: 200,
    water_resistance_display: "200 m (20 ATM)",
    bezel: "Unidirectional rotating",
    official_url: "https://www.citizenwatches.co.in/",
    last_verified_at: "2026-12-04",
    popularity_score: 86,
  }),
  makeSampleWatch("00000000-0000-4000-8000-000000000208", "timex", {
    name: "Marlin Mechanical",
    slug: "timex-marlin-mechanical",
    model_number: "TW2R47900",
    collection: "Marlin",
    category: "dress",
    movement_type: "manual",
    movement_kind: "mechanical",
    case_diameter_mm: 34,
    case_material: "Stainless Steel",
    case_material_tier: "steel_316l",
    crystal_material: "Acrylic",
    crystal_tier: "acrylic",
    strap_material: "Leather Strap",
    gender: "women",
    watch_styles: ["analog", "dress", "retro_vintage"],
    water_resistance_m: 30,
    water_resistance_display: "30 m (3 ATM)",
    official_url: "https://www.timexindia.com/",
    last_verified_at: "2026-12-04",
    popularity_score: 82,
  }),
];

interface WorldBrandJson {
  slug: string;
  name: string;
  country: string;
  founding_year: number;
  official_url: string;
  story: string;
}

interface WorldWatchJson {
  brand_slug: string;
  name: string;
  slug: string;
  model_number: string | null;
  reference_number: string | null;
  collection: string | null;
  category: string;
  price_inr: number | null;
  original_price_inr: number | null;
  movement_type: string | null;
  movement_manufacturer: string | null;
  calibre: string | null;
  power_reserve_hours: number | null;
  power_reserve_display: string | null;
  case_diameter_mm: number | null;
  case_thickness_mm: number | null;
  lug_to_lug_mm: number | null;
  lug_width_mm: number | null;
  case_material: string | null;
  crystal_material: string | null;
  dial_color: string | null;
  strap_material: string | null;
  water_resistance_m: number | null;
  water_resistance_display: string | null;
  bezel: string | null;
  complications: string[];
  gender: "men" | "women" | "unisex" | null;
  watch_styles: string[] | null;
  popularity_score: number;
  amazon_asin: string | null;
  amazon_url: string | null;
  flipkart_url: string | null;
  official_url: string | null;
}

let cachedWorldBrands: Brand[] | null = null;
let cachedWorldWatches: WatchWithRelations[] | null = null;
let cachedCatalogStoreLinks:
  | Map<
      string,
      {
        amazon_asin: string | null;
        amazon_url: string | null;
        flipkart_url: string | null;
      }
    >
  | null = null;

function getCatalogStoreLinkMap() {
  if (cachedCatalogStoreLinks) return cachedCatalogStoreLinks;
  const map = new Map<
    string,
    {
      amazon_asin: string | null;
      amazon_url: string | null;
      flipkart_url: string | null;
    }
  >();
  for (const raw of loadWorldWatchesJson()) {
    map.set(raw.slug.toLowerCase(), {
      amazon_asin: raw.amazon_asin ?? null,
      amazon_url: raw.amazon_url ?? null,
      flipkart_url: raw.flipkart_url ?? null,
    });
  }
  for (const w of EXPANDED_WATCHES) {
    const key = w.slug.toLowerCase();
    const existing = map.get(key);
    map.set(key, {
      amazon_asin: w.amazon_asin ?? existing?.amazon_asin ?? null,
      amazon_url: w.amazon_url ?? existing?.amazon_url ?? null,
      flipkart_url: w.flipkart_url ?? existing?.flipkart_url ?? null,
    });
  }
  cachedCatalogStoreLinks = map;
  return cachedCatalogStoreLinks;
}

export function getExpandedWorldBrands(): Brand[] {
  if (cachedWorldBrands) return cachedWorldBrands;
  const seenSlugs = new Set(EXPANDED_BRANDS.map((b) => b.slug.toLowerCase()));
  const seenNames = new Set(EXPANDED_BRANDS.map((b) => b.name.trim().toLowerCase()));
  const list: Brand[] = [...EXPANDED_BRANDS];
  let idx = EXPANDED_BRANDS.length + 1;

  for (const raw of worldBrandsRaw as unknown as WorldBrandJson[]) {
    const slugKey = raw.slug.toLowerCase();
    const nameKey = raw.name.trim().toLowerCase();
    if (seenSlugs.has(slugKey) || seenNames.has(nameKey)) continue;
    seenSlugs.add(slugKey);
    seenNames.add(nameKey);
    list.push({
      id: `00000000-0000-4000-8000-00000001${String(idx++).padStart(4, "0")}`,
      name: raw.name,
      slug: raw.slug,
      country: raw.country,
      founding_year: raw.founding_year,
      logo_url: null,
      logo_source: null,
      logo_license_note: null,
      story: raw.story,
      official_url: raw.official_url,
      is_featured: false,
      is_sample: false,
      created_at: ISO_DATE,
      updated_at: ISO_DATE,
    });
  }

  cachedWorldBrands = list.sort((a, b) => a.name.localeCompare(b.name));
  return cachedWorldBrands;
}

function loadWorldWatchesJson(): WorldWatchJson[] {
  try {
    const filePath = path.resolve(process.cwd(), "src/data/worldWatches.json");
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as WorldWatchJson[];
  } catch {
    return [];
  }
}

export function getExpandedWorldWatches(): WatchWithRelations[] {
  if (cachedWorldWatches) return cachedWorldWatches;

  const brands = getExpandedWorldBrands();
  const brandBySlugMap = new Map(brands.map((b) => [b.slug.toLowerCase(), b]));

  const merged: WatchWithRelations[] = [...EXPANDED_WATCHES];
  const seenSlugs = new Set(EXPANDED_WATCHES.map((w) => w.slug.toLowerCase()));
  const seenBrandModel = new Set(
    EXPANDED_WATCHES.map((w) => `${w.brand.name}::${w.name}`.toLowerCase())
  );

  let idx = EXPANDED_WATCHES.length + 1;
  for (const raw of loadWorldWatchesJson()) {
    const slugKey = raw.slug.toLowerCase();
    const brand = brandBySlugMap.get(raw.brand_slug.toLowerCase());
    if (!brand) continue;
    const modelKey = `${brand.name}::${raw.name}`.toLowerCase();
    if (seenSlugs.has(slugKey) || seenBrandModel.has(modelKey)) continue;

    seenSlugs.add(slugKey);
    seenBrandModel.add(modelKey);

    const id = `00000000-0000-4000-8000-00000003${String(idx++).padStart(4, "0")}`;
    const movementType = (raw.movement_type ?? "automatic") as MovementType;
    const verifiedImg = getVerifiedBrandModelWatchImage(
      raw.slug,
      brand.name,
      raw.name
    );

    const baseWatch: WatchWithRelations = {
      id,
      brand_id: brand.id,
      name: raw.name,
      slug: raw.slug,
      model_number: raw.model_number,
      reference_number: raw.reference_number,
      collection: raw.collection,
      launch_year: null,
      availability: "in_stock",
      category: (raw.category || "everyday") as WatchCategory,
      price_inr: raw.price_inr,
      original_price_inr: raw.original_price_inr,
      price_as_of: "2026-12-05",
      movement_type: movementType,
      movement_kind: inferMovementKind(movementType),
      movement_manufacturer: raw.movement_manufacturer,
      calibre: raw.calibre,
      power_reserve_hours: raw.power_reserve_hours,
      power_reserve_display: raw.power_reserve_display,
      case_diameter_mm: raw.case_diameter_mm,
      case_thickness_mm: raw.case_thickness_mm,
      lug_to_lug_mm: raw.lug_to_lug_mm,
      lug_width_mm: raw.lug_width_mm,
      case_material: raw.case_material,
      case_material_tier: inferCaseMaterialTier(raw.case_material),
      crystal_material: raw.crystal_material,
      crystal_tier: inferCrystalTier(raw.crystal_material),
      dial_color: raw.dial_color,
      strap_material: raw.strap_material,
      water_resistance_m: raw.water_resistance_m,
      water_resistance_display: raw.water_resistance_display,
      lume: "Super-LumiNova",
      complications: Array.isArray(raw.complications) ? raw.complications : [],
      bezel: raw.bezel,
      clasp: "Deployant / Tang Buckle",
      weight_g: null,
      warranty_months: 24,
      official_url: raw.official_url ?? brand.official_url,
      amazon_asin: raw.amazon_asin,
      amazon_url: raw.amazon_url,
      flipkart_url: raw.flipkart_url,
      last_verified_at: "2026-12-05",
      popularity_score: raw.popularity_score ?? 80,
      status: "published",
      gender: raw.gender ?? "unisex",
      watch_styles: raw.watch_styles ?? ["analog"],
      is_sample: false,
      created_at: ISO_DATE,
      updated_at: ISO_DATE,
      brand,
      images: verifiedImg
        ? [
            {
              id: `${id}-img`,
              watch_id: id,
              storage_path: verifiedImg,
              public_url: verifiedImg,
              alt_text: `${brand.name} ${raw.name}`,
              image_source: "WatchoSpec Horology Reference",
              license_note: "Verified horology product reference",
              sort_order: 0,
              is_primary: true,
              created_at: ISO_DATE,
            },
          ]
        : [],
      sources: [],
      specifications: [],
    };

    const score = computeWatchSpecScore(baseWatch);
    baseWatch.specoscore = {
      id: `${id}-score`,
      watch_id: id,
      movement_quality: score,
      crystal: score,
      case_and_material: score,
      water_resistance: score,
      lume: score,
      build_quality: score,
      complications: score,
      brand_heritage: score,
      value_for_money: score,
      computed_score: score,
      is_incomplete: false,
      owner_override_score: score,
      explanation: "WatchoSpec objective SpecoScore across horological hardware & INR value",
      methodology_version: "v2",
      created_at: ISO_DATE,
      updated_at: ISO_DATE,
    };

    merged.push(baseWatch);
  }

  cachedWorldWatches = merged;
  return cachedWorldWatches;
}

function mergeWithExpandedBrands(dbBrands: Brand[]): Brand[] {
  const merged = [...dbBrands];
  const seenSlugs = new Set(dbBrands.map((b) => b.slug.toLowerCase()));
  const seenNames = new Set(dbBrands.map((b) => b.name.trim().toLowerCase()));

  for (const b of getExpandedWorldBrands()) {
    if (seenSlugs.has(b.slug.toLowerCase()) || seenNames.has(b.name.trim().toLowerCase())) {
      continue;
    }
    seenSlugs.add(b.slug.toLowerCase());
    seenNames.add(b.name.trim().toLowerCase());
    merged.push(b);
  }
  return merged.sort((a, b) => a.name.localeCompare(b.name));
}

function mergeWithExpandedWatches(
  dbWatches: WatchWithRelations[]
): WatchWithRelations[] {
  const merged = [...dbWatches];
  const seenSlugs = new Set(dbWatches.map((w) => w.slug.toLowerCase()));
  const seenBrandRef = new Set(
    dbWatches
      .filter((w) => w.reference_number)
      .map((w) => `${w.brand.name}::${w.reference_number}`.toLowerCase())
  );
  const seenBrandModel = new Set(
    dbWatches.map((w) => `${w.brand.name}::${w.name}`.toLowerCase())
  );

  for (const w of getExpandedWorldWatches()) {
    const slugKey = w.slug.toLowerCase();
    const refKey = w.reference_number
      ? `${w.brand.name}::${w.reference_number}`.toLowerCase()
      : null;
    const modelKey = `${w.brand.name}::${w.name}`.toLowerCase();
    if (
      seenSlugs.has(slugKey) ||
      seenBrandModel.has(modelKey) ||
      (refKey && seenBrandRef.has(refKey))
    ) {
      continue;
    }
    seenSlugs.add(slugKey);
    seenBrandModel.add(modelKey);
    if (refKey) seenBrandRef.add(refKey);
    merged.push(w);
  }
  return merged;
}

async function fetchPublishedBrandsFromSource(): Promise<{
  brands: Brand[];
  source: "supabase" | "fallback";
}> {
  if (!isSupabaseConfigured()) {
    return { brands: getExpandedWorldBrands(), source: "fallback" };
  }

  const supabase = createStatelessReadClient();
  if (!supabase) {
    return { brands: getExpandedWorldBrands(), source: "fallback" };
  }

  const { data, error } = await fetchAllPaginatedRows<Brand>((from, to) =>
    supabase
      .from("brands")
      .select("*")
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to)
  );

  if (error || !data || data.length === 0) {
    return { brands: getExpandedWorldBrands(), source: "fallback" };
  }

  if (data.length >= 300) {
    return {
      brands: [...data]
        .map((b) =>
          b.slug.toLowerCase() === "dwc"
            ? { ...b, official_url: "https://delhiwatchcompany.com/" }
            : b
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
      source: "supabase",
    };
  }

  return {
    brands: mergeWithExpandedBrands(
      data.map((b) =>
        b.slug.toLowerCase() === "dwc"
          ? { ...b, official_url: "https://delhiwatchcompany.com/" }
          : b
      )
    ),
    source: "supabase",
  };
}

const MEMORY_CATALOGUE_TTL_MS = 3_600_000;
const MEMORY_FALLBACK_TTL_MS = 5_000;
let skipAuxWatchJoins = false;
let memoryBrandsCache: {
  data: { brands: Brand[]; source: "supabase" | "fallback" };
  expiresAt: number;
} | null = null;
let memoryWatchesCache: {
  data: { watches: WatchWithRelations[]; source: "supabase" | "fallback" };
  expiresAt: number;
} | null = null;

export function invalidateCatalogueMemoryCache() {
  skipAuxWatchJoins = false;
  memoryBrandsCache = null;
  memoryWatchesCache = null;
}

export async function getPublishedBrands(): Promise<{
  brands: Brand[];
  source: "supabase" | "fallback";
}> {
  if (memoryBrandsCache && memoryBrandsCache.expiresAt > Date.now()) {
    return memoryBrandsCache.data;
  }
  const result = await fetchPublishedBrandsFromSource();
  const ttl =
    result.source === "supabase"
      ? MEMORY_CATALOGUE_TTL_MS
      : MEMORY_FALLBACK_TTL_MS;
  memoryBrandsCache = {
    data: result,
    expiresAt: Date.now() + ttl,
  };
  return result;
}

export async function getBrandBySlug(slug: string): Promise<{
  brand: Brand | null;
  watches: WatchWithRelations[];
  source: "supabase" | "fallback";
}> {
  const [{ brands, source }, { watches: allWatches }] = await Promise.all([
    getPublishedBrands(),
    getPublishedWatches(),
  ]);
  const brand =
    brands.find((b) => b.slug === slug) ??
    getExpandedWorldBrands().find((b) => b.slug === slug) ??
    null;

  if (!brand) {
    return { brand: null, watches: [], source };
  }

  const watches = allWatches.filter((w) => w.brand.slug === brand.slug);
  return { brand, watches, source };
}

async function fetchAllPublishedWatchesFromSource(): Promise<{
  watches: WatchWithRelations[];
  source: "supabase" | "fallback";
}> {
  if (!isSupabaseConfigured()) {
    return { watches: getExpandedWorldWatches(), source: "fallback" };
  }

  const supabase = createStatelessReadClient();
  if (!supabase) {
    return { watches: getExpandedWorldWatches(), source: "fallback" };
  }

  let data: unknown[] = [];
  let error: { message?: string } | null = null;

  if (!skipAuxWatchJoins) {
    const fullRes = await fetchAllPaginatedRows((from, to) =>
      supabase
        .from("watches")
        .select(
          `
          *,
          brand:brands(*),
          images:watch_images(*),
          sources:watch_sources(*),
          specifications:watch_specifications(*),
          specoscore:specoscores(*)
        `
        )
        .eq("status", "published")
        .order("id", { ascending: true })
        .range(from, to)
    );
    data = fullRes.data;
    error = fullRes.error;
    if (error && /permission denied/i.test(error.message ?? "")) {
      skipAuxWatchJoins = true;
    }
  }

  // If auxiliary join tables lack GRANT SELECT in Supabase yet, fetch watches + brands directly
  if (
    skipAuxWatchJoins ||
    (error && /permission denied/i.test(error.message ?? ""))
  ) {
    const simpleRes = await fetchAllPaginatedRows((from, to) =>
      supabase
        .from("watches")
        .select("*, brand:brands(*)")
        .eq("status", "published")
        .order("id", { ascending: true })
        .range(from, to)
    );
    data = simpleRes.data;
    error = simpleRes.error;
  }

  if (error || !data || data.length === 0) {
    return { watches: getExpandedWorldWatches(), source: "fallback" };
  }

  const storeLinkMap = getCatalogStoreLinkMap();
  const curatedWatchOverlaySlugs = new Set([
    "argos-apollo-3",
    "dwc-havelock",
    "dwc-everest",
    "dwc-vayu",
    "casio-duro-mdv-106",
    "hmt-tareeq-quartz",
  ]);
  const curatedWatchOverlayMap = new Map(
    EXPANDED_WATCHES.filter((ew) =>
      curatedWatchOverlaySlugs.has(ew.slug.toLowerCase())
    ).map((ew) => [ew.slug.toLowerCase(), ew])
  );
  const hydrated = (data as unknown as WatchWithRelations[]).map((w) => {
    const curatedOverlay = curatedWatchOverlayMap.get(w.slug.toLowerCase());
    const normalizedBrand =
      w.brand?.slug?.toLowerCase() === "dwc"
        ? { ...w.brand, official_url: "https://delhiwatchcompany.com/" }
        : w.brand;
    const mergedWatch: WatchWithRelations = curatedOverlay
      ? {
          ...w,
          brand: normalizedBrand,
          price_inr: curatedOverlay.price_inr,
          availability: curatedOverlay.availability,
          movement_type: curatedOverlay.movement_type,
          movement_kind: curatedOverlay.movement_kind,
          movement_manufacturer: curatedOverlay.movement_manufacturer,
          calibre: curatedOverlay.calibre,
          power_reserve_hours: curatedOverlay.power_reserve_hours,
          power_reserve_display: curatedOverlay.power_reserve_display,
          case_diameter_mm: curatedOverlay.case_diameter_mm,
          case_thickness_mm: curatedOverlay.case_thickness_mm,
          lug_to_lug_mm: curatedOverlay.lug_to_lug_mm,
          lug_width_mm: curatedOverlay.lug_width_mm,
          case_material: curatedOverlay.case_material,
          case_material_tier: curatedOverlay.case_material_tier,
          crystal_material: curatedOverlay.crystal_material,
          crystal_tier: curatedOverlay.crystal_tier,
          strap_material: curatedOverlay.strap_material,
          water_resistance_m: curatedOverlay.water_resistance_m,
          water_resistance_display: curatedOverlay.water_resistance_display,
          weight_g: curatedOverlay.weight_g,
          complications: curatedOverlay.complications,
          official_url: curatedOverlay.official_url,
        }
      : {
          ...w,
          brand: normalizedBrand,
        };
    const rawSpeco = Array.isArray(mergedWatch.specoscore)
      ? (mergedWatch.specoscore[0] ?? null)
      : (mergedWatch.specoscore ?? null);
    const computedScore = rawSpeco ? null : computeWatchSpecScore(mergedWatch);
    const catalogLinks = storeLinkMap.get(mergedWatch.slug.toLowerCase());
    return {
      ...mergedWatch,
      amazon_asin: mergedWatch.amazon_asin ?? catalogLinks?.amazon_asin ?? null,
      amazon_url: mergedWatch.amazon_url ?? catalogLinks?.amazon_url ?? null,
      flipkart_url: mergedWatch.flipkart_url ?? catalogLinks?.flipkart_url ?? null,
      images: resolveWatchImagesFallback(
        mergedWatch.id,
        mergedWatch.slug,
        mergedWatch.brand?.name ?? "",
        mergedWatch.name,
        mergedWatch.category,
        mergedWatch.images
      ),
      sources: mergedWatch.sources ?? [],
      specifications: mergedWatch.specifications ?? [],
      specoscore:
        rawSpeco ??
        (computedScore !== null
          ? {
              id: `${mergedWatch.id}-score`,
              watch_id: mergedWatch.id,
              movement_quality: computedScore,
              crystal: computedScore,
              case_and_material: computedScore,
              water_resistance: computedScore,
              lume: computedScore,
              build_quality: computedScore,
              complications: computedScore,
              brand_heritage: computedScore,
              value_for_money: computedScore,
              computed_score: computedScore,
              is_incomplete: false,
              owner_override_score: computedScore,
              explanation:
                "WatchoSpec objective SpecoScore across horological hardware & INR value",
              methodology_version: "v2",
              created_at: mergedWatch.created_at,
              updated_at: mergedWatch.updated_at,
            }
          : null),
    };
  });

  if (hydrated.length >= 9000) {
    return {
      watches: hydrated,
      source: "supabase",
    };
  }

  return {
    watches: mergeWithExpandedWatches(hydrated),
    source: "supabase",
  };
}

export async function getPublishedWatches(
  filters: CatalogueFilterParams = {}
): Promise<{
  watches: WatchWithRelations[];
  source: "supabase" | "fallback";
}> {
  if (memoryWatchesCache && memoryWatchesCache.expiresAt > Date.now()) {
    return {
      watches: filterAndSortWatches(memoryWatchesCache.data.watches, filters),
      source: memoryWatchesCache.data.source,
    };
  }
  const result = await fetchAllPublishedWatchesFromSource();
  const ttl =
    result.source === "supabase"
      ? MEMORY_CATALOGUE_TTL_MS
      : MEMORY_FALLBACK_TTL_MS;
  memoryWatchesCache = {
    data: result,
    expiresAt: Date.now() + ttl,
  };
  return {
    watches: filterAndSortWatches(result.watches, filters),
    source: result.source,
  };
}

export async function getWatchBySlug(slug: string): Promise<{
  watch: WatchWithRelations | null;
  related: WatchWithRelations[];
  source: "supabase" | "fallback";
}> {
  const { watches, source } = await getPublishedWatches();
  const watch = watches.find((w) => w.slug === slug) ?? null;
  const related = watch
    ? watches
        .filter(
          (w) =>
            w.id !== watch.id &&
            (w.category === watch.category || w.brand.slug === watch.brand.slug)
        )
        .slice(0, 4)
    : [];

  return { watch, related, source };
}

export async function getUserFavoriteWatchIds(
  userId: string | null
): Promise<string[]> {
  if (!userId || !isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("favorites")
    .select("watch_id")
    .eq("user_id", userId);

  return (data ?? []).map((row: { watch_id: string }) => row.watch_id);
}
