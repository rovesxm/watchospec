import {
  getVerifiedBrandModelWatchImage,
  isVerifiedWatchImageUrl,
} from "@/data/watchImages";
import { isSupabaseConfigured } from "@/lib/env";
import {
  appendEnvStoreTag,
  getEnvAmazonTag,
  getEnvFlipkartTag,
} from "@/lib/store-links";
import {
  cachedPublicQuery,
  createStatelessReadClient,
  fetchAllPaginatedRows,
} from "@/lib/supabase/public-read";
import { FALLBACK_WATCHES } from "./catalogue";
import type {
  AffiliateProductWithWatch,
  WatchWithRelations,
} from "@/types/database";

const ISO_DATE = "2026-12-04T00:00:00.000Z";

function findWatch(slug: string): WatchWithRelations {
  return (
    FALLBACK_WATCHES.find((w) => w.slug === slug) ?? FALLBACK_WATCHES[0]!
  );
}

export const FALLBACK_AFFILIATE_PRODUCTS: AffiliateProductWithWatch[] = [
  {
    id: "00000000-0000-4000-8000-000000000401",
    watch_id: findWatch("seiko-5-sports-srpj45k1").id,
    retailer: "amazon_in",
    product_title: "Seiko 5 Sports SKX Skeleton Style SRPJ45K1 (Direct Listing)",
    direct_product_url: appendEnvStoreTag(
      "https://www.amazon.in/dp/B0BG5Q74GZ?psc=1",
      "amazon_in"
    ),
    affiliate_url: appendEnvStoreTag(
      "https://www.amazon.in/s?k=Seiko+5+Sports+SRPJ45K1",
      "amazon_in"
    ),
    affiliate_tag_applied: getEnvAmazonTag(),
    price_inr: 40000,
    original_price_inr: null,
    price_as_of: "2026-12-04",
    availability: "unknown",
    is_deal: true,
    is_featured: true,
    click_count: 0,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
    watch: findWatch("seiko-5-sports-srpj45k1"),
  },
  {
    id: "00000000-0000-4000-8000-000000000402",
    watch_id: findWatch("g-shock-dw-5600").id,
    retailer: "flipkart",
    product_title: "G-Shock DW-5600E-1V Classic Square (Sample)",
    direct_product_url: null,
    affiliate_url: appendEnvStoreTag(
      "https://www.flipkart.com/search?q=G-Shock+DW-5600E",
      "flipkart"
    ),
    affiliate_tag_applied: getEnvFlipkartTag() || null,
    price_inr: 5995,
    original_price_inr: 7995,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    is_deal: true,
    is_featured: true,
    click_count: 0,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
    watch: findWatch("g-shock-dw-5600"),
  },
  {
    id: "00000000-0000-4000-8000-000000000403",
    watch_id: findWatch("titan-edge-slim-dress").id,
    retailer: "flipkart",
    product_title: "Titan Edge Slim Dress Sapphire Edition (Sample)",
    direct_product_url: null,
    affiliate_url: appendEnvStoreTag(
      "https://www.flipkart.com/search?q=Titan+Edge+1696NC01",
      "flipkart"
    ),
    affiliate_tag_applied: getEnvFlipkartTag() || null,
    price_inr: 15995,
    original_price_inr: null,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    is_deal: true,
    is_featured: false,
    click_count: 0,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
    watch: findWatch("titan-edge-slim-dress"),
  },
  {
    id: "00000000-0000-4000-8000-000000000404",
    watch_id: findWatch("tissot-prx-powermatic-80").id,
    retailer: "brand_store",
    product_title: "Tissot PRX Powermatic 80 Official India Boutique (Sample)",
    direct_product_url: "https://www.tissotwatches.com/en-in/",
    affiliate_url: "https://www.tissotwatches.com/en-in/",
    affiliate_tag_applied: null,
    price_inr: 68500,
    original_price_inr: null,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    is_deal: false,
    is_featured: true,
    click_count: 0,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
    watch: findWatch("tissot-prx-powermatic-80"),
  },
  {
    id: "00000000-0000-4000-8000-000000000405",
    watch_id: findWatch("casio-duro-mdv-106").id,
    retailer: "amazon_in",
    product_title: "Casio Duro MDV-106 200m Diver (Sample)",
    direct_product_url: null,
    affiliate_url: appendEnvStoreTag(
      "https://www.amazon.in/s?k=Casio+Duro+MDV-106",
      "amazon_in"
    ),
    affiliate_tag_applied: getEnvAmazonTag(),
    price_inr: 6995,
    original_price_inr: 8495,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    is_deal: true,
    is_featured: false,
    click_count: 0,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
    watch: findWatch("casio-duro-mdv-106"),
  },
  {
    id: "00000000-0000-4000-8000-000000000406",
    watch_id: findWatch("citizen-promaster-eco-drive").id,
    retailer: "amazon_in",
    product_title: "Citizen Promaster BN0150 Eco-Drive Diver (Sample)",
    direct_product_url: null,
    affiliate_url: appendEnvStoreTag(
      "https://www.amazon.in/s?k=Citizen+Promaster+BN0150",
      "amazon_in"
    ),
    affiliate_tag_applied: getEnvAmazonTag(),
    price_inr: 24900,
    original_price_inr: 28900,
    price_as_of: "2026-12-04",
    availability: "in_stock",
    is_deal: true,
    is_featured: false,
    click_count: 0,
    is_sample: true,
    created_at: ISO_DATE,
    updated_at: ISO_DATE,
    watch: findWatch("citizen-promaster-eco-drive"),
  },
];

