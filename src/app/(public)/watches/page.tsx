import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { CatalogueClient } from "@/components/watches/CatalogueClient";
import {
  getPublishedBrands,
  getPublishedWatches,
} from "@/lib/data/catalogue";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Watch Catalogue",
  description:
    "Explore traditional wristwatches on WatchoSpec with verified Indian retail prices, sourced specs, and comparison tools.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: "Watch Catalogue — WatchoSpec India",
    description:
      "Filter 28+ traditional wristwatches by brand, INR price, movement, strap, style, and water resistance.",
    url: "/watches",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "Watch Catalogue — WatchoSpec India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Watch Catalogue — WatchoSpec India",
    description:
      "Verified specs and India pricing for traditional wristwatches.",
    images: ["/api/og"],
  },
};

export default async function WatchesPage() {
  const [{ watches, source }, { brands }] = await Promise.all([
    getPublishedWatches(),
    getPublishedBrands(),
  ]);

  return (
    <div className="mx-auto max-w-7xl min-h-[70vh] px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Watches" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Catalogue</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Watch Catalogue
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Filter traditional wristwatches by brand, INR price, movement, case
          diameter, category, and water resistance.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 min-h-[55vh]">
            <div className="hidden lg:col-span-3 lg:block rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] h-[520px]" />
            <div className="lg:col-span-9 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/3] rounded-[6px] border border-[var(--border-hairline)] bg-[var(--watch-stage-bg,#F7F5F0)]"
                />
              ))}
            </div>
          </div>
        }
      >
        <CatalogueClient
          watches={watches}
          brands={brands}
          usingFallback={source === "fallback"}
        />
      </Suspense>
    </div>
  );
}
