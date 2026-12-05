import { getVotedWatchFromCookie } from "@/lib/auth/voter";
import { getPublishedWatches } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";
import {
  buildDailyPollOptions,
  getIstDateKey,
  isReviewPubliclyVisible,
} from "@/lib/domain/editorial";
import { isSupabaseConfigured } from "@/lib/env";
import {
  createStatelessReadClient,
  withSupabaseTimeout,
} from "@/lib/supabase/public-read";
import type {
  DailyPollData,
  EditorialAward,
  EditorialAwardWithWatch,
  WatchReview,
  WatchReviewWithWatch,
} from "@/types/database";

const ISO_DATE = "2026-12-04T00:00:00.000Z";

export const FALLBACK_EDITORIAL_AWARDS: EditorialAward[] = [
  {
    id: "00000000-0000-4000-8000-000000000501",
    watch_id: "00000000-0000-4000-8000-000000000203",
    badge_label: "Editor's Choice",
    category: "Everyday Sports",
    is_active: true,
    created_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000502",
    watch_id: "00000000-0000-4000-8000-000000000206",
    badge_label: "Best Value",
    category: "Budget King",
    is_active: true,
    created_at: ISO_DATE,
  },
  {
    id: "00000000-0000-4000-8000-000000000503",
    watch_id: "00000000-0000-4000-8000-000000000204",
    badge_label: "Best Design",
    category: "Integrated Automatic",
    is_active: true,
    created_at: ISO_DATE,
  },
];

async function getReadableClient() {
  if (!isSupabaseConfigured()) return null;
  return createStatelessReadClient();
}

export async function getAwardsForWatch(
  watchId: string
): Promise<{ awards: EditorialAward[]; source: "supabase" | "fallback" }> {
  const client = await getReadableClient();
  if (!client) {
    return {
      awards: FALLBACK_EDITORIAL_AWARDS.filter((a) => a.watch_id === watchId),
      source: "fallback",
    };
  }

  const { data, error } = await withSupabaseTimeout(
    client
      .from("editorial_awards")
      .select("*")
      .eq("watch_id", watchId)
      .eq("is_active", true)
      .order("created_at", { ascending: false }),
    { data: null, error: { message: "timeout" } }
  );

  if (error || !data) {
    return {
      awards: FALLBACK_EDITORIAL_AWARDS.filter((a) => a.watch_id === watchId),
      source: "fallback",
    };
  }

  return { awards: data as EditorialAward[], source: "supabase" };
}

export async function getAllPublishedAwards(): Promise<{
  awards: EditorialAwardWithWatch[];
  source: "supabase" | "fallback";
}> {
  const { watches } = await getPublishedWatches();
  const byId = new Map(watches.map((w) => [w.id, w]));

  const buildFallback = (): EditorialAwardWithWatch[] =>
    FALLBACK_EDITORIAL_AWARDS.map((a) => {
      const watch = byId.get(a.watch_id);
      return watch ? { ...a, watch } : null;
    }).filter((x): x is EditorialAwardWithWatch => Boolean(x));

  const client = await getReadableClient();
  if (!client) {
    return { awards: buildFallback(), source: "fallback" };
  }

  const { data, error } = await withSupabaseTimeout(
    client
      .from("editorial_awards")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false }),
    { data: null, error: { message: "timeout" } }
  );

  if (error || !data) {
    return { awards: buildFallback(), source: "fallback" };
  }

  const hydrated = (data as EditorialAward[])
    .map((award) => {
      const watch = byId.get(award.watch_id);
      return watch ? { ...award, watch } : null;
    })
    .filter((x): x is EditorialAwardWithWatch => Boolean(x));

  return { awards: hydrated, source: "supabase" };
}

export async function getReviewsForWatch(
  watchId: string,
  currentUserId: string | null = null
): Promise<{ reviews: WatchReview[]; source: "supabase" | "fallback" }> {
  const client = await getReadableClient();
  if (!client) {
    return { reviews: [], source: "fallback" };
  }

  const { data, error } = await withSupabaseTimeout(
    client
      .from("watch_reviews")
      .select("*")
      .eq("watch_id", watchId)
      .order("created_at", { ascending: false }),
    { data: null, error: { message: "timeout" } }
  );

  if (error || !data) {
    return { reviews: [], source: "fallback" };
  }

  const filtered = (data as WatchReview[]).filter(
    (r) =>
      isReviewPubliclyVisible(r) ||
      (Boolean(currentUserId) && r.user_id === currentUserId)
  );

  return { reviews: filtered, source: "supabase" };
}

