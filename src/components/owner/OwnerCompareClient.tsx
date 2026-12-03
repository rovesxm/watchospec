"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  Select,
  Tabs,
} from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import {
  SPECOSCORE_CATEGORIES,
  computeSpecoScore,
  extractSpecoScoreInputs,
  type SpecoScoreCategoryKey,
} from "@/lib/domain/specoscore";
import type {
  SavedComparison,
  SpecoScoreRecord,
  SpecoScoreWeights,
} from "@/types/database";

interface WatchOption {
  id: string;
  name: string;
  brandName: string;
  specoscore: SpecoScoreRecord | null;
}

export function OwnerCompareClient({
  watches,
  initialWeights,
  trending,
}: {
  watches: WatchOption[];
  initialWeights: SpecoScoreWeights;
  trending: SavedComparison[];
}) {
  const router = useRouter();
  const { pushToast } = useToast();

  // Tab 1: Watch SpecoScore Editor
  const [selectedWatchId, setSelectedWatchId] = React.useState(
    watches[0]?.id ?? ""
  );
  const currentWatch = watches.find((w) => w.id === selectedWatchId);
  const [scores, setScores] = React.useState<
    Record<SpecoScoreCategoryKey, string>
  >(() => {
    const initial = extractSpecoScoreInputs(currentWatch?.specoscore);
    return Object.fromEntries(
      SPECOSCORE_CATEGORIES.map((c) => [
        c.key,
        initial[c.key] !== null && initial[c.key] !== undefined
          ? String(initial[c.key])
          : "",
      ])
    ) as Record<SpecoScoreCategoryKey, string>;
  });
  const [overrideScore, setOverrideScore] = React.useState(
    currentWatch?.specoscore?.owner_override_score !== null &&
      currentWatch?.specoscore?.owner_override_score !== undefined
      ? String(currentWatch.specoscore.owner_override_score)
      : ""
  );
  const [explanation, setExplanation] = React.useState(
    currentWatch?.specoscore?.explanation ?? ""
  );
  const [savingScore, setSavingScore] = React.useState(false);

  React.useEffect(() => {
    const w = watches.find((item) => item.id === selectedWatchId);
    const initial = extractSpecoScoreInputs(w?.specoscore);
    setScores(
      Object.fromEntries(
        SPECOSCORE_CATEGORIES.map((c) => [
          c.key,
          initial[c.key] !== null && initial[c.key] !== undefined
            ? String(initial[c.key])
            : "",
        ])
      ) as Record<SpecoScoreCategoryKey, string>
    );
    setOverrideScore(
      w?.specoscore?.owner_override_score !== null &&
        w?.specoscore?.owner_override_score !== undefined
        ? String(w.specoscore.owner_override_score)
        : ""
    );
    setExplanation(w?.specoscore?.explanation ?? "");
  }, [selectedWatchId, watches]);

  // Tab 2: Weights
  const [weights, setWeights] = React.useState<SpecoScoreWeights>(initialWeights);
  const [savingWeights, setSavingWeights] = React.useState(false);
  const weightSum = Object.values(weights).reduce((acc, v) => acc + v, 0);

  // Tab 3: Trending Comparisons
  const [trendTitle, setTrendTitle] = React.useState("");
  const [trendWatch1, setTrendWatch1] = React.useState(watches[0]?.id ?? "");
  const [trendWatch2, setTrendWatch2] = React.useState(watches[1]?.id ?? "");
  const [savingTrend, setSavingTrend] = React.useState(false);

  const previewScore = computeSpecoScore(
    Object.fromEntries(
      SPECOSCORE_CATEGORIES.map((c) => [
        c.key,
        scores[c.key] === "" ? null : Number(scores[c.key]),
      ])
    ),
    weights,
    overrideScore === "" ? null : Number(overrideScore)
  );

  const handleSaveSpecoScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWatchId) return;
    setSavingScore(true);
    try {
      const payload = {
        watch_id: selectedWatchId,
        ...Object.fromEntries(
          SPECOSCORE_CATEGORIES.map((c) => [
            c.key,
            scores[c.key] === "" ? null : Number(scores[c.key]),
          ])
        ),
        owner_override_score: overrideScore === "" ? null : Number(overrideScore),
        explanation,
      };
      const res = await fetch("/api/owner/specoscore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Could not save SpecoScore.", "danger");
        return;
      }
      pushToast("SpecoScore saved.", "success");
      router.refresh();
    } finally {
      setSavingScore(false);
    }
  };

  const handleSaveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWeights(true);
    try {
      const res = await fetch("/api/owner/specoscore/weights", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(weights),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to update weights.", "danger");
        return;
      }
      pushToast("SpecoScore weights updated and scores recalculated.", "success");
      router.refresh();
    } finally {
      setSavingWeights(false);
    }
  };

  const handleCreateTrending = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trendWatch1 || !trendWatch2 || trendWatch1 === trendWatch2) {
      pushToast("Pick two distinct watches.", "warning");
      return;
    }
    setSavingTrend(true);
    try {
      const res = await fetch("/api/owner/trending-comparisons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trendTitle,
          watch_ids: [trendWatch1, trendWatch2],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to create trending comparison.", "danger");
        return;
      }
      pushToast("Trending comparison added.", "success");
      setTrendTitle("");
      router.refresh();
    } finally {
      setSavingTrend(false);
    }
  };

  const handleDeleteTrending = async (id: string) => {
    const res = await fetch("/api/owner/trending-comparisons", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      pushToast("Trending comparison removed.", "info");
      router.refresh();
    }
  };

  const watchSelectOptions = watches.map((w) => ({
    value: w.id,
    label: `${w.brandName} ${w.name}`,
  }));

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
          Comparison &amp; SpecoScore Console
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Score watches across the 9 SpecoScore categories, adjust weights, and
          curate homepage Trending Comparisons.
        </p>
      </div>

      <Tabs
        tabs={[
          {
            id: "scores",
            label: "Watch SpecoScores",
            content:
              watches.length === 0 ? (
                <Alert variant="info">
                  Add watches in Watches &amp; CSV before assigning SpecoScores.
                </Alert>
              ) : (
                <form onSubmit={handleSaveSpecoScore} className="space-y-6">
                  <Card variant="surface" className="p-6 space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="flex-1 min-w-[240px]">
                        <Select
                          label="Select Watch"
                          value={selectedWatchId}
                          onChange={(e) => setSelectedWatchId(e.target.value)}
                          options={watchSelectOptions}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        {previewScore.isIncomplete ? (
                          <Badge variant="warning">
                            Incomplete ({previewScore.scoredCount}/9)
                          </Badge>
                        ) : (
                          <Badge variant="deep" className="tabular-nums">
                            Total: {previewScore.effectiveScore} / 100
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {SPECOSCORE_CATEGORIES.map((cat) => (
                        <Input
                          key={cat.key}
                          label={`${cat.label} (${weights[cat.key]}%)`}
                          type="number"
                          min={0}
                          max={100}
                          placeholder="0–100 or blank"
                          value={scores[cat.key]}
                          onChange={(e) =>
                            setScores((prev) => ({
                              ...prev,
                              [cat.key]: e.target.value,
                            }))
                          }
                        />
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[var(--border-hairline)] pt-4">
                      <Input
                        label="Owner Override Score (optional, 0–100)"
                        type="number"
                        step="0.1"
                        min={0}
                        max={100}
                        value={overrideScore}
                        onChange={(e) => setOverrideScore(e.target.value)}
                      />
                      <Input
                        label="Score Explanation"
                        value={explanation}
                        onChange={(e) => setExplanation(e.target.value)}
                        placeholder="Why this score was awarded..."
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      loading={savingScore}
                    >
                      Save SpecoScore
                    </Button>
                  </Card>
                </form>
              ),
          },
          {
            id: "weights",
            label: "Category Weights",
            content: (
              <form onSubmit={handleSaveWeights} className="space-y-4">
                <Card variant="surface" className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[var(--text-secondary)]">
                      Weights must total exactly <strong>100%</strong>.
                    </p>
                    <Badge variant={weightSum === 100 ? "success" : "danger"}>
                      Sum: {weightSum}%
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {SPECOSCORE_CATEGORIES.map((cat) => (
                      <Input
                        key={cat.key}
                        label={cat.label}
                        type="number"
                        min={0}
                        max={100}
                        value={weights[cat.key]}
                        onChange={(e) =>
                          setWeights((prev) => ({
                            ...prev,
                            [cat.key]: Number(e.target.value || 0),
                          }))
                        }
                      />
                    ))}
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    loading={savingWeights}
                    disabled={weightSum !== 100}
                  >
                    Save Weights &amp; Recalculate
                  </Button>
                </Card>
              </form>
            ),
          },
          {
            id: "trending",
            label: `Trending Comparisons (${trending.length})`,
            content: (
              <div className="space-y-6">
                {watches.length >= 2 ? (
                  <form onSubmit={handleCreateTrending}>
                    <Card variant="surface" className="p-6 space-y-4">
                      <h2 className="font-editorial text-lg">
                        Pin New Trending Comparison
                      </h2>
                      <Input
                        label="Comparison Title"
                        value={trendTitle}
                        onChange={(e) => setTrendTitle(e.target.value)}
                        placeholder="Seiko 5 Sports vs Tissot PRX"
                        required
                      />
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Select
                          label="Watch 1"
                          value={trendWatch1}
                          onChange={(e) => setTrendWatch1(e.target.value)}
                          options={watchSelectOptions}
                        />
                        <Select
                          label="Watch 2"
                          value={trendWatch2}
                          onChange={(e) => setTrendWatch2(e.target.value)}
                          options={watchSelectOptions}
                        />
                      </div>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        loading={savingTrend}
                      >
                        <Plus className="h-4 w-4" /> Pin to Trending
                      </Button>
                    </Card>
                  </form>
                ) : (
                  <Alert variant="info">
                    Publish at least 2 watches to curate Trending Comparisons.
                  </Alert>
                )}

                {trending.length > 0 && (
                  <DataTable
                    headers={["Title", "Watches", "Actions"]}
                    rows={trending.map((t) => [
                      <span key={t.id} className="font-medium">
                        {t.title || t.share_slug}
                      </span>,
                      `${t.watch_ids.length} watches`,
                      <Button
                        key={`${t.id}-del`}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteTrending(t.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                      </Button>,
                    ])}
                  />
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
