import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { findPreseededWatch } from "@/data/preseededWatches";
import {
  getLocalWatchImageBySlug,
  getVerifiedBrandModelWatchImage,
} from "@/data/watchImages";
import {
  extractedSpecsToWatchWithRelations,
  extractWatchSpecsWithGemini,
  GeminiNotConfiguredError,
  isCompleteLiveSpecs,
  isSmartwatchQuery,
  liveExtractedWatchSchema,
  normalizeWatchQueryKey,
  SmartwatchRejectedError,
  type LiveExtractedWatchSpecs,
} from "@/lib/ai/gemini-watch";
import { getPublishedWatches } from "@/lib/data/catalogue";
import { slugify } from "@/lib/domain/catalogue";
import { computeWatchSpecScore } from "@/lib/domain/specoscore";
import { isSupabaseConfigured } from "@/lib/env";
import {
  checkRateLimit,
  createRateLimitHeaders,
  getClientIp,
} from "@/lib/security/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { WatchWithRelations } from "@/types/database";

const compareLiveRequestSchema = z.object({
  watchA: z.string().trim().min(2, "Enter Watch 1 model name.").max(120),
  watchB: z.string().trim().min(2, "Enter Watch 2 model name.").max(120),
});

interface LiveWatchResolution {
  watch: WatchWithRelations;
  liveMeta: {
    source: "database" | "cache" | "gemini";
    isLiveSpec: boolean;
    modelUsed?: string;
    specScore: number | null;
    imageUrl?: string | null;
    extracted?: LiveExtractedWatchSpecs;
  };
}

function findMatchingCatalogueWatch(
  watches: WatchWithRelations[],
  query: string
): WatchWithRelations | null {
  const q = normalizeWatchQueryKey(query);
  if (!q) return null;

  return (
    watches.find((w) => {
      const fullName = normalizeWatchQueryKey(`${w.brand.name} ${w.name}`);
      const nameOnly = normalizeWatchQueryKey(w.name);
      const ref = normalizeWatchQueryKey(w.reference_number ?? "");
      const model = normalizeWatchQueryKey(w.model_number ?? "");
      const slug = w.slug.toLowerCase();
      return (
        fullName === q ||
        nameOnly === q ||
        (ref.length > 0 && ref === q) ||
        (model.length > 0 && model === q) ||
        slug === q ||
        fullName.includes(q) ||
        (q.includes(nameOnly) && q.includes(w.brand.name.toLowerCase()))
      );
    }) ?? null
  );
}

