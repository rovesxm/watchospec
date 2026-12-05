"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { Alert, Badge, Button, Card, Input } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { computeReviewSummary, isReviewPubliclyVisible } from "@/lib/domain/editorial";
import { formatIndianDate } from "@/lib/domain/format";
import type { WatchReview } from "@/types/database";

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 text-[var(--accent-color)]"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3.5 w-3.5 ${
            star <= rating ? "fill-current" : "opacity-25"
          }`}
        />
      ))}
    </span>
  );
}

export function WatchReviewsSection({
  watchId,
  watchSlug,
  initialReviews,
  currentUserId,
  isSignedIn,
}: {
  watchId: string;
  watchSlug: string;
  initialReviews: WatchReview[];
  currentUserId: string | null;
  isSignedIn: boolean;
}) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [reviews, setReviews] = React.useState<WatchReview[]>(initialReviews);
  const existingMine = React.useMemo(
    () => reviews.find((r) => currentUserId && r.user_id === currentUserId) ?? null,
    [reviews, currentUserId]
  );

  const [rating, setRating] = React.useState<number>(existingMine?.rating ?? 5);
  const [title, setTitle] = React.useState<string>(existingMine?.title ?? "");
  const [body, setBody] = React.useState<string>(
    existingMine?.body ?? existingMine?.comment ?? ""
  );
  const [submitting, setSubmitting] = React.useState(false);

  const summary = computeReviewSummary(reviews);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          watch_id: watchId,
          rating,
          title,
          body,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to submit review.", "danger");
        return;
      }

      const saved = data.review as WatchReview;
      setReviews((prev) => {
        const withoutMine = prev.filter((r) => r.user_id !== saved.user_id);
        return [saved, ...withoutMine];
      });
      pushToast(
        existingMine ? "Your review has been updated." : "Review published.",
        "success"
      );
      router.refresh();
    } catch {
      pushToast("Network error while submitting review.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <p className="editorial-kicker">Collector Feedback</p>
          <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
            Owner &amp; User Reviews
          </h2>
        </div>

        <div className="text-right">
          {summary.averageRating !== null ? (
            <div className="flex items-center gap-2">
              <StarDisplay rating={Math.round(summary.averageRating)} />
              <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                {summary.averageRating} / 5
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                ({summary.totalCount}{" "}
                {summary.totalCount === 1 ? "review" : "reviews"})
              </span>
            </div>
          ) : (
            <span className="text-xs text-[var(--text-secondary)]">
              No reviews yet
            </span>
          )}
        </div>
      </div>

      {/* Review Composer */}
      <Card variant="surface" className="p-5 sm:p-6">
        {isSignedIn ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {existingMine ? "Update your review" : "Write a review"}
              </p>
              <div className="flex items-center gap-1" role="group" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`${value} star${value > 1 ? "s" : ""}`}
                    className="p-1 text-[var(--accent-color)] transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        value <= rating ? "fill-current" : "opacity-25"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                  {rating} / 5
                </span>
              </div>
            </div>

            <Input
              label="Headline (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Great daily beater after 6 months on wrist"
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-primary)]">
                Your Review
              </label>
              <textarea
                rows={3}
                required
                minLength={5}
                maxLength={1200}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share accuracy, bracelet comfort, lume, or wrist fit notes..."
                className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-color)] focus:outline-none"
              />
            </div>

            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              {existingMine ? "Update Review" : "Post Review"}
            </Button>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Sign in with your account to rate this watch (1–5 stars) and share
              wrist impressions.
            </p>
            <Link
              href={`/login?next=/watches/${watchSlug}`}
              className="inline-flex items-center rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-color)]"
            >
              Sign in to review
            </Link>
          </div>
        )}
      </Card>

      {/* Review List */}
      {reviews.length === 0 ? (
        <Alert variant="info">
          Be the first collector to review this watch once you sign in.
        </Alert>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <Card key={review.id} variant="surface" className="p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StarDisplay rating={review.rating} />
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {review.reviewer_name ||
                      (currentUserId === review.user_id
                        ? "You"
                        : "Verified Collector")}
                  </span>
                  {currentUserId === review.user_id && (
                    <Badge variant="success">Your Review</Badge>
                  )}
                  {!isReviewPubliclyVisible(review) && (
                    <Badge variant="warning">
                      {review.status ?? "Pending approval"}
                    </Badge>
                  )}
                </div>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  {formatIndianDate(review.created_at.slice(0, 10))}
                </span>
              </div>
              {review.title && (
                <p className="font-editorial text-base text-[var(--text-primary)]">
                  {review.title}
                </p>
              )}
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {review.body ?? review.comment}
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
