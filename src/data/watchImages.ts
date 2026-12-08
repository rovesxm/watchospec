/**
 * Verified local wristwatch studio product photographs in `public/watches/`.
 * Every entry maps a watch slug (or alias slug) ONLY to a visually confirmed
 * clean front-facing product photograph. Unverified models intentionally
 * have no entry here so the UI renders the official typographic studio frame
 * rather than mismatched or auto-scraped photography.
 */

export const LOCAL_WATCH_IMAGES = {
  // HMT (confirmed white-studio front cutouts)
  "hmt-kohinoor-mechanical": "/watches/hmt-kohinoor-mechanical.jpg",
  "hmt-kohinoor": "/watches/hmt-kohinoor-mechanical.jpg",
  "hmt-pilot-mechanical": "/watches/hmt-pilot-mechanical.jpg",
  "hmt-pilot": "/watches/hmt-pilot-mechanical.jpg",
  "hmt-tareeq-quartz": "/watches/hmt-tareeq-quartz.jpg",
  "hmt-tareeq": "/watches/hmt-tareeq-quartz.jpg",
  "hmt-sona": "/watches/hmt-sona.jpg",

  // Indian Microbrands (confirmed front product shots)
  "dwc-vayu": "/watches/dwc-vayu.webp",
  "dwc-havelock": "/watches/dwc-havelock.webp",
  "bangalore-watch-company-mach-1":
    "/watches/bangalore-watch-company-mach-1.webp",

  // Titan
  "titan-edge-slim-dress": "/watches/titan-edge-slim-dress.webp",
  "titan-edge": "/watches/titan-edge-slim-dress.webp",
  "titan-octane-chronograph": "/watches/titan-octane-chronograph.jpg",
  "titan-mechanical-skeleton": "/watches/titan-mechanical-skeleton.webp",

  // Casio & G-Shock
  "casio-f-91w": "/watches/casio-f-91w.jpg",
  "casio-a158wa-vintage": "/watches/casio-a158wa-vintage.webp",
  "casio-a158wa": "/watches/casio-a158wa-vintage.webp",
  "casio-duro-mdv-106": "/watches/casio-duro-mdv-106.webp",
  "casio-duro-pepsi-200m-mdv-107-1a3v":
    "/watches/casio-duro-pepsi-200m-mdv-107-1a3v.webp",
  "casio-tiffany-enticer-analog-mtp-1302pd-2a2v":
    "/watches/casio-tiffany-enticer-analog-mtp-1302pd-2a2v.webp",
  "casio-royale-world-time": "/watches/casio-royale-world-time.webp",
  "g-shock-ga-2100-casioak": "/watches/g-shock-ga-2100-casioak.webp",
  "g-shock-ga-2100": "/watches/g-shock-ga-2100-casioak.webp",
  "g-shock-dw-5600": "/watches/g-shock-dw-5600.webp",

  // Timex
  "timex-marlin-automatic": "/watches/timex-marlin-automatic.webp",
  "timex-marlin-mechanical": "/watches/timex-marlin-mechanical.webp",
  "timex-marlin-mechanical-34": "/watches/timex-marlin-mechanical.webp",
  "timex-q-reissue": "/watches/timex-q-reissue.webp",
  "q-timex-1979-reissue": "/watches/timex-q-reissue.webp",
  "timex-expedition-scout": "/watches/timex-expedition-scout.webp",

  // Seiko
  "seiko-5-sports-srpd": "/watches/seiko-5-sports-srpd.webp",
  "seiko-5-srpd55": "/watches/seiko-5-sports-srpd.webp",
  "seiko-5-gmt-ssk003": "/watches/seiko-5-gmt-ssk003.webp",
  "seiko-presage-cocktail-srpb41":
    "/watches/seiko-presage-cocktail-srpb41.webp",
  "seiko-presage-cocktail-time-srpb41":
    "/watches/seiko-presage-cocktail-srpb41.webp",
  "seiko-prospex-turtle-srpe93": "/watches/seiko-prospex-turtle-srpe93.webp",
  "seiko-5-sports-srpj45k1": "/watches/seiko-5-sports-srpj45k1.webp",

  // Citizen
  "citizen-tsuyosa-nj0150": "/watches/citizen-tsuyosa-nj0150.webp",
  "citizen-tsuyosa": "/watches/citizen-tsuyosa-nj0150.webp",
  "citizen-promaster-eco-drive": "/watches/citizen-promaster-eco-drive.webp",
  "citizen-promaster-ny0040": "/watches/citizen-promaster-ny0040.jpg",

  // Orient, Tissot, Alba & German Bauhaus Icons
  "orient-bambino-v2": "/watches/orient-bambino-v2.webp",
  "orient-bambino": "/watches/orient-bambino-v2.webp",
  "tissot-prx-powermatic-80": "/watches/tissot-prx-powermatic-80.webp",
  "tissot-prx": "/watches/tissot-prx-powermatic-80.webp",
  "tissot-gentleman-powermatic-80":
    "/watches/tissot-gentleman-powermatic-80.webp",
  "alba-mechanical-al4321x1": "/watches/alba-mechanical-al4321x1.webp",
  "junghans-max-bill-automatic": "/watches/junghans-max-bill.jpg",
  "nomos-glashutte-tangente-38": "/watches/nomos-tangente.jpg",
} as const satisfies Record<string, string>;

