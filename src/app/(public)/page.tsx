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
import { getSiteSettings } from "@/lib/data/site-settings";

export default async function HomePage() {
  const [{ settings }, { watches }, { brands }, authUser] = await Promise.all([
    getSiteSettings(),
    getPublishedWatches(),
    getPublishedBrands(),
    getCurrentUserContext(),
  ]);

  const favoriteWatchIds = await getUserFavoriteWatchIds(
    authUser?.userId ?? null
  );

  return (
    <>
      <FestivalBannerSection settings={settings} />
      <HeroCarousel />
      <HomepageSections
        watches={watches}
        brands={brands}
        favoriteWatchIds={favoriteWatchIds}
        isSignedIn={Boolean(authUser)}
      />
    </>
  );
}
