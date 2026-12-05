import { redirect } from "next/navigation";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { getMarketplaceListings } from "@/lib/data/marketplace";
import { OwnerMarketplaceClient } from "@/components/owner/OwnerMarketplaceClient";

export const dynamic = "force-dynamic";

export default async function OwnerMarketplacePage() {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    redirect(auth.status === 401 ? "/login" : "/forbidden");
  }
  const { listings } = await getMarketplaceListings({
    includeAllModeration: true,
  });

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <p className="editorial-kicker">Marketplace Moderation</p>
        <h1 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
          Pre-Owned Watch Listings Moderation
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Approve listings, promote featured collector slots, mark watches as
          Sold/Rented, or remove unverified entries.
        </p>
      </div>

      <OwnerMarketplaceClient initialListings={listings} />
    </div>
  );
}
