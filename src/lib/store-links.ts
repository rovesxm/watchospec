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
  return process.env.NEXT_PUBLIC_AMAZON_TAG?.trim() ?? "";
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
 * Appends `tag=` (Amazon) or `affid=` (Flipkart) query parameters to outgoing
 * store links strictly when `NEXT_PUBLIC_AMAZON_TAG` or `NEXT_PUBLIC_FLIPKART_TAG`
 * environment variables are configured.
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

  if (store === "amazon" || store === "amazon_in") {
    const tag = getEnvAmazonTag();
    if (tag) {
      parsed.searchParams.set("tag", tag);
    }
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
