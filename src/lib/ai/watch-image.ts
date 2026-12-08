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
 * Resolves a verified local studio image or explicitly vetted URL for a watch.
 * Auto-scraping third-party Wikimedia images is disabled so unverified watches
 * render the clean typographic studio placeholder card instead.
 */
export async function lookupVerifiedWatchImageUrl(
  brand: string,
  modelName: string,
  _reference?: string | null,
  candidateUrl?: string | null
): Promise<string | null> {
  const localVerified = getVerifiedBrandModelWatchImage(null, brand, modelName);
  if (localVerified) return localVerified;

  if (candidateUrl && (await verifyReachableImage(candidateUrl))) {
    return candidateUrl.trim();
  }

  return null;
}
