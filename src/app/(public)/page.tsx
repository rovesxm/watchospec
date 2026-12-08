import { HomeHero, type HeroFeaturedWatch } from "@/components/home/HomeHero";
import {
  FestivalBannerSection,
  HomepageSections,
} from "@/components/home/HomeSections";
import { getVerifiedBrandModelWatchImage } from "@/data/watchImages";
import {
  getPublishedBrands,
  getPublishedWatches,
} from "@/lib/data/catalogue";
import { getTrendingComparisons } from "@/lib/data/comparisons";
import { getDailyPoll } from "@/lib/data/editorial";
import { getSiteSettings } from "@/lib/data/site-settings";
import { hasVerifiedWatchPhoto } from "@/lib/domain/catalogue";
import { computeLineupTabCounts } from "@/lib/domain/lineup";

export const revalidate = 60;

const ICONIC_HERO_SLUGS = [
  "tissot-prx-powermatic-80",
  "seiko-5-sports-srpd",
  "omega-speedmaster-moonwatch",
  "rolex-submariner-124060",
  "casio-duro-mdv-106",
];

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

  const heroPool = [
    ...ICONIC_HERO_SLUGS.map((slug) => watches.find((w) => w.slug === slug)).filter(
      (w): w is NonNullable<typeof w> => Boolean(w)
    ),
    ...watches.filter(hasVerifiedWatchPhoto),
  ];

  const heroFeaturedWatches: HeroFeaturedWatch[] = [];
  const seenSlugs = new Set<string>();
  for (const w of heroPool) {
    if (seenSlugs.has(w.slug) || !hasVerifiedWatchPhoto(w)) continue;
    const imgUrl =
      w.images?.[0]?.public_url ??
      getVerifiedBrandModelWatchImage(w.slug, w.brand.name, w.name);
    if (!imgUrl) continue;
    seenSlugs.add(w.slug);
    heroFeaturedWatches.push({
      slug: w.slug,
      brandName: w.brand.name,
      name: w.name,
      priceInr: w.price_inr,
      imageUrl: imgUrl,
    });
    if (heroFeaturedWatches.length === 3) break;
  }

  // Keep Home SSR watch lineup lightweight (48 watches) while passing full catalogue counts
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
        featuredWatches={heroFeaturedWatches}
      />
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
