import { HeroCarousel } from "@/components/home/HeroCarousel";
import {
  FestivalBannerSection,
  HomepageSections,
} from "@/components/home/HomeSections";
import { getCurrentUserContext } from "@/lib/auth/guards";
import {
  getPublishedBrands,
  getPublishedWatches,
  getUserFavoriteWatchIds,
} from "@/lib/data/catalogue";
import { getTrendingComparisons } from "@/lib/data/comparisons";
import { getSiteSettings } from "@/lib/data/site-settings";

export default async function HomePage() {
  const [
    { settings, source: settingsSource },
    { watches },
    { brands },
    { comparisons: trendingComparisons },
    authUser,
  ] = await Promise.all([
    getSiteSettings(),
    getPublishedWatches(),
    getPublishedBrands(),
    getTrendingComparisons(),
    getCurrentUserContext(),
  ]);

  const favoriteWatchIds = await getUserFavoriteWatchIds(
    authUser?.userId ?? null
  );

  return (
    <>
      <FestivalBannerSection
        settings={settings}
        isSampleFallback={settingsSource === "fallback"}
      />
      <HeroCarousel />
      <HomepageSections
        watches={watches}
        brands={brands}
        trendingComparisons={trendingComparisons}
        favoriteWatchIds={favoriteWatchIds}
        isSignedIn={Boolean(authUser)}
      />
    </>
  );
}
