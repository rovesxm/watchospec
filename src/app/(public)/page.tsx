import { HomeHero } from "@/components/home/HomeHero";
import { ProModeSpotlight } from "@/components/home/ProModeSpotlight";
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
import { computeLineupTabCounts } from "@/lib/domain/lineup";

export const revalidate = 3600;

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "WatchoSpec",
  url: "https://watchospec.vercel.app/",
};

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

  const tabCounts = computeLineupTabCounts(watches);

  // Keep Home SSR watch lineup lightweight (48 watches) while passing full catalogue counts
  const featuredLineup = watches.slice(0, 48);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <FestivalBannerSection
        settings={settings}
        isSampleFallback={settingsSource === "fallback"}
      />
      <HomeHero
        totalWatches={watches.length}
        totalBrands={brands.length}
      />
      <ProModeSpotlight />
      <HomepageSections
        watches={featuredLineup}
        totalWatchesCount={watches.length}
        tabCounts={tabCounts}
        brands={brands}
        trendingComparisons={trendingComparisons}
        favoriteWatchIds={[]}
        isSignedIn={false}
        dailyPoll={dailyPoll}
      />
    </>
  );
}
