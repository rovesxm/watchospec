import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui";
import { MarketplaceClient } from "@/components/marketplace/MarketplaceClient";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getMarketplaceListings } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { listings } = await getMarketplaceListings();
  const count = listings.length;
  const hasRealListings = listings.some((l) => !l.is_demo);
  const title = "Pre-Owned Buy, Sell & Rent Watch Marketplace (India)";
  const description = `Browse ${count} authenticated pre-owned wristwatches to buy, sell, or rent across 28 Indian states & 8 Union Territories with Bill, Box, Papers, and Serial checks.`;

  return {
    title,
    description,
    alternates: {
      canonical: "/marketplace",
    },
    ...(!hasRealListings
      ? { robots: { index: false, follow: true } }
      : {}),
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "WatchoSpec",
      title: "Pan-India Pre-Owned Watch Marketplace — WatchoSpec",
      description,
      url: "/marketplace",
      images: [
        {
          url: `/api/og?title=${encodeURIComponent("Pre-Owned Watch Marketplace")}&subtitle=${encodeURIComponent(`${count} Verified Listings Across India`)}`,
          width: 1200,
          height: 630,
          alt: "Pan-India Pre-Owned Watch Marketplace — WatchoSpec",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Pan-India Pre-Owned Watch Marketplace — WatchoSpec",
      description,
      images: ["/api/og"],
    },
  };
}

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

      <div className="border-b border-[var(--border-hairline)] pb-4">
        <p className="editorial-kicker">Pan-India Horology Exchange</p>
        <h1 className="mt-1 font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
          Buy, Sell &amp; Rent Watches
        </h1>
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
