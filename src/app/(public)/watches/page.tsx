import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { CatalogueClient } from "@/components/watches/CatalogueClient";
import {
  getPublishedBrands,
  getPublishedWatches,
} from "@/lib/data/catalogue";
import { hasVerifiedWatchPhoto } from "@/lib/domain/catalogue";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Watch Catalogue",
  description:
    "Explore traditional wristwatches on WatchoSpec with verified Indian retail prices, sourced specs, and comparison tools.",
  alternates: {
    canonical: "/watches",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: "Watch Catalogue — WatchoSpec India",
    description:
      "Filter 10,000+ traditional wristwatches across 480+ A–Z brands by INR price, movement, strap, style, and water resistance.",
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
  const verifiedWatches = watches.filter((w) => hasVerifiedWatchPhoto(w));
  const initialPageWatches = verifiedWatches.slice(0, 24);

  return (
    <div className="mx-auto max-w-7xl min-h-[70vh] px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Watches" }]} />
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <p className="editorial-kicker">A–Z Catalogue</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Watch Catalogue ({watches.length})
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 min-h-[55vh]">
            <div className="hidden lg:col-span-3 lg:block rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] h-[520px]" />
            <div className="lg:col-span-9 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/3] rounded-2xl border border-black/10 bg-[#F7F6F2] dark:border-white/10"
                />
              ))}
            </div>
          </div>
        }
      >
        <CatalogueClient
          watches={initialPageWatches}
          verifiedCount={verifiedWatches.length}
          totalCount={watches.length}
          brands={brands}
          usingFallback={source === "fallback"}
        />
      </Suspense>
    </div>
  );
}