export const VERIFIED_LOCAL_WATCH_URLS = new Set<string>(
  Object.values(LOCAL_WATCH_IMAGES).map((u) => u.toLowerCase())
);

export const FULL_BLEED_WATCH_IMAGES = new Set<string>();

export function isFullBleedWatchPhoto(url?: string | null): boolean {
  return url ? false : false;
}

export function getLocalWatchImageBySlug(
  slug: string | null | undefined
): string | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return (LOCAL_WATCH_IMAGES as Record<string, string>)[normalized] ?? null;
}

const LOCAL_PHOTO_BRAND_OWNERS: Array<{ prefix: string; owners: string[] }> = [
  { prefix: "/watches/hmt-", owners: ["hmt"] },
  { prefix: "/watches/dwc-", owners: ["dwc", "delhi watch"] },
  { prefix: "/watches/argos-", owners: ["argos"] },
  { prefix: "/watches/bangalore-watch-company-", owners: ["bangalore"] },
  { prefix: "/watches/titan-", owners: ["titan"] },
  { prefix: "/watches/casio-", owners: ["casio", "g-shock", "gshock"] },
  { prefix: "/watches/g-shock-", owners: ["g-shock", "gshock", "casio"] },
  { prefix: "/watches/timex-", owners: ["timex"] },
  { prefix: "/watches/seiko-", owners: ["seiko"] },
  { prefix: "/watches/citizen-", owners: ["citizen"] },
  { prefix: "/watches/orient-", owners: ["orient"] },
  { prefix: "/watches/tissot-", owners: ["tissot"] },
  { prefix: "/watches/alba-", owners: ["alba"] },
  { prefix: "/watches/rolex-", owners: ["rolex"] },
  { prefix: "/watches/omega-", owners: ["omega"] },
  { prefix: "/watches/audemars-piguet-", owners: ["audemars piguet"] },
  { prefix: "/watches/patek-philippe-", owners: ["patek philippe"] },
  { prefix: "/watches/cartier-", owners: ["cartier"] },
  { prefix: "/watches/breitling-", owners: ["breitling"] },
  { prefix: "/watches/tag-heuer-", owners: ["tag heuer"] },
  { prefix: "/watches/iwc-", owners: ["iwc"] },
  { prefix: "/watches/jlc-", owners: ["jaeger-lecoultre", "jaeger lecoultre"] },
  { prefix: "/watches/hamilton-", owners: ["hamilton"] },
  { prefix: "/watches/longines-", owners: ["longines"] },
  { prefix: "/watches/panerai-", owners: ["panerai"] },
  { prefix: "/watches/zenith-", owners: ["zenith"] },
  { prefix: "/watches/blancpain-", owners: ["blancpain"] },
  { prefix: "/watches/junghans-", owners: ["junghans"] },
  { prefix: "/watches/nomos-", owners: ["nomos"] },
  { prefix: "/watches/oris-", owners: ["oris"] },
  { prefix: "/watches/zodiac-", owners: ["zodiac"] },
];

/**
 * Prevents cross-brand photo mismatches (e.g., showing a Casio photo on a Rolex
 * or a Tissot photo on an Omega).
 */
