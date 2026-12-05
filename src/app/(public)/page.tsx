import { HeroCarousel } from "@/components/home/HeroCarousel";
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
        favoriteWatchIds={[]}
        isSignedIn={false}
        dailyPoll={dailyPoll}
      />
    </>
  );
}
