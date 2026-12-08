import {
  DEMO_MARKETPLACE_LISTINGS,
  inferRegionFromCity,
  type IndianRegion,
  type MarketplaceListing,
} from "@/data/marketplaceListings";
import { isSupabaseConfigured } from "@/lib/env";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  cachedPublicQuery,
  createStatelessReadClient,
  fetchAllPaginatedRows,
} from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const memoryListingsStore: MarketplaceListing[] = [...DEMO_MARKETPLACE_LISTINGS];

export function addMemoryListing(listing: MarketplaceListing) {
  memoryListingsStore.unshift(listing);
}

export function updateMemoryListing(
  id: string,
  patch: Partial<MarketplaceListing>
): MarketplaceListing | null {
  const idx = memoryListingsStore.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  memoryListingsStore[idx] = {
    ...memoryListingsStore[idx]!,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  return memoryListingsStore[idx]!;
}

export function deleteMemoryListing(id: string): boolean {
  const idx = memoryListingsStore.findIndex((l) => l.id === id);
  if (idx === -1) return false;
  memoryListingsStore.splice(idx, 1);
  return true;
}

function hydrateListingRow(raw: Record<string, unknown>): MarketplaceListing {
  const city = typeof raw.city === "string" ? raw.city : "New Delhi";
  const stateUt: IndianRegion =
    typeof raw.state_ut === "string" && raw.state_ut.trim().length > 0
      ? (raw.state_ut as IndianRegion)
      : inferRegionFromCity(city);

  return {
    ...(raw as unknown as MarketplaceListing),
    state_ut: stateUt,
    city,
    pan_india_shipping: Boolean(raw.pan_india_shipping),
  };
}

const fetchApprovedMarketplaceCached = cachedPublicQuery(
  async (): Promise<{
    listings: MarketplaceListing[];
    source: "supabase" | "fallback";
  }> => {
    if (isSupabaseConfigured()) {
      const db = createStatelessReadClient();
      if (db) {
        const res = await fetchAllPaginatedRows<Record<string, unknown>>(
          (from, to) =>
            db
              .from("marketplace_listings")
              .select("*")
              .eq("moderation_status", "approved")
              .order("is_boosted", { ascending: false })
              .order("created_at", { ascending: false })
              .order("id", { ascending: true })
              .range(from, to)
        );
        if (!res.error && res.data && res.data.length > 0) {
          return {
            listings: (res.data as Record<string, unknown>[]).map(
              hydrateListingRow
            ),
            source: "supabase",
          };
        }
      }
    }

    return {
      listings: memoryListingsStore.filter(
        (l) => l.moderation_status === "approved"
      ),
      source: "fallback",
    };
  },
  ["marketplace-approved"],
  { revalidate: 60, tags: ["marketplace"] }
);

export async function getMarketplaceListings(options?: {
  includeAllModeration?: boolean;
}): Promise<{
  listings: MarketplaceListing[];
  source: "supabase" | "fallback";
}> {
  const includeAll = Boolean(options?.includeAllModeration);
  if (!includeAll) {
    return fetchApprovedMarketplaceCached();
  }

  if (isSupabaseConfigured()) {
    const db =
      createAdminSupabaseClient() ?? (await createServerSupabaseClient());
    if (db) {
      const res = await fetchAllPaginatedRows<Record<string, unknown>>(
        (from, to) =>
          db
            .from("marketplace_listings")
            .select("*")
            .order("is_boosted", { ascending: false })
            .order("created_at", { ascending: false })
            .order("id", { ascending: true })
            .range(from, to)
      );
      if (!res.error && res.data && res.data.length > 0) {
        return {
          listings: (res.data as Record<string, unknown>[]).map(
            hydrateListingRow
          ),
          source: "supabase",
        };
      }
    }
  }

  return {
    listings: memoryListingsStore,
    source: "fallback",
  };
}