export async function getLatestPublicReviews(): Promise<{
  reviews: WatchReviewWithWatch[];
  source: "supabase" | "fallback";
}> {
  const client = await getReadableClient();
  if (!client) {
    return { reviews: [], source: "fallback" };
  }

  const { data, error } = await withSupabaseTimeout(
    client
      .from("watch_reviews")
      .select("*, watch:watches(id, name, slug, brand:brands(name))")
      .order("created_at", { ascending: false })
      .limit(24),
    { data: null, error: { message: "timeout" } }
  );

  if (error || !data) {
    return { reviews: [], source: "fallback" };
  }

  const visible = (data as unknown as WatchReviewWithWatch[]).filter(
    isReviewPubliclyVisible
  );

  return {
    reviews: visible,
    source: "supabase",
  };
}

export async function getDailyPoll(
  currentUserId: string | null,
  pollOptions?: { skipCookie?: boolean }
): Promise<DailyPollData | null> {
  const [{ settings }, { watches }] = await Promise.all([
    getSiteSettings(),
    getPublishedWatches(),
  ]);

  if (watches.length < 2) {
    return null;
  }

  const byId = new Map(watches.map((w) => [w.id, w]));
  const storedPoll = settings.pro_guide_settings?.daily_poll;
  const configuredAId =
    settings.daily_poll_watch_a_id ?? storedPoll?.watch_a_id ?? null;
  const configuredBId =
    settings.daily_poll_watch_b_id ?? storedPoll?.watch_b_id ?? null;

  const fallbackA =
    watches.find((w) => w.slug === "seiko-5-sports-srpd") ?? watches[0]!;
  const fallbackB =
    watches.find(
      (w) => w.slug === "tissot-prx-powermatic-80" && w.id !== fallbackA.id
    ) ?? watches.find((w) => w.id !== fallbackA.id)!;

  const watchA = (configuredAId ? byId.get(configuredAId) : null) ?? fallbackA;
  const watchB =
    (configuredBId && configuredBId !== watchA.id
      ? byId.get(configuredBId)
      : null) ??
    (fallbackB.id !== watchA.id
      ? fallbackB
      : watches.find((w) => w.id !== watchA.id)!);

  const pollDate = getIstDateKey();
  const question =
    settings.daily_poll_question?.trim() ||
    storedPoll?.question?.trim() ||
    "Which timepiece earns your wrist today?";

  const cookieVotedWatchId = pollOptions?.skipCookie
    ? null
    : await getVotedWatchFromCookie(pollDate);

  const client = await getReadableClient();
  if (!client) {
    const { options, totalVotes } = buildDailyPollOptions(watchA, watchB, []);
    return {
      pollDate,
      question,
      options,
      totalVotes,
      votedWatchId: cookieVotedWatchId,
      source: "fallback",
    };
  }

  const { data: voteRows, error } = await withSupabaseTimeout(
    client
      .from("daily_watch_votes")
      .select("watch_id, user_id")
      .eq("poll_date", pollDate),
    { data: null, error: { message: "timeout" } }
  );

  if (error || !voteRows) {
    const { options, totalVotes } = buildDailyPollOptions(watchA, watchB, []);
    return {
      pollDate,
      question,
      options,
      totalVotes,
      votedWatchId: cookieVotedWatchId,
      source: "fallback",
    };
  }

  const { options, totalVotes } = buildDailyPollOptions(
    watchA,
    watchB,
    voteRows as Array<{ watch_id: string }>
  );
  const existingUserVote = currentUserId
    ? (voteRows as Array<{ watch_id: string; user_id: string | null }>).find(
        (v) => v.user_id === currentUserId
      )
    : undefined;

  return {
    pollDate,
    question,
    options,
    totalVotes,
    votedWatchId: existingUserVote?.watch_id ?? cookieVotedWatchId,
    source: "supabase",
  };
}
