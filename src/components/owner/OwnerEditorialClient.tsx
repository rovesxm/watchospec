"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, EyeOff, Star, Trash2, Vote } from "lucide-react";
import { Alert, Badge, Button, Card, Input, Select } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import type { EditorialAward, WatchReviewWithWatch } from "@/types/database";

interface WatchOption {
  id: string;
  name: string;
  brandName: string;
}

interface AwardRow extends EditorialAward {
  watch?: {
    id: string;
    name: string;
    slug: string;
    brand?: { name: string } | null;
  } | null;
}

const BADGE_PRESETS = [
  "Editor's Choice",
  "Best Value",
  "Best Design",
  "Budget King",
  "Best Automatic",
  "Collector's Pick",
];

export function OwnerEditorialClient({
  watches,
  awards: initialAwards,
  reviews: initialReviews,
  initialPoll,
  todayVoteSummary,
}: {
  watches: WatchOption[];
  awards: AwardRow[];
  reviews: WatchReviewWithWatch[];
  initialPoll: {
    question: string;
    watchAId: string;
    watchBId: string;
  };
  todayVoteSummary: { pollDate: string; totalVotes: number };
}) {
  const router = useRouter();
  const { pushToast } = useToast();

  // Poll form state
  const [pollQuestion, setPollQuestion] = React.useState(initialPoll.question);
  const [watchAId, setWatchAId] = React.useState(
    initialPoll.watchAId || watches[0]?.id || ""
  );
  const [watchBId, setWatchBId] = React.useState(
    initialPoll.watchBId || watches[1]?.id || watches[0]?.id || ""
  );
  const [savingPoll, setSavingPoll] = React.useState(false);

  // Award form state
  const [awards, setAwards] = React.useState(initialAwards);
  const [awardWatchId, setAwardWatchId] = React.useState(watches[0]?.id ?? "");
  const [badgeLabel, setBadgeLabel] = React.useState("Editor's Choice");
  const [awardCategory, setAwardCategory] = React.useState("");
  const [savingAward, setSavingAward] = React.useState(false);

  // Review moderation state
  const [reviews, setReviews] = React.useState(initialReviews);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const watchOptions = watches.map((w) => ({
    value: w.id,
    label: `${w.brandName} ${w.name}`,
  }));

  const handleSavePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPoll(true);
    try {
      const res = await fetch("/api/owner/editorial/poll", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          daily_poll_question: pollQuestion,
          daily_poll_watch_a_id: watchAId,
          daily_poll_watch_b_id: watchBId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to update Daily Poll.", "danger");
        return;
      }
      pushToast("Today's Daily Watch Poll updated.", "success");
      router.refresh();
    } finally {
      setSavingPoll(false);
    }
  };

  const handleCreateAward = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAward(true);
    try {
      const res = await fetch("/api/owner/editorial/awards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          watch_id: awardWatchId,
          badge_label: badgeLabel,
          category: awardCategory,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to create badge.", "danger");
        return;
      }
      setAwards((prev) => [data.award as AwardRow, ...prev]);
      setAwardCategory("");
      pushToast("Editorial award badge assigned.", "success");
      router.refresh();
    } finally {
      setSavingAward(false);
    }
  };

  const handleToggleAward = async (award: AwardRow) => {
    setBusyId(award.id);
    try {
      const res = await fetch(`/api/owner/editorial/awards/${award.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !award.is_active }),
      });
      if (!res.ok) {
        const data = await res.json();
        pushToast(data.error ?? "Failed to update badge.", "danger");
        return;
      }
      setAwards((prev) =>
        prev.map((a) =>
          a.id === award.id ? { ...a, is_active: !award.is_active } : a
        )
      );
      pushToast("Badge visibility updated.", "success");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteAward = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/owner/editorial/awards/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        pushToast(data.error ?? "Failed to delete badge.", "danger");
        return;
      }
      setAwards((prev) => prev.filter((a) => a.id !== id));
      pushToast("Editorial award removed.", "success");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleSetReviewStatus = async (
    review: WatchReviewWithWatch,
    nextStatus: "approved" | "rejected"
  ) => {
    setBusyId(review.id);
    try {
      const res = await fetch(`/api/owner/editorial/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json();
        pushToast(data.error ?? "Failed to update review status.", "danger");
        return;
      }
      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, status: nextStatus } : r))
      );
      pushToast(
        nextStatus === "approved" ? "Review approved." : "Review hidden.",
        "success"
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReview = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/owner/editorial/reviews/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        pushToast(data.error ?? "Failed to delete review.", "danger");
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== id));
      pushToast("Review deleted permanently.", "success");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {watches.length === 0 && (
        <Alert variant="warning" title="No watches in Supabase database yet">
          Go to{" "}
          <Link
            href="/owner/watches"
            className="font-semibold underline underline-offset-4"
          >
            Watches &amp; CSV
          </Link>{" "}
          to seed sample watches or add watches before assigning badges or
          configuring the Daily Watch Poll.
        </Alert>
      )}

      {/* 1. Daily Watch Poll */}
      <Card variant="surface" className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Vote className="h-4 w-4 text-[var(--accent-text)]" />
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Today&apos;s Daily Watch Vote
            </h2>
          </div>
          <Badge variant="brass">
            {todayVoteSummary.pollDate} · {todayVoteSummary.totalVotes} votes
          </Badge>
        </div>

        {watches.length === 1 && (
          <Alert variant="info">
            You currently have 1 watch in Supabase.{" "}
            <Link
              href="/owner/watches/new"
              className="font-semibold underline underline-offset-4"
            >
              Add a second watch
            </Link>{" "}
            to pick two different watches for the Daily Watch Vote poll.
          </Alert>
        )}

        <form onSubmit={handleSavePoll} className="space-y-4">
          <Input
            label="Poll Question"
            value={pollQuestion}
            onChange={(e) => setPollQuestion(e.target.value)}
            placeholder="Which timepiece earns your wrist today?"
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Watch Option A"
              value={watchAId}
              onChange={(e) => setWatchAId(e.target.value)}
              options={watchOptions}
              disabled={watches.length < 2}
            />
            <Select
              label="Watch Option B"
              value={watchBId}
              onChange={(e) => setWatchBId(e.target.value)}
              options={watchOptions}
              disabled={watches.length < 2}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={savingPoll}
            disabled={watches.length < 2}
          >
            Save Daily Watch Poll
          </Button>
        </form>
      </Card>

      {/* 2. Editorial Award Badges */}
      <Card variant="surface" className="p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-[var(--accent-text)]" />
          <h2 className="font-editorial text-xl text-[var(--text-primary)]">
            Editorial Awards &amp; Badges
          </h2>
        </div>

        <form
          onSubmit={handleCreateAward}
          className="space-y-4 border-b border-[var(--border-hairline)] pb-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Watch"
              value={awardWatchId}
              onChange={(e) => setAwardWatchId(e.target.value)}
              options={watchOptions}
              disabled={watches.length === 0}
            />
            <Input
              label="Badge Label"
              value={badgeLabel}
              onChange={(e) => setBadgeLabel(e.target.value)}
              placeholder="Editor's Choice"
              required
            />
            <Input
              label="Category / Short Note"
              value={awardCategory}
              onChange={(e) => setAwardCategory(e.target.value)}
              placeholder="Everyday Value · Under ₹30,000"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--text-secondary)] mr-1">
              Quick badges:
            </span>
            {BADGE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBadgeLabel(preset)}
                className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-primary)] hover:border-[var(--accent-color)]"
              >
                {preset}
              </button>
            ))}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={savingAward}
            disabled={watches.length === 0}
          >
            Assign Award Badge
          </Button>
        </form>

        {awards.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">
            No editorial award badges assigned in Supabase yet.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)]">
            {awards.map((award) => (
              <div
                key={award.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="brass">{award.badge_label}</Badge>
                    <Badge variant={award.is_active ? "success" : "default"}>
                      {award.is_active ? "Active" : "Hidden"}
                    </Badge>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {award.watch?.brand?.name
                        ? `${award.watch.brand.name} ${award.watch.name}`
                        : award.watch?.name ?? award.watch_id}
                    </span>
                  </div>
                  {award.category && award.category !== award.badge_label && (
                    <p className="text-[var(--text-secondary)]">
                      {award.category}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={busyId === award.id}
                    onClick={() => handleToggleAward(award)}
                  >
                    {award.is_active ? "Hide" : "Show"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={busyId === award.id}
                    onClick={() => handleDeleteAward(award.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 3. User Review Moderation */}
      <Card variant="surface" className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-[var(--accent-text)]" />
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Approve &amp; Manage User Reviews
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            {reviews.length} total
          </span>
        </div>

        {reviews.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">
            No user reviews have been posted yet.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)]">
            {reviews.map((review) => {
              const isApproved =
                review.status === "approved" || review.status === "published";
              return (
                <div
                  key={review.id}
                  className="flex flex-wrap items-start justify-between gap-4 py-3.5 text-xs"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="brass">{review.rating} / 5 ★</Badge>
                      <Badge
                        variant={
                          isApproved
                            ? "success"
                            : review.status === "pending"
                              ? "warning"
                              : "default"
                        }
                      >
                        {review.status ?? "pending"}
                      </Badge>
                      {review.watch && (
                        <span className="font-semibold text-[var(--text-primary)]">
                          {review.watch.brand?.name
                            ? `${review.watch.brand.name} `
                            : ""}
                          {review.watch.name}
                        </span>
                      )}
                    </div>
                    {review.title && (
                      <p className="font-medium text-[var(--text-primary)]">
                        {review.title}
                      </p>
                    )}
                    <p className="text-[var(--text-secondary)]">
                      {review.body}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isApproved ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={busyId === review.id}
                        onClick={() => handleSetReviewStatus(review, "approved")}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                        Approve
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={busyId === review.id}
                        onClick={() => handleSetReviewStatus(review, "rejected")}
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        Hide
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={busyId === review.id}
                      onClick={() => handleDeleteReview(review.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
