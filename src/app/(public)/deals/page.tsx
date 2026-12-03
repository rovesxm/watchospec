import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { DealsClient } from "@/components/deals/DealsClient";
import { FestivalBannerSection } from "@/components/home/HomeSections";
import { getPublishedAffiliateProducts } from "@/lib/data/affiliates";
import { getPublishedBrands } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";

export const metadata: Metadata = {
  title: "Watch Deals & Authorized Indian Retailers",
  description:
    "Owner-curated watch deals from Amazon India, Flipkart, and brand stores with verified as-of dates and affiliate disclosures.",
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
          <p className="editorial-kicker">Affiliate Catalogue · India (INR)</p>
          <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
            Curated Watch Deals
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            Established watch brands across Amazon India, Flipkart, and official
            brand boutiques. Every price shows its verification date.
          </p>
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
