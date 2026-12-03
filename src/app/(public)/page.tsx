import { HeroCarousel } from "@/components/home/HeroCarousel";
import {
  FestivalBannerSection,
  HomepageSections,
} from "@/components/home/HomeSections";
import { getSiteSettings } from "@/lib/data/site-settings";

export default async function HomePage() {
  const { settings } = await getSiteSettings();

  return (
    <>
      <FestivalBannerSection settings={settings} />
      <HeroCarousel />
      <HomepageSections />
    </>
  );
}
