import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/data/site-settings";
import { OwnerCompareClient } from "@/components/owner/OwnerCompareClient";
import type { SavedComparison, SpecoScoreRecord } from "@/types/database";

export default async function OwnerComparePage() {
  const [{ settings }, supabase] = await Promise.all([
    getSiteSettings(),
    createServerSupabaseClient(),
  ]);

  let watches: Array<{
    id: string;
    name: string;
    brandName: string;
    specoscore: SpecoScoreRecord | null;
  }> = [];
  let trending: SavedComparison[] = [];

  if (supabase) {
    const [{ data: watchRows }, { data: trendRows }] = await Promise.all([
      supabase
        .from("watches")
        .select("id, name, brand:brands(name), specoscore:specoscores(*)")
        .order("name", { ascending: true }),
      supabase
        .from("saved_comparisons")
        .select("*")
        .eq("is_trending", true)
        .order("created_at", { ascending: false }),
    ]);

    watches = (watchRows ?? []).map((row) => {
      const r = row as unknown as {
        id: string;
        name: string;
        brand: { name: string } | null;
        specoscore: SpecoScoreRecord[] | SpecoScoreRecord | null;
      };
      return {
        id: r.id,
        name: r.name,
        brandName: r.brand?.name ?? "Unknown",
        specoscore: Array.isArray(r.specoscore)
          ? (r.specoscore[0] ?? null)
          : (r.specoscore ?? null),
      };
    });

    trending = (trendRows as SavedComparison[]) ?? [];
  }

  return (
    <OwnerCompareClient
      watches={watches}
      initialWeights={settings.specoscore_weights}
      trending={trending}
    />
  );
}
