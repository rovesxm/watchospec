import { PRESEEDED_WATCHES } from "@/data/preseededWatches";
import {
  extractedSpecsToWatchWithRelations,
  isCompleteLiveSpecs,
  liveExtractedWatchSchema,
  type LiveExtractedWatchSpecs,
} from "@/lib/ai/gemini-watch";
import { computeWatchSpecScore } from "@/lib/domain/specoscore";
import { isSupabaseConfigured } from "@/lib/env";
import {
  cachedPublicQuery,
  createStatelessReadClient,
  fetchAllPaginatedRows,
} from "@/lib/supabase/public-read";
import type { WatchWithRelations } from "@/types/database";

export interface CachedWatchOption {
  id: string;
  querySlug: string;
  brand: string;
  modelName: string;
  reference: string | null;
  watch: WatchWithRelations;
  extracted?: LiveExtractedWatchSpecs;
}

const fetchCachedLiveWatches = cachedPublicQuery(
  async (): Promise<CachedWatchOption[]> => {
    const items: CachedWatchOption[] = [];
    const seenSlugs = new Set<string>();
    const seenNames = new Set<string>();

    if (isSupabaseConfigured()) {
      const db = createStatelessReadClient();
      if (db) {
        const { data, error } = await fetchAllPaginatedRows<Record<string, unknown>>(
          (from, to) =>
            db
              .from("live_watch_specs_cache")
              .select("id, query_slug, brand, model_name, specs_json, created_at")
              .order("created_at", { ascending: false })
              .order("id", { ascending: true })
              .range(from, to)
        );

        if (!error && data) {
          for (const row of data) {
            const parsed = liveExtractedWatchSchema.safeParse({
              ...(typeof row.specs_json === "object" && row.specs_json !== null
                ? row.specs_json
                : {}),
              brand: row.brand,
              model_name: row.model_name,
            });
            if (!parsed.success) continue;

            const computedScore =
              parsed.data.spec_score ?? computeWatchSpecScore(parsed.data);
            const normalizedSpecs: LiveExtractedWatchSpecs = {
              ...parsed.data,
              spec_score: computedScore,
            };

            if (!isCompleteLiveSpecs(normalizedSpecs)) {
              continue;
            }

            const querySlug = row.query_slug as string;
            const nameKey = `${normalizedSpecs.brand} ${normalizedSpecs.model_name}`
              .trim()
              .toLowerCase();
            seenSlugs.add(querySlug);
            seenNames.add(nameKey);

            const watch = extractedSpecsToWatchWithRelations(
              normalizedSpecs,
              `cache:${row.id}`
            );
            items.push({
              id: row.id as string,
              querySlug,
              brand: normalizedSpecs.brand,
              modelName: normalizedSpecs.model_name,
              reference:
                normalizedSpecs.reference !== "Not available"
                  ? normalizedSpecs.reference
                  : null,
              watch,
              extracted: normalizedSpecs,
            });
          }
        }
      }
    }

    for (const seed of PRESEEDED_WATCHES) {
      const nameKey = `${seed.extracted.brand} ${seed.extracted.model_name}`
        .trim()
        .toLowerCase();
      if (seenSlugs.has(seed.querySlug) || seenNames.has(nameKey)) {
        continue;
      }
      seenSlugs.add(seed.querySlug);
      seenNames.add(nameKey);
      items.push({
        id: `seed:${seed.querySlug}`,
        querySlug: seed.querySlug,
        brand: seed.extracted.brand,
        modelName: seed.extracted.model_name,
        reference:
          seed.extracted.reference !== "Not available"
            ? seed.extracted.reference
            : null,
        watch: seed.watch,
        extracted: seed.extracted,
      });
    }

    return items;
  },
  ["live-watch-cache-options"],
  { revalidate: 60, tags: ["live-cache"] }
);

export async function getCachedLiveWatches(): Promise<CachedWatchOption[]> {
  return fetchCachedLiveWatches();
}
