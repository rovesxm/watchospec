export const STORE_LINK_REL = "noopener noreferrer sponsored";
export const STORE_LINK_TARGET = "_blank";

export type OutboundStoreKind =
  | "amazon"
  | "amazon_in"
  | "flipkart"
  | "brand_store"
  | "authorized_retailer"
  | "official";

export function getEnvAmazonTag(): string {
  return process.env.NEXT_PUBLIC_AMAZON_TAG?.trim() || "watchospec-21";
}

export function getEnvFlipkartTag(): string {
  return (
    process.env.NEXT_PUBLIC_FLIPKART_TAG?.trim() ||
    process.env.NEXT_PUBLIC_FLIPKART_AFFID?.trim() ||
    process.env.NEXT_PUBLIC_FLIPKART_ID?.trim() ||
    ""
  );
}

/**
 * Extracts a 10-character Amazon ASIN from a raw ASIN string or `/dp/<ASIN>` URL.
 */
export function extractAmazonAsin(input: string | null | undefined): string {
  const raw = input?.trim() ?? "";
  if (!raw) return "";
  if (/^[A-Za-z0-9]{10}$/.test(raw)) {
    return raw.toUpperCase();
  }
  const match = raw.match(/\/(?:dp|gp\/product)\/([A-Za-z0-9]{10})(?:[/?#]|$)/i);
  return match?.[1] ? match[1].toUpperCase() : "";
}

/**
 * Builds an Amazon India URL using `URL` and `URLSearchParams` so
 * `tag=${NEXT_PUBLIC_AMAZON_TAG || "watchospec-21"}` is always set cleanly:
 * - Uses direct `amazonUrl` or `https://www.amazon.in/dp/<ASIN>` when present (`?tag=...`).
 * - Falls back to `https://www.amazon.in/s?k=...&tag=...` otherwise.
 */
export function buildAmazonIndiaUrl(params: {
  amazonUrl?: string | null;
  amazonAsin?: string | null;
  query: string;
  tagOverride?: string | null;
}): { href: string; isDirect: boolean } {
  const tag = params.tagOverride?.trim() || getEnvAmazonTag();
  const cleanUrl = params.amazonUrl?.trim() ?? "";
  const asin = extractAmazonAsin(params.amazonAsin);
  const directCandidate =
    cleanUrl || (asin ? `https://www.amazon.in/dp/${asin}` : "");

  if (directCandidate) {
    try {
      const parsed = new URL(directCandidate);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        parsed.searchParams.set("tag", tag);
        return { href: parsed.toString(), isDirect: true };
      }
    } catch {
      // Fall through to search URL below
    }
  }

  const searchUrl = new URL("https://www.amazon.in/s");
  searchUrl.searchParams.set("k", params.query.trim() || "watch");
  searchUrl.searchParams.set("tag", tag);
  return { href: searchUrl.toString(), isDirect: false };
}

/**
 * Appends `tag=` (`NEXT_PUBLIC_AMAZON_TAG || "watchospec-21"`) for Amazon links
 * and `affid=` (`NEXT_PUBLIC_FLIPKART_TAG`) for Flipkart links using `URL` /
 * `URLSearchParams` so tracking parameters are never dropped.
 */
export function appendEnvStoreTag(
  rawUrl: string,
  store: OutboundStoreKind
): string {
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return trimmed;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return trimmed;
  }

  const isAmazonHost = parsed.hostname.toLowerCase().includes("amazon.");
  if (store === "amazon" || store === "amazon_in" || isAmazonHost) {
    parsed.searchParams.set("tag", getEnvAmazonTag());
    return parsed.toString();
  }

  if (store === "flipkart") {
    const affid = getEnvFlipkartTag();
    if (affid) {
      parsed.searchParams.set("affid", affid);
    }
    return parsed.toString();
  }

  return parsed.toString();
}
