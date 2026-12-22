import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { DealsClient } from "@/components/deals/DealsClient";
import { FestivalBannerSection } from "@/components/home/HomeSections";
import { getPublishedAffiliateProducts } from "@/lib/data/affiliates";
import { getPublishedBrands } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Watch Deals & Authorized Indian Retailers",
  description:
    "Owner-curated watch deals from Amazon India, Flipkart, and brand stores with verified INR pricing.",
  alternates: {
    canonical: "/deals",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: "Verified Watch Deals in India (INR) — WatchoSpec",
    description:
      "Authorized retailer links across Amazon India, Flipkart, Ethos, Helios, and official watchmaker stores.",
    url: "/deals",
    images: [
      {
        url: "/api/og?title=Curated%20Watch%20Deals%20in%20India&subtitle=Verified%20INR%20Offers%20Across%20Authorized%20Stores",
        width: 1200,
        height: 630,
        alt: "Verified Watch Deals in India — WatchoSpec",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Verified Watch Deals in India — WatchoSpec",
    description:
      "Owner-curated INR retail watch deals and authorized store links.",
    images: ["/api/og"],
  },
};

export default async function DealsPage() {
  const [{ products, source }, { brands }, { settings, source: settingsSource }] =
    await Promise.all([
      getPublishedAffiliateProducts(),
      getPublishedBrands(),
      getSiteSettings(),
    ]);

  return (
    <>
      <FestivalBannerSection
        settings={settings}
        isSampleFallback={settingsSource === "fallback"}
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: "Deals" }]}
        />
        <div className="border-b border-[var(--border-hairline)] pb-5">
          <p className="editorial-kicker">India Retail Deals · INR</p>
          <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
            Curated Watch Deals
          </h1>
        </div>

        <DealsClient
          products={products}
          brands={brands}
          usingFallback={source === "fallback"}
        />
      </div>
    </>
  );
}