export function isMismatchedLocalBrandPhoto(
  url: string | null | undefined,
  brand: string | null | undefined
): boolean {
  if (!url) return false;
  const cleanUrl = url.trim().toLowerCase();
  if (!cleanUrl.startsWith("/watches/")) return false;
  const cleanBrand = (brand ?? "").trim().toLowerCase();
  if (!cleanBrand) return true;

  for (const rule of LOCAL_PHOTO_BRAND_OWNERS) {
    if (cleanUrl.startsWith(rule.prefix)) {
      const matches = rule.owners.some((owner) => cleanBrand.includes(owner));
      if (cleanBrand.includes("grand seiko") && rule.prefix === "/watches/seiko-") {
        return true;
      }
      return !matches;
    }
  }
  return false;
}

/**
 * Verifies whether an image URL is approved to render as a real wristwatch photo:
 * - Rejects unverified (`is_verified === false`), category `/watches/studio/` fallbacks,
 *   and unverified/mismatched local paths.
 * - Accepts confirmed front-facing local assets matching the watch brand, Supabase Storage
 *   uploads in `/storage/v1/object/public/watch-images/`, and rows explicitly marked
 *   `is_verified: true` by the Owner Photo Manager.
 */
export function isVerifiedWatchImageUrl(
  url: string | null | undefined,
  brand?: string | null,
  isVerifiedFlag?: boolean | null
): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();

  if (isVerifiedFlag === false) return false;
  if (lower.startsWith("/watches/studio/")) return false;
  if (lower.startsWith("/watches/")) {
    return (
      VERIFIED_LOCAL_WATCH_URLS.has(lower) &&
      !isMismatchedLocalBrandPhoto(trimmed, brand)
    );
  }
  if (lower.includes("/storage/v1/object/public/watch-images/")) {
    return true;
  }
  if (isVerifiedFlag === true) {
    return lower.startsWith("https://") || lower.startsWith("/");
  }
  return false;
}

/**
 * Returns a local photograph ONLY when it matches that exact brand and verified model line.
 * Never returns another brand's photograph or an unrelated category fallback.
 */
