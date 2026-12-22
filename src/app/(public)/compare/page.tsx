import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { CompareClient } from "@/components/compare/CompareClient";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getPublishedWatches } from "@/lib/data/catalogue";
import { getTrendingComparisons } from "@/lib/data/comparisons";
import { getCachedLiveWatches } from "@/lib/data/live-cache";
import { getSiteSettings } from "@/lib/data/site-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ watches?: string; qA?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const rawWatches = (params.watches ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  let title = "Compare Watches Side by Side";
  let description =
    "Compare 2 to 4 traditional wristwatches on WatchoSpec with objective Green-Bar highlights, INR pricing, and SpecoScore ratings.";

  if (rawWatches.length >= 2) {
    const { watches } = await getPublishedWatches();
    const matchedNames = rawWatches
      .map((slug) => watches.find((w) => w.slug === slug))
      .filter((w): w is NonNullable<typeof w> => Boolean(w))
      .map((w) => `${w.brand.name} ${w.name}`);

    if (matchedNames.length >= 2) {
      title = `${matchedNames.slice(0, 2).join(" vs ")} — WatchoSpec Comparison`;
      description = `Side-by-side comparison of ${matchedNames.join(" vs ")} across Movement, Crystal, Case Dimensions, Water Resistance, and India Price (INR).`;
    }
  }

  const customOgImage =
    rawWatches.length >= 2
      ? `/api/og/compare?watches=${encodeURIComponent(rawWatches.join(","))}`
      : null;

  const canonicalUrl = "/compare";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "WatchoSpec",
      title,
      description,
      url:
        rawWatches.length >= 2
          ? `/compare?watches=${encodeURIComponent(rawWatches.join(","))}`
          : "/compare",
      ...(customOgImage
        ? {
            images: [
              {
                url: customOgImage,
                width: 1200,
                height: 630,
                alt: title,
              },
            ],
          }
        : {
            images: [
              {
                url: "/api/og?title=Watch%20Spec%20Comparison%20Engine&subtitle=SpecoScore%20%C2%B7%20INR%20Offers%20%C2%B7%20Green-Bar%20Specs",
                width: 1200,
                height: 630,
                alt: title,
              },
            ],
          }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [customOgImage ?? "/api/og"],
    },
  };
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ watches?: string; qA?: string }>;
}) {
  const params = await searchParams;
  const initialSlugs = (params.watches ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const [
    { watches, source },
    cachedWatches,
    { comparisons: trending },
    { settings },
    authUser,
  ] = await Promise.all([
    getPublishedWatches(),
    getCachedLiveWatches(),
    getTrendingComparisons(),
    getSiteSettings(),
    getCurrentUserContext(),
  ]);

  const initialSet = new Set(initialSlugs);
  const prioritized = watches.filter((w) => initialSet.has(w.slug));
  const seedWatches: typeof watches = [...prioritized];
  const seen = new Set(prioritized.map((w) => w.slug));
  for (const w of watches) {
    if (seen.has(w.slug)) continue;
    seedWatches.push(w);
    seen.add(w.slug);
    if (seedWatches.length >= 60) break;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Compare" }]}
      />
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <p className="editorial-kicker">Comparison Engine · {watches.length} Models Indexed</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Compare Watches Side by Side
        </h1>
      </div>

      <CompareClient
        allWatches={seedWatches}
        cachedWatches={cachedWatches}
        initialSlugs={initialSlugs}
        initialQueryA={params.qA ?? ""}
        trending={trending}
        weights={settings.specoscore_weights}
        isSignedIn={Boolean(authUser)}
        isOwner={authUser?.profile.role === "owner"}
        usingFallback={source === "fallback"}
      />
    </div>
  );
}
