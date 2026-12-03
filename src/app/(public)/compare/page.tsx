import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { CompareClient } from "@/components/compare/CompareClient";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getPublishedWatches } from "@/lib/data/catalogue";
import { getTrendingComparisons } from "@/lib/data/comparisons";
import { getSiteSettings } from "@/lib/data/site-settings";

export const metadata: Metadata = {
  title: "Compare Watches Side by Side",
  description:
    "Compare 2 to 4 traditional wristwatches on WatchoSpec with objective Green-Bar highlights and SpecoScore ratings.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ watches?: string }>;
}) {
  const params = await searchParams;
  const initialSlugs = (params.watches ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const [
    { watches, source },
    { comparisons: trending },
    { settings },
    authUser,
  ] = await Promise.all([
    getPublishedWatches(),
    getTrendingComparisons(),
    getSiteSettings(),
    getCurrentUserContext(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Compare" }]}
      />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Flagship Comparison Engine</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Compare Watches Side by Side
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Evaluate 2 to 4 watches across Movement, Dimensions, Materials,
          Performance, and Value with objective Green-Bar winner highlighting.
        </p>
      </div>

      <CompareClient
        allWatches={watches}
        initialSlugs={initialSlugs}
        trending={trending}
        weights={settings.specoscore_weights}
        isSignedIn={Boolean(authUser)}
        usingFallback={source === "fallback"}
      />
    </div>
  );
}
