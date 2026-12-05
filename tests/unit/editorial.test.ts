import { describe, expect, it } from "vitest";
import { FALLBACK_WATCHES } from "@/lib/data/catalogue";
import {
  buildDailyPollOptions,
  computeReviewSummary,
  getIstDateKey,
} from "@/lib/domain/editorial";
import {
  dailyPollConfigSchema,
  dailyVoteSchema,
  editorialAwardSchema,
  watchReviewSchema,
} from "@/lib/validation/editorial";

describe("Phase 5 Editorial domain helpers", () => {
  it("formats IST calendar date key correctly", () => {
    const key = getIstDateKey(new Date("2026-12-04T20:00:00Z"));
    expect(key).toBe("2026-12-05");
  });

  it("computes Daily Watch Poll counts and percentages summing to 100", () => {
    const watchA = FALLBACK_WATCHES[0]!;
    const watchB = FALLBACK_WATCHES[1]!;

    const empty = buildDailyPollOptions(watchA, watchB, []);
    expect(empty.totalVotes).toBe(0);
    expect(empty.options[0]?.percent).toBe(0);
    expect(empty.options[1]?.percent).toBe(0);

    const tallied = buildDailyPollOptions(watchA, watchB, [
      { watch_id: watchA.id },
      { watch_id: watchA.id },
      { watch_id: watchB.id },
    ]);
    expect(tallied.totalVotes).toBe(3);
    expect(tallied.options[0]?.votes).toBe(2);
    expect(tallied.options[1]?.votes).toBe(1);
    expect(tallied.options[0]!.percent + tallied.options[1]!.percent).toBe(100);
  });

  it("only includes approved/visible reviews and never fabricates average when empty", () => {
    expect(computeReviewSummary([])).toEqual({
      averageRating: null,
      totalCount: 0,
    });

    const summary = computeReviewSummary([
      { rating: 5, status: "approved", is_hidden: false },
      { rating: 4, status: "approved", is_hidden: false },
      { rating: 1, status: "pending", is_hidden: false },
      { rating: 1, status: "rejected", is_hidden: false },
    ]);
    expect(summary).toEqual({ averageRating: 4.5, totalCount: 2 });
  });
});

describe("Phase 5 Zod validation schemas", () => {
  it("validates editorial award creation payload matching Supabase editorial_awards", () => {
    const ok = editorialAwardSchema.safeParse({
      watch_id: FALLBACK_WATCHES[0]!.id,
      badge_label: "Editor's Choice",
      category: "Everyday Diver",
      is_active: true,
    });
    expect(ok.success).toBe(true);

    const bad = editorialAwardSchema.safeParse({
      watch_id: "not-a-uuid",
      badge_label: "A",
    });
    expect(bad.success).toBe(false);
  });

  it("validates 1-5 star review bounds using body field", () => {
    const ok = watchReviewSchema.safeParse({
      watch_id: FALLBACK_WATCHES[0]!.id,
      rating: 5,
      title: "Solid automatic",
      body: "Great lume and reliable daily timekeeping.",
    });
    expect(ok.success).toBe(true);

    const badRating = watchReviewSchema.safeParse({
      watch_id: FALLBACK_WATCHES[0]!.id,
      rating: 6,
      body: "Too many stars",
    });
    expect(badRating.success).toBe(false);
  });

  it("rejects Daily Watch Poll choosing the same watch twice", () => {
    const id = FALLBACK_WATCHES[0]!.id;
    const dup = dailyPollConfigSchema.safeParse({
      daily_poll_question: "Which timepiece wins today?",
      daily_poll_watch_a_id: id,
      daily_poll_watch_b_id: id,
    });
    expect(dup.success).toBe(false);

    const ok = dailyPollConfigSchema.safeParse({
      daily_poll_question: "Which timepiece wins today?",
      daily_poll_watch_a_id: FALLBACK_WATCHES[0]!.id,
      daily_poll_watch_b_id: FALLBACK_WATCHES[1]!.id,
    });
    expect(ok.success).toBe(true);

    expect(
      dailyVoteSchema.safeParse({ watch_id: FALLBACK_WATCHES[0]!.id }).success
    ).toBe(true);
  });
});