export function getVerifiedBrandModelWatchImage(
  slug?: string | null,
  brand?: string | null,
  model?: string | null
): string | null {
  const exactBySlug = getLocalWatchImageBySlug(slug);
  if (exactBySlug && !isMismatchedLocalBrandPhoto(exactBySlug, brand)) {
    return exactBySlug;
  }

  const hay = `${brand ?? ""} ${model ?? ""}`.toLowerCase();
  const b = (brand ?? "").toLowerCase();

  if (b.includes("tissot")) {
    if (hay.includes("prx")) return LOCAL_WATCH_IMAGES["tissot-prx-powermatic-80"];
    if (hay.includes("gentleman")) return LOCAL_WATCH_IMAGES["tissot-gentleman-powermatic-80"];
    return null;
  }

  if (b.includes("seiko") && !b.includes("grand seiko")) {
    if (hay.includes("ssk003") || (hay.includes("5 sports") && hay.includes("gmt")))
      return LOCAL_WATCH_IMAGES["seiko-5-gmt-ssk003"];
    if (hay.includes("srpb41") || hay.includes("cocktail"))
      return LOCAL_WATCH_IMAGES["seiko-presage-cocktail-srpb41"];
    if (hay.includes("srpe93") || hay.includes("turtle"))
      return LOCAL_WATCH_IMAGES["seiko-prospex-turtle-srpe93"];
    if (hay.includes("srpj45")) return LOCAL_WATCH_IMAGES["seiko-5-sports-srpj45k1"];
    if (hay.includes("srpd55") || hay.includes("srpd"))
      return LOCAL_WATCH_IMAGES["seiko-5-sports-srpd"];
    return null;
  }

  if (b.includes("citizen")) {
    if (hay.includes("tsuyosa") || hay.includes("nj0150"))
      return LOCAL_WATCH_IMAGES["citizen-tsuyosa-nj0150"];
    if (hay.includes("ny0040")) return LOCAL_WATCH_IMAGES["citizen-promaster-ny0040"];
    if (hay.includes("bn0150")) return LOCAL_WATCH_IMAGES["citizen-promaster-eco-drive"];
    return null;
  }

  if (b.includes("g-shock") || b.includes("gshock")) {
    if (hay.includes("dw-5600")) return LOCAL_WATCH_IMAGES["g-shock-dw-5600"];
    if (hay.includes("ga-2100") || hay.includes("casioak"))
      return LOCAL_WATCH_IMAGES["g-shock-ga-2100-casioak"];
    return null;
  }

  if (b.includes("casio")) {
    if (hay.includes("f-91w") || hay.includes("f91w")) return LOCAL_WATCH_IMAGES["casio-f-91w"];
    if (hay.includes("a158")) return LOCAL_WATCH_IMAGES["casio-a158wa-vintage"];
    if (hay.includes("royale") || hay.includes("ae-1200"))
      return LOCAL_WATCH_IMAGES["casio-royale-world-time"];
    if (hay.includes("mdv-107") || hay.includes("mdv107"))
      return LOCAL_WATCH_IMAGES["casio-duro-pepsi-200m-mdv-107-1a3v"];
    if (hay.includes("mdv-106") || hay.includes("mdv106"))
      return LOCAL_WATCH_IMAGES["casio-duro-mdv-106"];
    if (hay.includes("mtp-1302"))
      return LOCAL_WATCH_IMAGES["casio-tiffany-enticer-analog-mtp-1302pd-2a2v"];
    return null;
  }

  if (b.includes("hmt")) {
    if (hay.includes("kohinoor")) return LOCAL_WATCH_IMAGES["hmt-kohinoor-mechanical"];
    if (hay.includes("pilot")) return LOCAL_WATCH_IMAGES["hmt-pilot-mechanical"];
    if (hay.includes("tareeq")) return LOCAL_WATCH_IMAGES["hmt-tareeq-quartz"];
    if (hay.includes("sona")) return LOCAL_WATCH_IMAGES["hmt-sona"];
    return null;
  }

  if (b.includes("dwc") || b.includes("delhi watch")) {
    if (hay.includes("vayu")) return LOCAL_WATCH_IMAGES["dwc-vayu"];
    if (hay.includes("havelock")) return LOCAL_WATCH_IMAGES["dwc-havelock"];
    return null;
  }

  if (b.includes("bangalore") && hay.includes("mach 1")) {
    return LOCAL_WATCH_IMAGES["bangalore-watch-company-mach-1"];
  }
  if (b.includes("titan")) {
    if (hay.includes("edge")) return LOCAL_WATCH_IMAGES["titan-edge-slim-dress"];
    if (hay.includes("octane")) return LOCAL_WATCH_IMAGES["titan-octane-chronograph"];
    if (hay.includes("skeleton")) return LOCAL_WATCH_IMAGES["titan-mechanical-skeleton"];
    return null;
  }
  if (b.includes("timex")) {
    if (hay.includes("marlin") && hay.includes("34"))
      return LOCAL_WATCH_IMAGES["timex-marlin-mechanical"];
    if (hay.includes("marlin")) return LOCAL_WATCH_IMAGES["timex-marlin-automatic"];
    if (hay.includes("q timex") || hay.includes("reissue"))
      return LOCAL_WATCH_IMAGES["timex-q-reissue"];
    if (hay.includes("expedition scout"))
      return LOCAL_WATCH_IMAGES["timex-expedition-scout"];
    return null;
  }
  if (b.includes("orient") && hay.includes("bambino")) {
    return LOCAL_WATCH_IMAGES["orient-bambino-v2"];
  }
  if (b.includes("alba") && hay.includes("al4321")) {
    return LOCAL_WATCH_IMAGES["alba-mechanical-al4321x1"];
  }
  if (b.includes("junghans") && hay.includes("max bill")) {
    return LOCAL_WATCH_IMAGES["junghans-max-bill-automatic"];
  }
  if (b.includes("nomos") && hay.includes("tangente")) {
    return LOCAL_WATCH_IMAGES["nomos-glashutte-tangente-38"];
  }

  return null;
}

/**
 * Random/generic category fallback photos are disabled so unverified watches
 * render the clean typographic studio placeholder card instead.
 */
export function getCategoryStudioFallbackImage(
  category?: string | null,
  movementType?: string | null
): string | null {
  return category || movementType ? null : null;
}

/**
 * Strict brand+model verified resolver. Never substitutes an unrelated watch photo.
 */
export function getBrandFallbackWatchImage(
  brand?: string | null,
  model?: string | null,
  category?: string | null
): string | null {
  if (category === "__never__") return null;
  return getVerifiedBrandModelWatchImage(null, brand, model);
}
