import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  filterAndSortWatches,
  type CatalogueFilterParams,
} from "@/lib/domain/catalogue";
import type {
  Brand,
  Watch,
  WatchImage,
  WatchSource,
  WatchSpecification,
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

function makeSampleWatch(
  id: string,
  brandSlug: string,
  partial: Partial<Watch> & Pick<Watch, "name" | "slug" | "category">
): WatchWithRelations {
  const brand = brandBySlug(brandSlug);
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
    images: [],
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
    water_resistance_m: 30,
    water_resistance_display: "30 m (3 ATM)",
    official_url: "https://www.timexindia.com/",
    last_verified_at: "2026-12-04",
    popularity_score: 82,
  }),
];

export async function getPublishedBrands(): Promise<{
  brands: Brand[];
  source: "supabase" | "fallback";
}> {
  if (!isSupabaseConfigured()) {
    return { brands: FALLBACK_BRANDS, source: "fallback" };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { brands: FALLBACK_BRANDS, source: "fallback" };

  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .order("name", { ascending: true });

  if (error || !data) {
    return { brands: FALLBACK_BRANDS, source: "fallback" };
  }

  return { brands: data as Brand[], source: "supabase" };
}

export async function getBrandBySlug(slug: string): Promise<{
  brand: Brand | null;
  watches: WatchWithRelations[];
  source: "supabase" | "fallback";
}> {
  const fallbackBrandResult = () => {
    const brand = FALLBACK_BRANDS.find((b) => b.slug === slug) ?? null;
    const watches = brand
      ? FALLBACK_WATCHES.filter((w) => w.brand_id === brand.id)
      : [];
    return { brand, watches, source: "fallback" as const };
  };

  if (!isSupabaseConfigured()) {
    return fallbackBrandResult();
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return fallbackBrandResult();
  }

  const { data: brand, error } = await supabase
    .from("brands")
    .select("*")
    .eq("slug", slug)
    .maybeSingle<Brand>();

  if (error) {
    return fallbackBrandResult();
  }

  if (!brand) {
    return { brand: null, watches: [], source: "supabase" };
  }

  const { watches } = await getPublishedWatches({ brand: brand.slug });
  return { brand, watches, source: "supabase" };
}

export async function getPublishedWatches(
  filters: CatalogueFilterParams = {}
): Promise<{
  watches: WatchWithRelations[];
  source: "supabase" | "fallback";
}> {
  if (!isSupabaseConfigured()) {
    return {
      watches: filterAndSortWatches(FALLBACK_WATCHES, filters),
      source: "fallback",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      watches: filterAndSortWatches(FALLBACK_WATCHES, filters),
      source: "fallback",
    };
  }

  const { data, error } = await supabase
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
    .eq("status", "published");

  if (error || !data) {
    return {
      watches: filterAndSortWatches(FALLBACK_WATCHES, filters),
      source: "fallback",
    };
  }

  const hydrated = (data as unknown as WatchWithRelations[]).map((w) => ({
    ...w,
    images: (w.images ?? []).sort((a, b) => a.sort_order - b.sort_order),
    sources: w.sources ?? [],
    specifications: w.specifications ?? [],
    specoscore: Array.isArray(w.specoscore)
      ? (w.specoscore[0] ?? null)
      : (w.specoscore ?? null),
  }));

  return {
    watches: filterAndSortWatches(hydrated, filters),
    source: "supabase",
  };
}

export async function getWatchBySlug(slug: string): Promise<{
  watch: WatchWithRelations | null;
  related: WatchWithRelations[];
  source: "supabase" | "fallback";
}> {
  const fallbackWatchResult = () => {
    const watch = FALLBACK_WATCHES.find((w) => w.slug === slug) ?? null;
    const related = watch
      ? FALLBACK_WATCHES.filter(
          (w) =>
            w.id !== watch.id &&
            (w.category === watch.category || w.brand_id === watch.brand_id)
        ).slice(0, 4)
      : [];
    return { watch, related, source: "fallback" as const };
  };

  if (!isSupabaseConfigured()) {
    return fallbackWatchResult();
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return fallbackWatchResult();
  }

  const { data, error } = await supabase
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
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    return fallbackWatchResult();
  }

  if (!data) {
    return { watch: null, related: [], source: "supabase" };
  }

  const watch = data as unknown as WatchWithRelations;
  watch.images = (watch.images ?? []).sort(
    (a: WatchImage, b: WatchImage) => a.sort_order - b.sort_order
  );
  watch.sources = (watch.sources ?? []) as WatchSource[];
  watch.specifications = (watch.specifications ?? []) as WatchSpecification[];
  watch.specoscore = Array.isArray(watch.specoscore)
    ? (watch.specoscore[0] ?? null)
    : (watch.specoscore ?? null);

  const { watches: all } = await getPublishedWatches({
    category: watch.category,
  });
  const related = all.filter((w) => w.id !== watch.id).slice(0, 4);

  return { watch, related, source: "supabase" };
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