async function resolveWatchForLiveCompare(
  query: string,
  catalogueWatches: WatchWithRelations[]
): Promise<LiveWatchResolution> {
  // 1. Check Supabase public.watches (and fallback catalogue if DB empty)
  const dbMatch = findMatchingCatalogueWatch(catalogueWatches, query);
  if (dbMatch) {
    const dbImg =
      dbMatch.images.find((i) => i.is_primary)?.public_url ??
      dbMatch.images[0]?.public_url ??
      getLocalWatchImageBySlug(dbMatch.slug) ??
      getVerifiedBrandModelWatchImage(dbMatch.slug, dbMatch.brand.name, dbMatch.name);
    return {
      watch: dbMatch,
      liveMeta: {
        source: "database",
        isLiveSpec: false,
        specScore: computeWatchSpecScore(dbMatch),
        imageUrl: dbImg,
      },
    };
  }

  const querySlug =
    slugify(query) || normalizeWatchQueryKey(query).replace(/\s+/g, "-");
  const db = isSupabaseConfigured()
    ? createAdminSupabaseClient() ?? (await createServerSupabaseClient())
    : null;

  // 2. Check public.live_watch_specs_cache using query_slug (only accept complete rows)
  if (db) {
    const { data: cached, error } = await db
      .from("live_watch_specs_cache")
      .select("id, query_slug, brand, model_name, specs_json, created_at")
      .eq("query_slug", querySlug)
      .maybeSingle();

    if (!error && cached) {
      const rawJson =
        typeof cached.specs_json === "object" && cached.specs_json !== null
          ? (cached.specs_json as Record<string, unknown>)
          : {};
      const parsedCache = liveExtractedWatchSchema.safeParse({
        ...rawJson,
        is_smartwatch: false,
        brand: (cached.brand as string) || (rawJson.brand as string) || "Unknown",
        model_name:
          (cached.model_name as string) ||
          (rawJson.model_name as string) ||
          query,
      });

      if (parsedCache.success) {
        const computedScore =
          parsedCache.data.spec_score ?? computeWatchSpecScore(parsedCache.data);
        const preseededMatch =
          findPreseededWatch(query) ??
          findPreseededWatch(
            `${parsedCache.data.brand} ${parsedCache.data.model_name}`
          );
        const resolvedImg =
          preseededMatch?.extracted.image_url ??
          getLocalWatchImageBySlug(querySlug) ??
          parsedCache.data.image_url ??
          getVerifiedBrandModelWatchImage(
            querySlug,
            parsedCache.data.brand,
            parsedCache.data.model_name
          );
        const specs: LiveExtractedWatchSpecs = {
          ...parsedCache.data,
          image_url: resolvedImg,
          spec_score: computedScore,
        };

        if (isCompleteLiveSpecs(specs)) {
          return {
            watch: extractedSpecsToWatchWithRelations(
              specs,
              `cache:${cached.id}`
            ),
            liveMeta: {
              source: "cache",
              isLiveSpec: true,
              modelUsed:
                typeof rawJson.model_used === "string"
                  ? rawJson.model_used
                  : undefined,
              specScore: computedScore,
              imageUrl: specs.image_url ?? null,
              extracted: specs,
            },
          };
        }
      }
    }
  }

  // 3. Check verified pre-seeded popular Indian & global watches
  const preseeded = findPreseededWatch(query);
  if (preseeded) {
    if (db) {
      const { error: seedUpsertErr } = await db
        .from("live_watch_specs_cache")
        .upsert(
          {
            query_slug: preseeded.querySlug,
            brand: preseeded.extracted.brand,
            model_name: preseeded.extracted.model_name,
            specs_json: {
              ...preseeded.extracted,
              model_used: "preseeded-verified",
            },
          },
          { onConflict: "query_slug" }
        );
      if (seedUpsertErr) {
        console.warn(
          `[/api/compare-live] Preseed cache upsert skipped for ${preseeded.querySlug}:`,
          seedUpsertErr.message
        );
      }
    }

    return {
      watch: preseeded.watch,
      liveMeta: {
        source: "cache",
        isLiveSpec: true,
        modelUsed: "verified-directory",
        specScore: preseeded.extracted.spec_score ?? null,
        imageUrl: preseeded.extracted.image_url ?? null,
        extracted: preseeded.extracted,
      },
    };
  }

  // 4. Call Gemini API (with Search Grounding + fast fallback)
  const { specs, modelUsed } = await extractWatchSpecsWithGemini(query);
  const specScore = specs.spec_score ?? computeWatchSpecScore(specs);
  const normalizedSpecs: LiveExtractedWatchSpecs = {
    ...specs,
    spec_score: specScore,
  };

  // 5. Persist complete specs into live_watch_specs_cache via upsert on query_slug
  if (db) {
    const { error: upsertErr } = await db.from("live_watch_specs_cache").upsert(
      {
        query_slug: querySlug,
        brand: normalizedSpecs.brand,
        model_name: normalizedSpecs.model_name,
        specs_json: {
          ...normalizedSpecs,
          model_used: modelUsed,
        },
      },
      { onConflict: "query_slug" }
    );
    if (upsertErr) {
      console.warn(
        `[/api/compare-live] Cache upsert warning for "${querySlug}":`,
        upsertErr.message
      );
    }
  }

  return {
    watch: extractedSpecsToWatchWithRelations(normalizedSpecs),
    liveMeta: {
      source: "gemini",
      isLiveSpec: true,
      modelUsed,
      specScore,
      imageUrl: normalizedSpecs.image_url ?? null,
      extracted: normalizedSpecs,
    },
  };
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const limit = 20;
  const rate = checkRateLimit(`compare-live:${clientIp}`, limit, 60_000);
  const rateHeaders = createRateLimitHeaders(rate, limit);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many live comparison requests (limit: 20/min per IP). Please wait a minute and try again.",
        retryAfterSeconds: rate.retryAfterSeconds,
      },
      { status: 429, headers: rateHeaders }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = compareLiveRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter two watches to compare." },
      { status: 400 }
    );
  }

  const smartwatchMsgA = isSmartwatchQuery(parsed.data.watchA);
  if (smartwatchMsgA) {
    return NextResponse.json({ error: smartwatchMsgA }, { status: 400 });
  }
  const smartwatchMsgB = isSmartwatchQuery(parsed.data.watchB);
  if (smartwatchMsgB) {
    return NextResponse.json({ error: smartwatchMsgB }, { status: 400 });
  }

  if (
    normalizeWatchQueryKey(parsed.data.watchA) ===
    normalizeWatchQueryKey(parsed.data.watchB)
  ) {
    return NextResponse.json(
      { error: "Please enter two different watch models to compare." },
      { status: 400 }
    );
  }

  try {
    const { watches: catalogueWatches } = await getPublishedWatches();

    const [resA, resB] = await Promise.all([
      resolveWatchForLiveCompare(parsed.data.watchA, catalogueWatches),
      resolveWatchForLiveCompare(parsed.data.watchB, catalogueWatches),
    ]);

    return NextResponse.json(
      {
        items: [resA, resB],
      },
      { headers: rateHeaders }
    );
  } catch (err) {
    if (err instanceof SmartwatchRejectedError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof GeminiNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("[/api/compare-live] Request failed:", err);
    const message =
      err instanceof Error
        ? err.message
        : "Unable to compare those watches right now.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
