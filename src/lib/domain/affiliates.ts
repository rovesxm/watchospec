import type {
  AffiliateProductWithWatch,
  AffiliateRetailer,
  MovementType,
} from "@/types/database";

export function formatRetailerLabel(retailer: AffiliateRetailer): string {
  switch (retailer) {
    case "amazon_in":
      return "Amazon India";
    case "flipkart":
      return "Flipkart";
    case "brand_store":
      return "Official Brand Store";
    case "authorized_retailer":
      return "Authorized Retailer";
  }
}

/**
 * Applies or replaces an Amazon India (?tag=) or Flipkart (?affid=) affiliate tag
 * on an owner-entered HTTPS/HTTP retailer URL without altering other query parameters.
 */
export function applyAffiliateTag(
  rawUrl: string,
  retailer: AffiliateRetailer,
  tag?: string | null
): string {
  const trimmedUrl = rawUrl.trim();
  const parsed = new URL(trimmedUrl);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Affiliate URL must use http or https.");
  }

  const cleanTag = tag?.trim() ?? "";
  if (!cleanTag) {
    return parsed.toString();
  }

  if (retailer === "amazon_in") {
    parsed.searchParams.set("tag", cleanTag);
  } else if (retailer === "flipkart") {
    parsed.searchParams.set("affid", cleanTag);
  }

  return parsed.toString();
}

/**
 * Resolves the outbound affiliate URL:
 * Always prefers an exact direct single-product URL (e.g. Amazon /dp/ or Flipkart /p/)
 * when set, and falls back to the search/retailer URL only when no direct product URL exists.
 */
export function resolveOutboundAffiliateUrl(params: {
  direct_product_url?: string | null;
  affiliate_url: string;
  retailer: AffiliateRetailer;
  affiliate_tag_applied?: string | null;
}): { url: string; isDirect: boolean } {
  const direct = params.direct_product_url?.trim();
  if (direct) {
    return {
      url: applyAffiliateTag(
        direct,
        params.retailer,
        params.affiliate_tag_applied
      ),
      isDirect: true,
    };
  }

  return {
    url: applyAffiliateTag(
      params.affiliate_url,
      params.retailer,
      params.affiliate_tag_applied
    ),
    isDirect: false,
  };
}

/**
 * Rule B6: Discount % is shown ONLY when the owner supplies BOTH price and original price
 * and original price is strictly greater than current price.
 */
export function computeDiscountPercent(
  priceInr: number | null | undefined,
  originalPriceInr: number | null | undefined
): number | null {
  if (
    priceInr === null ||
    priceInr === undefined ||
    originalPriceInr === null ||
    originalPriceInr === undefined
  ) {
    return null;
  }
  if (
    !Number.isFinite(priceInr) ||
    !Number.isFinite(originalPriceInr) ||
    originalPriceInr <= 0 ||
    priceInr < 0 ||
    originalPriceInr <= priceInr
  ) {
    return null;
  }

  return Math.round(((originalPriceInr - priceInr) / originalPriceInr) * 100);
}

export interface DealsFilterParams {
  q?: string;
  brand?: string;
  retailer?: AffiliateRetailer | "all";
  movement?: MovementType | "all";
  maxBudget?: number | null;
  onlyDeals?: boolean;
  featuredOnly?: boolean;
}

export function filterAffiliateDeals(
  items: AffiliateProductWithWatch[],
  filters: DealsFilterParams
): AffiliateProductWithWatch[] {
  const q = filters.q?.trim().toLowerCase() ?? "";

  const filtered = items.filter((item) => {
    if (filters.onlyDeals && !item.is_deal) return false;
    if (filters.featuredOnly && !item.is_featured) return false;

    if (
      filters.retailer &&
      filters.retailer !== "all" &&
      item.retailer !== filters.retailer
    ) {
      return false;
    }

    if (
      filters.brand &&
      filters.brand !== "all" &&
      item.watch.brand.slug !== filters.brand
    ) {
      return false;
    }

    if (
      filters.movement &&
      filters.movement !== "all" &&
      item.watch.movement_type !== filters.movement
    ) {
      return false;
    }

    if (
      filters.maxBudget !== null &&
      filters.maxBudget !== undefined &&
      (item.price_inr === null || item.price_inr > filters.maxBudget)
    ) {
      return false;
    }

    if (q) {
      const hay = [
        item.watch.name,
        item.watch.brand.name,
        item.product_title ?? "",
        item.watch.reference_number ?? "",
        formatRetailerLabel(item.retailer),
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    const discA = computeDiscountPercent(a.price_inr, a.original_price_inr) ?? 0;
    const discB = computeDiscountPercent(b.price_inr, b.original_price_inr) ?? 0;
    if (discA !== discB) return discB - discA;
    if (a.price_inr === null && b.price_inr === null) return 0;
    if (a.price_inr === null) return 1;
    if (b.price_inr === null) return -1;
    return a.price_inr - b.price_inr;
  });
}

export function hasDuplicateAffiliateProduct(
  existing: Array<{ id: string; watch_id: string; retailer: AffiliateRetailer }>,
  watchId: string,
  retailer: AffiliateRetailer,
  excludeId?: string
): boolean {
  return existing.some(
    (item) =>
      item.watch_id === watchId &&
      item.retailer === retailer &&
      item.id !== excludeId
  );
}
