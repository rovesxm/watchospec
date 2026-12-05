import type { DailyPollOption, WatchReview, WatchWithRelations } from "@/types/database";

/**
 * Returns the YYYY-MM-DD date string in Asia/Kolkata (IST).
 */
export function getIstDateKey(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

/**
 * Computes vote counts and clean percentages for the 2-watch Daily Poll.
 */
export function buildDailyPollOptions(
  watchA: WatchWithRelations,
  watchB: WatchWithRelations,
  votes: Array<{ watch_id: string }>
): { options: DailyPollOption[]; totalVotes: number } {
  const countA = votes.filter((v) => v.watch_id === watchA.id).length;
  const countB = votes.filter((v) => v.watch_id === watchB.id).length;
  const totalVotes = countA + countB;

  const pctA = totalVotes > 0 ? Math.round((countA / totalVotes) * 100) : 0;
  const pctB = totalVotes > 0 ? 100 - pctA : 0;

  return {
    totalVotes,
    options: [
      { watch: watchA, votes: countA, percent: pctA },
      { watch: watchB, votes: countB, percent: pctB },
    ],
  };
}

export function isReviewPubliclyVisible(
  review: Pick<WatchReview, "status" | "is_hidden">
): boolean {
  if (review.is_hidden) return false;
  if (!review.status) return true;
  return review.status === "approved" || review.status === "published";
}

/**
 * Computes average star rating across approved/visible reviews. Returns null when empty.
 */
export function computeReviewSummary(
  reviews: Pick<WatchReview, "rating" | "status" | "is_hidden">[]
): { averageRating: number | null; totalCount: number } {
  const visible = reviews.filter(isReviewPubliclyVisible);
  if (visible.length === 0) {
    return { averageRating: null, totalCount: 0 };
  }
  const sum = visible.reduce((acc, r) => acc + r.rating, 0);
  return {
    averageRating: Math.round((sum / visible.length) * 10) / 10,
    totalCount: visible.length,
  };
}
