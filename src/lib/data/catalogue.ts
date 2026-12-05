import { EXPANDED_BRANDS, EXPANDED_WATCHES } from "@/data/expandedCatalogue";
import {
  getBrandFallbackWatchImage,
  getLocalWatchImageBySlug,
} from "@/data/watchImages";
import { isSupabaseConfigured } from "@/lib/env";
import {
  cachedPublicQuery,
  createStatelessReadClient,
  withSupabaseTimeout,
} from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  filterAndSortWatches,
  type CatalogueFilterParams,
} from "@/lib/domain/catalogue";
import { computeWatchSpecScore } from "@/lib/domain/specoscore";
import type {
  Brand,
  Watch,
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
  category: string,
  existing: WatchImage[] | null | undefined
): WatchImage[] {
  const sorted = [...(existing ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const localImg =
    getLocalWatchImageBySlug(slug) ??
    getBrandFallbackWatchImage(brandName, watchName, category);

  // If DB rows exist, keep valid non-external-broken paths or append local fallback if none
  if (sorted.length > 0) {
    return sorted;
  }

  return [
    {
      id: `${watchId}-local-img`,
      watch_id: watchId,
      storage_path: localImg,
      public_url: localImg,
      alt_text: `${brandName} ${watchName}`,
      image_source: "Official Brand / WatchoSpec Verified Catalogue",
      license_note: "Verified horology product photograph",
      sort_order: 0,
      is_primary: true,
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

function mergeWithExpandedBrands(dbBrands: Brand[]): Brand[] {
  const merged = [...dbBrands];
  const seenSlugs = new Set(dbBrands.map((b) => b.slug.toLowerCase()));
  const seenNames = new Set(dbBrands.map((b) => b.name.trim().toLowerCase()));

  for (const b of EXPANDED_BRANDS) {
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

  for (const w of EXPANDED_WATCHES) {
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

const fetchPublishedBrandsCached = cachedPublicQuery(
  async (): Promise<{
    brands: Brand[];
    source: "supabase" | "fallback";
  }> => {
    if (!isSupabaseConfigured()) {
      return { brands: EXPANDED_BRANDS, source: "fallback" };
    }

    const supabase = createStatelessReadClient();
    if (!supabase) return { brands: EXPANDED_BRANDS, source: "fallback" };

    const { data, error } = await withSupabaseTimeout(
      supabase.from("brands").select("*").order("name", { ascending: true }),
      { data: null, error: { message: "timeout" } }
    );

    if (error || !data || data.length === 0) {
      return { brands: EXPANDED_BRANDS, source: "fallback" };
    }

    return {
      brands: mergeWithExpandedBrands(data as Brand[]),
      source: "supabase",
    };
  },
  ["published-brands"],
  { revalidate: 60, tags: ["brands"] }
);

const MEMORY_CATALOGUE_TTL_MS = 60_000;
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
  const result = await fetchPublishedBrandsCached();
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
    EXPANDED_BRANDS.find((b) => b.slug === slug) ??
    null;

  if (!brand) {
    return { brand: null, watches: [], source };
  }

  const watches = allWatches.filter((w) => w.brand.slug === brand.slug);
  return { brand, watches, source };
}

const fetchAllPublishedWatchesCached = cachedPublicQuery(
  async (): Promise<{
    watches: WatchWithRelations[];
    source: "supabase" | "fallback";
  }> => {
    if (!isSupabaseConfigured()) {
      return { watches: EXPANDED_WATCHES, source: "fallback" };
    }

    const supabase = createStatelessReadClient();
    if (!supabase) {
      return { watches: EXPANDED_WATCHES, source: "fallback" };
    }

    let data: unknown[] | null = null;
    let error: { message?: string } | null = null;

    if (!skipAuxWatchJoins) {
      const fullRes = await withSupabaseTimeout(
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
          .eq("status", "published"),
        { data: null, error: { message: "timeout" } }
      );
      data = fullRes.data;
      error = fullRes.error ?? null;
      if (error && /permission denied/i.test(error.message ?? "")) {
        skipAuxWatchJoins = true;
      }
    }

    // If auxiliary join tables lack GRANT SELECT in Supabase yet, fetch watches + brands directly
    if (skipAuxWatchJoins || (error && /permission denied/i.test(error.message ?? ""))) {
      const simpleRes = await withSupabaseTimeout(
        supabase
          .from("watches")
          .select("*, brand:brands(*)")
          .eq("status", "published"),
        { data: null, error: { message: "timeout" } }
      );
      data = simpleRes.data;
      error = simpleRes.error ?? null;
    }

    if (error || !data || data.length === 0) {
      return { watches: EXPANDED_WATCHES, source: "fallback" };
    }

    const hydrated = (data as unknown as WatchWithRelations[]).map((w) => {
      const rawSpeco = Array.isArray(w.specoscore)
        ? (w.specoscore[0] ?? null)
        : (w.specoscore ?? null);
      const computedScore = rawSpeco ? null : computeWatchSpecScore(w);
      return {
        ...w,
        images: resolveWatchImagesFallback(
          w.id,
          w.slug,
          w.brand?.name ?? "",
          w.name,
          w.category,
          w.images
        ),
        sources: w.sources ?? [],
        specifications: w.specifications ?? [],
        specoscore:
          rawSpeco ??
          (computedScore !== null
            ? {
                id: `${w.id}-score`,
                watch_id: w.id,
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
                  "WatchoSpec objective hardware & INR value score",
                methodology_version: "v2",
                created_at: w.created_at,
                updated_at: w.updated_at,
              }
            : null),
      };
    });

    return {
      watches: mergeWithExpandedWatches(hydrated),
      source: "supabase",
    };
  },
  ["published-watches"],
  { revalidate: 60, tags: ["watches", "brands"] }
);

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
  const result = await fetchAllPublishedWatchesCached();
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
