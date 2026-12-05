"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Vote } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { formatINR } from "@/lib/domain/format";
import type { DailyPollData } from "@/types/database";

export function DailyVoteBox({
  initialPoll,
}: {
  initialPoll: DailyPollData | null;
}) {
  const { pushToast } = useToast();
  const [poll, setPoll] = React.useState<DailyPollData | null>(initialPoll);
  const [submittingWatchId, setSubmittingWatchId] = React.useState<string | null>(
    null
  );
  const [authPrompt, setAuthPrompt] = React.useState(false);

  React.useEffect(() => {
    setPoll(initialPoll);
  }, [initialPoll]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/votes/daily", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { poll?: DailyPollData | null } | null) => {
        if (!active || !data?.poll) return;
        setPoll(data.poll);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!poll || poll.options.length < 2) {
    return (
      <Card
        variant="surface"
        className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="editorial-kicker">04 · Daily Watch Vote</span>
            <Vote className="h-4 w-4 text-[var(--accent-text)]" />
          </div>
          <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
            Daily Collector Head-to-Head
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Publish at least two watches in the catalogue and pick your daily
            pair inside <code>/owner/editorial</code> to open today&apos;s Daily
            Watch Vote poll.
          </p>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4 text-xs">
          <span className="text-[var(--text-secondary)]">
            Waiting for 2 published watches
          </span>
          <Link
            href="/owner/editorial"
            className="font-medium text-[var(--accent-text)] underline underline-offset-4"
          >
            Configure Poll →
          </Link>
        </div>
      </Card>
    );
  }

  const handleVote = async (watchId: string) => {
    if (poll.votedWatchId || submittingWatchId) return;
    setSubmittingWatchId(watchId);
    setAuthPrompt(false);
    try {
      const res = await fetch("/api/votes/daily", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ watch_id: watchId }),
      });
      const data = await res.json();
      if (data.poll) {
        setPoll(data.poll as DailyPollData);
      }
      if (!res.ok) {
        if (res.status === 401 || data.requiresAuth) {
          setAuthPrompt(true);
        }
        pushToast(data.error ?? "Could not submit vote.", "warning");
        return;
      }
      pushToast("Vote recorded for today's Daily Watch Poll.", "success");
    } catch {
      pushToast("Network error while casting vote.", "danger");
    } finally {
      setSubmittingWatchId(null);
    }
  };

  return (
    <Card
      variant="surface"
      className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="editorial-kicker">04 · Daily Watch Vote</span>
          <div className="flex items-center gap-2">
            {poll.source === "fallback" && <Badge variant="sample">Sample</Badge>}
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <Vote className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              {poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"} · IST{" "}
              {poll.pollDate}
            </span>
          </div>
        </div>
        <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
          {poll.question}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {poll.options.map((opt) => {
          const isVoted = poll.votedWatchId === opt.watch.id;
          const showBars = Boolean(poll.votedWatchId) || poll.totalVotes > 0;

          return (
            <div
              key={opt.watch.id}
              className={`flex flex-col justify-between rounded-[6px] border p-4 transition-opacity duration-150 ease-out ${
                isVoted
                  ? "border-[var(--status-success)] bg-[var(--status-success-bg)]/40"
                  : "border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40"
              }`}
            >
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {opt.watch.brand.name}
                </p>
                <Link
                  href={`/watches/${opt.watch.slug}`}
                  className="block font-editorial text-lg text-[var(--text-primary)] hover:underline underline-offset-4"
                >
                  {opt.watch.name}
                </Link>
                <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {opt.watch.price_inr !== null
                    ? formatINR(opt.watch.price_inr)
                    : "Price N/A"}
                  {opt.watch.case_diameter_mm
                    ? ` · ${opt.watch.case_diameter_mm} mm`
                    : ""}
                </p>
              </div>

              <div className="mt-4 space-y-2.5">
                {showBars && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] tabular-nums">
                      <span className="font-medium text-[var(--text-primary)]">
                        {opt.percent}%
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        {opt.votes} {opt.votes === 1 ? "vote" : "votes"}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
                      <div
                        className="h-full w-full origin-left rounded-full bg-[var(--brand-deep)] transition-transform duration-200 ease-out"
                        style={{
                          transform: `scaleX(${Math.max(0, Math.min(1, opt.percent / 100))})`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {poll.votedWatchId ? (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]">
                    {isVoted ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Your pick today
                      </>
                    ) : (
                      <span className="text-[var(--text-secondary)] font-normal">
                        Vote recorded
                      </span>
                    )}
                  </div>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    loading={submittingWatchId === opt.watch.id}
                    disabled={Boolean(submittingWatchId)}
                    onClick={() => handleVote(opt.watch.id)}
                  >
                    Vote for {opt.watch.brand.name}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-secondary)]">
        <span>
          One vote per IST day, saved in Supabase <code>daily_watch_votes</code>.
        </span>
        {authPrompt && (
          <Link
            href="/login?next=/"
            className="font-semibold text-[var(--accent-text)] underline underline-offset-4"
          >
            Sign in to vote →
          </Link>
        )}
      </div>
    </Card>
  );
}
