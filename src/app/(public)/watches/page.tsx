import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { CatalogueClient } from "@/components/watches/CatalogueClient";
import {
  getPublishedBrands,
  getPublishedWatches,
  getUserFavoriteWatchIds,
} from "@/lib/data/catalogue";
import { getCurrentUserContext } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Watch Catalogue",
  description:
    "Explore traditional wristwatches on WatchoSpec with verified Indian retail prices, sourced specs, and comparison tools.",
};

export default async function WatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; brand?: string }>;
}) {
  const params = await searchParams;

  const [{ watches, source }, { brands }, authUser] = await Promise.all([
    getPublishedWatches(),
    getPublishedBrands(),
    getCurrentUserContext(),
  ]);

  const favoriteWatchIds = await getUserFavoriteWatchIds(
    authUser?.userId ?? null
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Watches" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Catalogue</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Watch Catalogue
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Filter traditional wristwatches by brand, INR price, movement, case
          diameter, category, and water resistance.
        </p>
      </div>

      <CatalogueClient
        watches={watches}
        brands={brands}
        favoriteWatchIds={favoriteWatchIds}
        isSignedIn={Boolean(authUser)}
        usingFallback={source === "fallback"}
        initialQuery={params.q ?? ""}
        initialBrand={params.brand ?? "all"}
      />
    </div>
  );
}
