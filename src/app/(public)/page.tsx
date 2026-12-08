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

  // Pick a balanced curated lineup (max 48 watches) for Home sections
  // so SSR HTML remains lightweight instead of embedding 3,400+ models.
  const featuredLineup = watches.slice(0, 48);
  const featuredBrands = brands.filter((b) => b.is_featured);

  return (
    <>
      <FestivalBannerSection
        settings={settings}
        isSampleFallback={settingsSource === "fallback"}
      />
      <HeroCarousel />
      <HomepageSections
        watches={featuredLineup}
        brands={featuredBrands.length > 0 ? featuredBrands : brands.slice(0, 54)}
        trendingComparisons={trendingComparisons}
        favoriteWatchIds={[]}
        isSignedIn={false}
        dailyPoll={dailyPoll}
      />
    </>
  );
}
