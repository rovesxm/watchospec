import type {
  AffiliateProductWithWatch,
  AffiliateRetailer,
  MovementType,
  WatchAvailability,
  WatchWithRelations,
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

export function getConfiguredAmazonTag(overrideTag?: string | null): string {
  return (
    overrideTag?.trim() ||
    process.env.NEXT_PUBLIC_AMAZON_TAG?.trim() ||
    "watchospec-21"
  );
}

export function getConfiguredFlipkartAffid(overrideId?: string | null): string {
  return (
    overrideId?.trim() ||
    process.env.NEXT_PUBLIC_FLIPKART_ID?.trim() ||
    process.env.NEXT_PUBLIC_FLIPKART_AFFID?.trim() ||
    "watchospec"
  );
}

export interface StoreLinkEntry {
  label: string;
  fullLabel: string;
  href: string;
  isDirect: boolean;
}

export interface StoreLinks {
  amazon: StoreLinkEntry;
  flipkart: StoreLinkEntry;
  official?: StoreLinkEntry;
}

/**
 * Generates Amazon India (?tag=) and Flipkart (?affid=) purchase links for ANY watch model.
 * Prioritizes: custom direct watch URL -> Amazon ASIN (/dp/<asin>) -> persisted direct offer -> exact-model retailer search URL.
 */
export function buildStoreLinks(
  watch: Pick<
    WatchWithRelations,
    "name" | "reference_number" | "model_number" | "brand"
  > & {
    official_url?: string | null;
    amazon_asin?: string | null;
    amazon_url?: string | null;
    flipkart_url?: string | null;
  },
  options?: {
    amazonTag?: string | null;
    flipkartId?: string | null;
    persistedOffers?: AffiliateProductWithWatch[];
  }
): StoreLinks {
  const amazonTag = getConfiguredAmazonTag(options?.amazonTag);
  const flipkartId = getConfiguredFlipkartAffid(options?.flipkartId);
  const query = buildWatchSearchTerms(watch);
  const encoded = encodeURIComponent(query);

  const persistedAmazon = options?.persistedOffers?.find(
    (o) => o.retailer === "amazon_in"
  );
  const cleanAsin = watch.amazon_asin?.trim() || "";
  const asinUrl = /^[A-Za-z0-9]{10}$/.test(cleanAsin)
    ? `https://www.amazon.in/dp/${encodeURIComponent(cleanAsin.toUpperCase())}`
    : "";
  const customAmazon =
    watch.amazon_url?.trim() ||
    asinUrl ||
    persistedAmazon?.direct_product_url?.trim() ||
    persistedAmazon?.affiliate_url?.trim() ||
    "";

  let amazonHref = `https://www.amazon.in/s?k=${encoded}&tag=${encodeURIComponent(amazonTag)}`;
  let amazonDirect = false;
  if (customAmazon) {
    try {
      amazonHref = applyAffiliateTag(customAmazon, "amazon_in", amazonTag);
      amazonDirect = Boolean(
        watch.amazon_url?.trim() ||
          asinUrl ||
          persistedAmazon?.direct_product_url?.trim()
      );
    } catch {
      amazonDirect = false;
    }
  }

  const persistedFlipkart = options?.persistedOffers?.find(
    (o) => o.retailer === "flipkart"
  );
  const customFlipkart =
    watch.flipkart_url?.trim() ||
    persistedFlipkart?.direct_product_url?.trim() ||
    persistedFlipkart?.affiliate_url?.trim() ||
    "";

  let flipkartHref = `https://www.flipkart.com/search?q=${encoded}&affid=${encodeURIComponent(flipkartId)}`;
  let flipkartDirect = false;
  if (customFlipkart) {
    try {
      flipkartHref = applyAffiliateTag(customFlipkart, "flipkart", flipkartId);
      flipkartDirect = Boolean(
        watch.flipkart_url?.trim() || persistedFlipkart?.direct_product_url?.trim()
      );
    } catch {
      flipkartDirect = false;
    }
  }

  const officialRaw =
    watch.official_url?.trim() ||
    ("official_url" in watch.brand
      ? (watch.brand as { official_url?: string | null }).official_url?.trim()
      : "") ||
    "";

  return {
    amazon: {
      label: "Amazon",
      fullLabel: "Buy on Amazon",
      href: amazonHref,
      isDirect: amazonDirect,
    },
    flipkart: {
      label: "Flipkart",
      fullLabel: "Buy on Flipkart",
      href: flipkartHref,
      isDirect: flipkartDirect,
    },
    ...(officialRaw
      ? {
          official: {
            label: `${watch.brand.name} Official`,
            fullLabel: `Official ${watch.brand.name} Store`,
            href: officialRaw,
            isDirect: Boolean(watch.official_url?.trim()),
          },
        }
      : {}),
  };
}

export interface ResolvedWatchBuyOffer {
  id: string;
  retailer: AffiliateRetailer;
  retailerLabel: string;
  href: string;
  isDirect: boolean;
  isDynamicFallback: boolean;
  priceInr: number | null;
  originalPriceInr: number | null;
  priceAsOf: string | null;
  availability: WatchAvailability;
  isSample: boolean;
}

function buildWatchSearchTerms(watch: {
  name: string;
  reference_number?: string | null;
  model_number?: string | null;
  brand: { name: string };
}): string {
  const parts = [watch.brand.name.trim(), watch.name.trim()];
  const ref = (watch.reference_number ?? watch.model_number ?? "").trim();
  const hay = parts.join(" ").toLowerCase();
  if (
    ref &&
    ref.toLowerCase() !== "not available" &&
    !hay.includes(ref.toLowerCase())
  ) {
    parts.push(ref);
  }
  return parts.join(" ");
}

const INDIAN_MICROBRAND_SLUGS = new Set([
  "hmt",
  "dwc",
  "argos",
  "bangalore-watch-company",
]);

const SWISS_LUXURY_SLUGS = new Set([
  "tissot",
  "seiko",
  "citizen",
  "orient",
  "alba",
]);

/**
 * Generates verified Indian retailer & official boutique buy links for any wristwatch
 * using configured Amazon India (?tag=) and Flipkart (?affid=) affiliate parameters.
 */
export function buildIndianAffiliateOffersForWatch(
  watch: Pick<
    WatchWithRelations,
    | "id"
    | "slug"
    | "name"
    | "reference_number"
    | "model_number"
    | "price_inr"
    | "original_price_inr"
    | "price_as_of"
    | "availability"
    | "official_url"
    | "brand"
  > & {
    amazon_asin?: string | null;
    amazon_url?: string | null;
    flipkart_url?: string | null;
  },
  options?: { amazonTag?: string | null; flipkartId?: string | null }
): ResolvedWatchBuyOffer[] {
  const query = buildWatchSearchTerms(watch);
  const encoded = encodeURIComponent(query);
  const amazonTag = getConfiguredAmazonTag(options?.amazonTag);
  const storeLinks = buildStoreLinks(watch, options);
  const brandSlug = watch.brand.slug.toLowerCase();

  const amazonOffer: ResolvedWatchBuyOffer = {
    id: `ind-amazon-${watch.slug}`,
    retailer: "amazon_in",
    retailerLabel: "Amazon",
    href: storeLinks.amazon.href,
    isDirect: storeLinks.amazon.isDirect,
    isDynamicFallback: !storeLinks.amazon.isDirect,
    priceInr: watch.price_inr,
    originalPriceInr: watch.original_price_inr,
    priceAsOf: watch.price_as_of,
    availability: watch.availability,
    isSample: false,
  };

  const flipkartOffer: ResolvedWatchBuyOffer = {
    id: `ind-flipkart-${watch.slug}`,
    retailer: "flipkart",
    retailerLabel: "Flipkart",
    href: storeLinks.flipkart.href,
    isDirect: storeLinks.flipkart.isDirect,
    isDynamicFallback: !storeLinks.flipkart.isDirect,
    priceInr: watch.price_inr,
    originalPriceInr: watch.original_price_inr,
    priceAsOf: watch.price_as_of,
    availability: watch.availability,
    isSample: false,
  };

  const officialHref =
    watch.official_url?.trim() ||
    watch.brand.official_url?.trim() ||
    `https://www.amazon.in/s?k=${encoded}&tag=${encodeURIComponent(amazonTag)}`;

  const officialOffer: ResolvedWatchBuyOffer = {
    id: `ind-official-${watch.slug}`,
    retailer: "brand_store",
    retailerLabel: `${watch.brand.name} Official Store`,
    href: officialHref,
    isDirect: Boolean(watch.official_url),
    isDynamicFallback: true,
    priceInr: watch.price_inr,
    originalPriceInr: watch.original_price_inr,
    priceAsOf: watch.price_as_of,
    availability: watch.availability,
    isSample: false,
  };

  const authRetailerOffer: ResolvedWatchBuyOffer = {
    id: `ind-auth-${watch.slug}`,
    retailer: "authorized_retailer",
    retailerLabel: SWISS_LUXURY_SLUGS.has(brandSlug)
      ? "Ethos Watches India"
      : "Helios Watch Store",
    href: SWISS_LUXURY_SLUGS.has(brandSlug)
      ? `https://www.ethoswatches.com/catalogsearch/result/?q=${encoded}`
      : `https://www.helioswatchstore.com/catalogsearch/result/?q=${encoded}`,
    isDirect: false,
    isDynamicFallback: true,
    priceInr: watch.price_inr,
    originalPriceInr: watch.original_price_inr,
    priceAsOf: watch.price_as_of,
    availability: watch.availability,
    isSample: false,
  };

  if (INDIAN_MICROBRAND_SLUGS.has(brandSlug)) {
    return [officialOffer, amazonOffer, flipkartOffer];
  }

  return [amazonOffer, flipkartOffer, authRetailerOffer, officialOffer];
}

export function mergeWatchBuyOffers(
  watch: WatchWithRelations,
  persistedOffers: AffiliateProductWithWatch[],
  options?: { amazonTag?: string | null; flipkartId?: string | null }
): ResolvedWatchBuyOffer[] {
  const storeLinks = buildStoreLinks(watch, {
    ...options,
    persistedOffers,
  });

  const mappedPersisted: ResolvedWatchBuyOffer[] = persistedOffers.map((o) => {
    let resolvedHref = o.direct_product_url || o.affiliate_url;
    if (o.retailer === "amazon_in") resolvedHref = storeLinks.amazon.href;
    if (o.retailer === "flipkart") resolvedHref = storeLinks.flipkart.href;
    return {
      id: o.id,
      retailer: o.retailer,
      retailerLabel:
        o.retailer === "amazon_in"
          ? "Amazon"
          : o.retailer === "flipkart"
          ? "Flipkart"
          : formatRetailerLabel(o.retailer),
      href: resolvedHref,
      isDirect: Boolean(o.direct_product_url),
      isDynamicFallback: false,
      priceInr: o.price_inr,
      originalPriceInr: o.original_price_inr,
      priceAsOf: o.price_as_of,
      availability: o.availability,
      isSample: o.is_sample,
    };
  });

  const seenRetailers = new Set(mappedPersisted.map((o) => o.retailer));
  const generated = buildIndianAffiliateOffersForWatch(watch, options).filter(
    (g) => !seenRetailers.has(g.retailer)
  );

  return [...mappedPersisted, ...generated];
}

export function getPrimaryBuyLinkForWatch(
  watch: Pick<
    WatchWithRelations,
    | "id"
    | "slug"
    | "name"
    | "reference_number"
    | "model_number"
    | "price_inr"
    | "original_price_inr"
    | "price_as_of"
    | "availability"
    | "official_url"
    | "brand"
  >
): { label: string; shortLabel: string; href: string } {
  const offers = buildIndianAffiliateOffersForWatch(watch);
  const first = offers[0]!;
  const shortLabel =
    first.retailer === "amazon_in"
      ? "Amazon"
      : first.retailer === "flipkart"
      ? "Flipkart"
      : "Official";
  return {
    label: `Buy on ${first.retailerLabel}`,
    shortLabel,
    href: first.href,
  };
}
