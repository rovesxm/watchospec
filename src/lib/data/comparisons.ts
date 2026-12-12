import { isSupabaseConfigured } from "@/lib/env";
import {
  cachedPublicQuery,
  createStatelessReadClient,
  withSupabaseTimeout,
} from "@/lib/supabase/public-read";
import { getPublishedWatches } from "./catalogue";
import type { WatchWithRelations } from "@/types/database";

export interface TrendingComparisonView {
  id: string;
  title: string;
  shareSlug: string;
  watches: WatchWithRelations[];
  isSample: boolean;
}

const fetchTrendingComparisonRows = cachedPublicQuery(
  async () => {
    const supabase = createStatelessReadClient();
    if (!supabase) return null;
    const { data } = await withSupabaseTimeout(
      supabase
        .from("saved_comparisons")
        .select("*")
        .eq("is_trending", true)
        .order("created_at", { ascending: false })
        .limit(6),
      { data: null }
    );
    return data as Array<{
      id: string;
      title: string | null;
      watch_ids: string[];
      is_sample: boolean;
    }> | null;
  },
  ["trending-comparisons"],
  { revalidate: 3600, tags: ["comparisons"] }
);

export async function getTrendingComparisons(): Promise<{
  comparisons: TrendingComparisonView[];
  source: "supabase" | "fallback";
}> {
  const { watches, source } = await getPublishedWatches();
  const byId = new Map(watches.map((w) => [w.id, w]));
  const bySlug = new Map(watches.map((w) => [w.slug, w]));

  const buildFallbackTrending = (): TrendingComparisonView[] => {
    const pairs = [
      {
        id: "sample-seiko-vs-tissot",
        title: "Everyday Automatics: Seiko 5 Sports vs Tissot PRX",
        slugs: ["seiko-5-sports-srpd", "tissot-prx-powermatic-80"],
      },
      {
        id: "sample-casio-vs-citizen",
        title: "200m Divers: Casio Duro vs Citizen Promaster Eco-Drive",
        slugs: ["casio-duro-mdv-106", "citizen-promaster-eco-drive"],
      },
      {
        id: "sample-hmt-vs-timex",
        title: "Classic Hand-Wound Dress: HMT Janata vs Timex Marlin",
        slugs: ["hmt-janata-mechanical", "timex-marlin-mechanical"],
      },
    ];

    return pairs
      .map((pair) => {
        const resolved = pair.slugs
          .map((s) => bySlug.get(s))
          .filter((w): w is WatchWithRelations => Boolean(w));
        if (resolved.length < 2) return null;
        return {
          id: pair.id,
          title: pair.title,
          shareSlug: resolved.map((w) => w.slug).join(","),
          watches: resolved,
          isSample:
            source === "fallback" || resolved.some((w) => w.is_sample),
        };
      })
      .filter((item): item is TrendingComparisonView => Boolean(item));
  };

  if (!isSupabaseConfigured() || source === "fallback") {
    return { comparisons: buildFallbackTrending(), source: "fallback" };
  }

  const data = await fetchTrendingComparisonRows();

  if (!data || data.length === 0) {
    return { comparisons: buildFallbackTrending(), source: "supabase" };
  }

  const hydrated = data
    .map((row: { id: string; title: string | null; watch_ids: string[]; is_sample: boolean }) => {
      const resolved = (row.watch_ids ?? [])
        .map((id) => byId.get(id))
        .filter((w): w is WatchWithRelations => Boolean(w));
      if (resolved.length < 2) return null;
      return {
        id: row.id,
        title:
          row.title ||
          resolved.map((w) => `${w.brand.name} ${w.name}`).join(" vs "),
        shareSlug: resolved.map((w) => w.slug).join(","),
        watches: resolved,
        isSample: row.is_sample,
      };
    })
    .filter((item): item is TrendingComparisonView => Boolean(item));

  return {
    comparisons: hydrated.length > 0 ? hydrated : buildFallbackTrending(),
    source: "supabase",
  };
}
