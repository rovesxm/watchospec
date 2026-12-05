import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { MarketplaceClient } from "@/components/marketplace/MarketplaceClient";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getMarketplaceListings } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pre-Owned Buy, Sell & Rent Watch Marketplace",
  description:
    "Buy, sell, and rent genuine pre-owned traditional wristwatches across all 28 Indian states & 8 Union Territories with Bill, Box, Papers, and Serial verification.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: "Pan-India Pre-Owned Watch Marketplace — WatchoSpec",
    description:
      "Buy, sell, and rent authenticated wristwatches across India with provenance badges and insured shipping.",
    url: "/marketplace",
    images: [
      {
        url: "/api/og?title=Pre-Owned%20Watch%20Marketplace&subtitle=Pan-India%20Buy%2C%20Sell%20%26%20Rent%20with%20Provenance",
        width: 1200,
        height: 630,
        alt: "Pan-India Pre-Owned Watch Marketplace — WatchoSpec",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pan-India Pre-Owned Watch Marketplace — WatchoSpec",
    description:
      "Buy, sell, and rent authenticated traditional wristwatches across India.",
    images: ["/api/og"],
  },
};

export default async function MarketplacePage() {
  const [{ listings, source }, authUser] = await Promise.all([
    getMarketplaceListings(),
    getCurrentUserContext(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Marketplace" }]}
      />

      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="editorial-kicker">Phase 5 · Pre-Owned Horology Exchange</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Buy, Sell &amp; Rent Authentic Watches in India
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Filter collector listings across All India—all 28 States and 8 Union
          Territories, plus optional city/district filtering, insured shipping,
          and explicit invoice, box, papers &amp; serial provenance checks.
        </p>
      </div>

      <MarketplaceClient
        initialListings={listings}
        usingFallback={source === "fallback"}
        isOwner={authUser?.profile.role === "owner"}
        isSignedIn={Boolean(authUser)}
        userDisplayName={authUser?.email?.split("@")[0] ?? null}
      />
    </div>
  );
}
