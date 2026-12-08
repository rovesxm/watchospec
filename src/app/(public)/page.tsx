import { HomeHero } from "@/components/home/HomeHero";
import {
  FestivalBannerSection,
  HomepageSections,
} from "@/components/home/HomeSections";
import {
  getPublishedBrands,
  getPublishedWatches,
} from "@/lib/data/catalogue";
import { getTrendingComparisons } from "@/lib/data/comparisons";
import { getDailyPoll } from "@/lib/data/editorial";
import { getSiteSettings } from "@/lib/data/site-settings";

export const revalidate = 60;

export default async function HomePage() {
  const [
    { settings, source: settingsSource },
    { watches },
    { brands },
    { comparisons: trendingComparisons },
    dailyPoll,
  ] = await Promise.all([
    getSiteSettings(),
    getPublishedWatches(),
    getPublishedBrands(),
    getTrendingComparisons(),
    getDailyPoll(null, { skipCookie: true }),
  ]);

  // Keep Home SSR watch lineup lightweight (48 watches) while passing all 484 A–Z brands
  const featuredLineup = watches.slice(0, 48);

  return (
    <>
      <FestivalBannerSection
        settings={settings}
        isSampleFallback={settingsSource === "fallback"}
      />
      <HomeHero
        totalWatches={watches.length}
        totalBrands={brands.length}
      />
      <HomepageSections
        watches={featuredLineup}
        totalWatchesCount={watches.length}
        brands={brands}
        trendingComparisons={trendingComparisons}
        favoriteWatchIds={[]}
        isSignedIn={false}
        dailyPoll={dailyPoll}
      />
    </>
  );
}
