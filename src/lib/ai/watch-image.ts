import { getVerifiedBrandModelWatchImage } from "@/data/watchImages";

const BLOCKED_IMAGE_HOSTS = [
  "shutterstock.com",
  "gettyimages.",
  "alamy.com",
  "istockphoto.com",
  "123rf.com",
  "depositphotos.com",
  "dreamstime.com",
  "vecteezy.com",
  "pinterest.",
  "ebayimg.",
];

const REJECTED_TITLE_WORDS = [
  "counterfeit",
  "fake",
  "replica",
  "copy",
  "logo",
  "diagram",
  "patent",
  "packaging",
  "back",
  "box only",
];

export function isSafeWatchImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/images/") || trimmed.startsWith("/watches/")) return true;
  if (!trimmed.startsWith("https://")) return false;

  const lower = trimmed.toLowerCase();
  if (BLOCKED_IMAGE_HOSTS.some((host) => lower.includes(host))) {
    return false;
  }
  return true;
}

async function verifyReachableImage(url: string): Promise<boolean> {
  if (!isSafeWatchImageUrl(url)) return false;
  if (url.startsWith("/images/") || url.startsWith("/watches/")) return true;

  try {
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      headers: { "User-Agent": "WatchoSpec/1.0 (+https://watchospec.in)" },
      signal: AbortSignal.timeout(2500),
    });
    const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
    if (res.ok && contentType.startsWith("image/")) {
      return true;
    }

    // Some image CDNs disallow HEAD (405) — fallback to lightweight Range GET
    if (res.status === 405 || res.status === 403) {
      const getRes = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": "WatchoSpec/1.0 (+https://watchospec.in)",
          Range: "bytes=0-64",
        },
        signal: AbortSignal.timeout(2500),
      });
      const getCt = (getRes.headers.get("content-type") ?? "").toLowerCase();
      return getRes.ok && getCt.startsWith("image/");
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Resolves a verified, hotlink-safe HTTPS image URL for a watch from an optional
 * candidate URL or Wikimedia Commons API. Returns null if none resolves cleanly so
 * the UI renders a bespoke horological dial SVG card with zero broken icons.
 */
export async function lookupVerifiedWatchImageUrl(
  brand: string,
  modelName: string,
  reference?: string | null,
  candidateUrl?: string | null
): Promise<string | null> {
  if (candidateUrl && (await verifyReachableImage(candidateUrl))) {
    return candidateUrl.trim();
  }

  const queries = [
    reference && reference.toLowerCase() !== "not available"
      ? `${brand} ${modelName} ${reference}`
      : null,
    `${brand} ${modelName} watch`,
  ].filter((q): q is string => Boolean(q));

  for (const q of queries) {
    try {
      const searchUrl =
        "https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=5&format=json&srsearch=" +
        encodeURIComponent(q);
      const searchRes = await fetch(searchUrl, {
        headers: { "User-Agent": "WatchoSpecBot/1.0 (+https://watchospec.in)" },
        signal: AbortSignal.timeout(2500),
      });
      if (
        !searchRes.ok ||
        !(searchRes.headers.get("content-type") ?? "").includes("json")
      ) {
        continue;
      }

      const data = (await searchRes.json()) as {
        query?: { search?: Array<{ title: string }> };
      };
      const hit = (data.query?.search ?? []).find((item) => {
        const lower = item.title.toLowerCase();
        return (
          /\.(jpg|jpeg|png|webp)$/i.test(lower) &&
          !REJECTED_TITLE_WORDS.some((w) => lower.includes(w))
        );
      });

      if (!hit) continue;

      const infoUrl =
        "https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json&titles=" +
        encodeURIComponent(hit.title);
      const infoRes = await fetch(infoUrl, {
        headers: { "User-Agent": "WatchoSpecBot/1.0 (+https://watchospec.in)" },
        signal: AbortSignal.timeout(2500),
      });
      if (
        !infoRes.ok ||
        !(infoRes.headers.get("content-type") ?? "").includes("json")
      ) {
        continue;
      }

      const infoJson = (await infoRes.json()) as {
        query?: {
          pages?: Record<
            string,
            { imageinfo?: Array<{ thumburl?: string; url?: string }> }
          >;
        };
      };
      const firstPage = Object.values(infoJson.query?.pages ?? {})[0];
      const info = firstPage?.imageinfo?.[0];
      const thumbUrl = info?.thumburl || info?.url;
      if (thumbUrl && (await verifyReachableImage(thumbUrl))) {
        return thumbUrl;
      }
    } catch {
      // Fall back cleanly to a verified same-brand local photograph
    }
  }

  return getVerifiedBrandModelWatchImage(null, brand, modelName);
}