const fetchAffiliateProductsCached = cachedPublicQuery(
  async (): Promise<{
    products: AffiliateProductWithWatch[];
    source: "supabase" | "fallback";
  }> => {
    if (!isSupabaseConfigured()) {
      return { products: FALLBACK_AFFILIATE_PRODUCTS, source: "fallback" };
    }

    const supabase = createStatelessReadClient();
    if (!supabase) {
      return { products: FALLBACK_AFFILIATE_PRODUCTS, source: "fallback" };
    }

    let { data, error } = await fetchAllPaginatedRows<Record<string, unknown>>(
      (from, to) =>
        supabase
          .from("affiliate_products")
          .select(
            `
          *,
          watch:watches!inner(
            *,
            brand:brands(*),
            images:watch_images(*),
            sources:watch_sources(*),
            specifications:watch_specifications(*)
          )
        `
          )
          .eq("watch.status", "published")
          .order("is_featured", { ascending: false })
          .order("id", { ascending: true })
          .range(from, to)
    );

    if (error && /permission denied/i.test(error.message ?? "")) {
      const simpleRes = await fetchAllPaginatedRows<Record<string, unknown>>(
        (from, to) =>
          supabase
            .from("affiliate_products")
            .select("*, watch:watches!inner(*, brand:brands(*))")
            .eq("watch.status", "published")
            .order("is_featured", { ascending: false })
            .order("id", { ascending: true })
            .range(from, to)
      );
      data = simpleRes.data;
      error = simpleRes.error;
    }

    if (error || !data || data.length === 0) {
      return { products: FALLBACK_AFFILIATE_PRODUCTS, source: "fallback" };
    }

    const hydrated = (data as unknown as AffiliateProductWithWatch[]).map(
      (item) => {
        const sorted = (item.watch.images ?? [])
          .filter((img) =>
            isVerifiedWatchImageUrl(
              img.public_url,
              item.watch.brand?.name,
              img.is_verified
            )
          )
          .sort((a, b) => a.sort_order - b.sort_order);
        const localUrl = getVerifiedBrandModelWatchImage(
          item.watch.slug,
          item.watch.brand?.name,
          item.watch.name
        );
        return {
          ...item,
          ...(item.retailer === "amazon_in"
            ? {
                direct_product_url: item.direct_product_url
                  ? appendEnvStoreTag(item.direct_product_url, "amazon_in")
                  : null,
                affiliate_url: appendEnvStoreTag(
                  item.affiliate_url,
                  "amazon_in"
                ),
                affiliate_tag_applied: getEnvAmazonTag(),
              }
            : {}),
          watch: {
            ...item.watch,
            images:
              sorted.length > 0
                ? sorted
                : localUrl
                  ? [
                      {
                        id: `${item.watch.id}-local-img`,
                        watch_id: item.watch.id,
                        storage_path: localUrl,
                        public_url: localUrl,
                        alt_text: `${item.watch.brand?.name ?? ""} ${item.watch.name}`,
                        image_source: "Official Brand / WatchoSpec Verified",
                        license_note: "Verified horology product photograph",
                        sort_order: 0,
                        is_primary: true,
                        is_verified: true,
                        created_at: item.created_at,
                      },
                    ]
                  : [],
            sources: item.watch.sources ?? [],
            specifications: item.watch.specifications ?? [],
          },
        };
      }
    );

    return { products: hydrated, source: "supabase" };
  },
  ["published-affiliate-products"],
  { revalidate: 3600, tags: ["affiliates"] }
);

export async function getPublishedAffiliateProducts(): Promise<{
  products: AffiliateProductWithWatch[];
  source: "supabase" | "fallback";
}> {
  return fetchAffiliateProductsCached();
}

export async function getAffiliateProductsForWatch(
  watchId: string
): Promise<{
  products: AffiliateProductWithWatch[];
  source: "supabase" | "fallback";
}> {
  const { products, source } = await getPublishedAffiliateProducts();
  return {
    products: products.filter((p) => p.watch_id === watchId),
    source,
  };
}
