"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Check,
  Info,
  Plus,
  Share2,
  X,
} from "lucide-react";
import { Alert, Badge, Button, Card, Select } from "@/components/ui";
import { WatchPlaceholder } from "@/components/watches/WatchPlaceholder";
import { useCompareTray } from "@/components/layout/CompareTrayContext";
import { useToast } from "@/components/ui/Toast";
import { evaluateComparison } from "@/lib/domain/comparison";
import { formatINR, formatIndianDate } from "@/lib/domain/format";
import type { TrendingComparisonView } from "@/lib/data/comparisons";
import type { SpecoScoreWeights, WatchWithRelations } from "@/types/database";

export function CompareClient({
  allWatches,
  initialSlugs,
  trending,
  weights,
  isSignedIn,
  usingFallback,
}: {
  allWatches: WatchWithRelations[];
  initialSlugs: string[];
  trending: TrendingComparisonView[];
  weights: SpecoScoreWeights;
  isSignedIn: boolean;
  usingFallback: boolean;
}) {
  const router = useRouter();
  const { items: trayItems } = useCompareTray();
  const { pushToast } = useToast();

  const watchBySlug = React.useMemo(
    () => new Map(allWatches.map((w) => [w.slug, w])),
    [allWatches]
  );

  // Initialize 3 slots (expandable up to 4) from URL slugs or tray
  const [slotSlugs, setSlotSlugs] = React.useState<string[]>(() => {
    const validInitial = initialSlugs
      .filter((s) => watchBySlug.has(s))
      .slice(0, 4);
    if (validInitial.length >= 2) {
      return validInitial.length === 2
        ? [...validInitial, ""]
        : validInitial;
    }
    return ["", "", ""];
  });

  const [differencesOnly, setDifferencesOnly] = React.useState(false);
  const [activeReasonKey, setActiveReasonKey] = React.useState<string | null>(
    null
  );
  const [saving, setSaving] = React.useState(false);
  const [mobilePairStart, setMobilePairStart] = React.useState(0);

  // Sync URL if user came from Compare Tray with no ?watches= param
  React.useEffect(() => {
    if (initialSlugs.length === 0 && trayItems.length >= 2) {
      const fromTray = trayItems
        .map((t) => t.slug)
        .filter((s) => watchBySlug.has(s))
        .slice(0, 4);
      if (fromTray.length >= 2) {
        setSlotSlugs(fromTray.length === 2 ? [...fromTray, ""] : fromTray);
      }
    }
  }, [initialSlugs.length, trayItems, watchBySlug]);

  const selectedWatches = React.useMemo(() => {
    const seen = new Set<string>();
    const list: WatchWithRelations[] = [];
    for (const slug of slotSlugs) {
      if (!slug || seen.has(slug)) continue;
      const found = watchBySlug.get(slug);
      if (found) {
        seen.add(slug);
        list.push(found);
      }
    }
    return list;
  }, [slotSlugs, watchBySlug]);

  const comparison = React.useMemo(() => {
    if (selectedWatches.length < 2) return null;
    return evaluateComparison(selectedWatches, weights);
  }, [selectedWatches, weights]);

  const syncUrl = (nextSlugs: string[]) => {
    const clean = Array.from(
      new Set(nextSlugs.filter((s) => Boolean(s) && watchBySlug.has(s)))
    ).slice(0, 4);
    if (clean.length > 0) {
      router.replace(`/compare?watches=${clean.join(",")}`, { scroll: false });
    } else {
      router.replace("/compare", { scroll: false });
    }
  };

  const handleSlotChange = (index: number, newSlug: string) => {
    const next = [...slotSlugs];
    next[index] = newSlug;
    setSlotSlugs(next);
    syncUrl(next);
  };

  const handleAddWatchToSlot = (slug: string) => {
    if (slotSlugs.includes(slug)) {
      pushToast("This watch is already in the comparison.", "info");
      return;
    }
    const emptyIdx = slotSlugs.findIndex((s) => s === "");
    let next: string[];
    if (emptyIdx !== -1) {
      next = [...slotSlugs];
      next[emptyIdx] = slug;
    } else if (slotSlugs.length < 4) {
      next = [...slotSlugs, slug];
    } else {
      pushToast("Maximum of 4 watches can be compared at once.", "warning");
      return;
    }
    setSlotSlugs(next);
    syncUrl(next);
  };

  const handleRemoveWatch = (slug: string) => {
    const next = slotSlugs.map((s) => (s === slug ? "" : s));
    setSlotSlugs(next);
    setMobilePairStart(0);
    syncUrl(next);
  };

  const handleAddFourthSlot = () => {
    if (slotSlugs.length < 4) {
      setSlotSlugs([...slotSlugs, ""]);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/compare?watches=${selectedWatches
      .map((w) => w.slug)
      .join(",")}`;
    try {
      await navigator.clipboard.writeText(url);
      pushToast("Comparison URL copied to clipboard.", "success");
    } catch {
      pushToast(url, "info");
    }
  };

  const handleSave = async () => {
    if (!isSignedIn) {
      pushToast("Sign in to save comparisons to your account.", "info");
      return;
    }
    if (selectedWatches.length < 2) return;
    setSaving(true);
    try {
      const res = await fetch("/api/comparisons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: selectedWatches
            .map((w) => `${w.brand.name} ${w.name}`)
            .join(" vs "),
          watch_ids: selectedWatches.map((w) => w.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Could not save comparison.", "danger");
        return;
      }
      pushToast("Comparison saved to your account.", "success");
    } finally {
      setSaving(false);
    }
  };

  const watchOptions = [
    { value: "", label: "Select a watch…" },
    ...allWatches.map((w) => ({
      value: w.slug,
      label: `${w.brand.name} ${w.name}`,
    })),
  ];

  const suggestedWatches = allWatches
    .filter((w) => !selectedWatches.some((sel) => sel.id === w.id))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {usingFallback && (
        <Alert variant="warning" title="Sample Catalogue Mode">
          Comparing starter <strong>SAMPLE DATA</strong> watches. Once Supabase
          is connected, all published owner watches and SpecoScores appear here
          live.
        </Alert>
      )}

      {/* 1. MobileS91-inspired Slot Selector Card */}
      <Card variant="surface" className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Select Watches to Compare (2–4)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Pick models below or load directly from your Compare Tray.
            </p>
          </div>
          {slotSlugs.length < 4 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleAddFourthSlot}
            >
              <Plus className="h-3.5 w-3.5" /> Add 4th Watch Slot
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {slotSlugs.map((slug, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <div className="flex justify-center">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--text-primary)] text-[10px] font-bold text-[var(--bg-primary)]">
                    VS
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <Select
                  aria-label={`Select watch ${idx + 1}`}
                  value={slug}
                  onChange={(e) => handleSlotChange(idx, e.target.value)}
                  options={watchOptions}
                />
              </div>
            </React.Fragment>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--winner-fill)]" />
            <span>
              Green highlight marks the single objective winner; ties &amp;
              subjective dimensions stay neutral.
            </span>
          </div>
          <Button
            variant="primary"
            disabled={selectedWatches.length < 2}
            onClick={() => syncUrl(slotSlugs)}
          >
            Compare Now ({selectedWatches.length} selected)
          </Button>
        </div>

        {/* Suggested Watches Row (91mobiles style) */}
        {suggestedWatches.length > 0 && (
          <div className="border-t border-[var(--border-hairline)] pt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Compare Suggested Watches
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {suggestedWatches.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-3 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                      {w.images[0] ? (
                        <Image
                          src={w.images[0].public_url}
                          alt={w.images[0].alt_text}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <WatchPlaceholder label="" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-[var(--accent-text)] font-semibold">
                        {w.brand.name}
                      </p>
                      <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                        {w.name}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleAddWatchToSlot(w.slug)}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* 2. Side-by-Side Comparison Matrix */}
      {comparison && (
        <section aria-label="Watch Comparison Table" className="space-y-4">
          {/* Controls Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Filter comparison rows"
                className="inline-flex rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setDifferencesOnly(false)}
                  className={`rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors ${
                    !differencesOnly
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  All specs
                </button>
                <button
                  type="button"
                  onClick={() => setDifferencesOnly(true)}
                  className={`rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors ${
                    differencesOnly
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Differences only
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedWatches.length > 2 && (
                <div className="flex items-center gap-1 text-xs md:hidden">
                  <span className="text-[var(--text-secondary)]">Mobile view:</span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setMobilePairStart(
                        (prev) => (prev + 1) % (selectedWatches.length - 1)
                      )
                    }
                  >
                    Swipe pair ({mobilePairStart + 1}–{mobilePairStart + 2})
                  </Button>
                </div>
              )}

              <Button variant="secondary" size="sm" onClick={handleShare}>
                <Share2 className="h-3.5 w-3.5" /> Share URL
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={saving}
                onClick={handleSave}
              >
                <Bookmark className="h-3.5 w-3.5" /> Save
              </Button>
            </div>
          </div>

          {/* Responsive Comparison Table with Sticky Header & Sticky First Column */}
          <div className="overflow-x-auto rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  <th className="sticky left-0 z-20 w-44 min-w-[160px] border-r border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 align-bottom">
                    <p className="editorial-kicker">Specifications</p>
                    <p className="mt-1 text-[11px] font-normal text-[var(--text-secondary)]">
                      Tap or hover a green Best cell to see why it won.
                    </p>
                  </th>
                  {comparison.watches.map((w) => {
                    const img =
                      w.images.find((i) => i.is_primary) ?? w.images[0] ?? null;
                    return (
                      <th
                        key={w.id}
                        className="min-w-[190px] border-r last:border-r-0 border-[var(--border-hairline)] p-4 align-top font-normal"
                      >
                        <div className="flex items-start justify-between gap-2 pb-2">
                          {w.is_sample ? (
                            <Badge variant="sample">Sample</Badge>
                          ) : (
                            <span />
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveWatch(w.slug)}
                            aria-label={`Remove ${w.name}`}
                            className="rounded-[4px] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <Link
                          href={`/watches/${w.slug}`}
                          className="block mx-auto mb-3 relative aspect-[4/5] w-28 overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                        >
                          {img ? (
                            <Image
                              src={img.public_url}
                              alt={img.alt_text}
                              fill
                              sizes="120px"
                              className="object-cover"
                            />
                          ) : (
                            <WatchPlaceholder label="Image pending" />
                          )}
                        </Link>

                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                          {w.brand.name}
                        </p>
                        <Link
                          href={`/watches/${w.slug}`}
                          className="mt-0.5 block font-editorial text-base font-medium text-[var(--text-primary)] hover:underline underline-offset-4"
                        >
                          {w.name}
                        </Link>
                        <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                          {w.price_inr !== null
                            ? formatINR(w.price_inr)
                            : "Not available"}
                        </p>
                        {w.price_as_of && (
                          <p className="text-[10px] text-[var(--text-secondary)]">
                            as of {formatIndianDate(w.price_as_of)}
                          </p>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody>
                {comparison.groups.map((group) => {
                  const visibleRows = differencesOnly
                    ? group.rows.filter((r) => r.hasDifference)
                    : group.rows;

                  if (visibleRows.length === 0) return null;

                  return (
                    <React.Fragment key={group.name}>
                      <tr>
                        <th
                          colSpan={comparison.watches.length + 1}
                          className="border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]"
                        >
                          {group.name}
                        </th>
                      </tr>

                      {visibleRows.map((row) => (
                        <tr
                          key={row.key}
                          className="border-b border-[var(--border-hairline)] last:border-b-0"
                        >
                          <th className="sticky left-0 z-10 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
                            <div className="flex items-center justify-between gap-2">
                              <span>{row.label}</span>
                              {row.isObjective && (
                                <span
                                  title="Objective specification"
                                  className="text-[10px] uppercase tracking-wider text-[var(--accent-text)]"
                                >
                                  Obj
                                </span>
                              )}
                            </div>
                          </th>

                          {row.cells.map((cell, cIdx) => {
                            const reasonId = `${row.key}-${cIdx}`;
                            const isReasonVisible = activeReasonKey === reasonId;

                            return (
                              <td
                                key={cell.watchId}
                                title={cell.reason ?? undefined}
                                onClick={() => {
                                  if (cell.reason) {
                                    setActiveReasonKey((prev) =>
                                      prev === reasonId ? null : reasonId
                                    );
                                  }
                                }}
                                className={`relative border-r last:border-r-0 border-[var(--border-hairline)] px-4 py-3 text-xs align-top transition-colors ${
                                  cell.isWinner
                                    ? "bg-[var(--winner-tint)] text-[var(--winner-text)] cursor-pointer"
                                    : "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span
                                    className={
                                      cell.displayValue === "Not available"
                                        ? "text-[var(--text-secondary)]"
                                        : "font-medium"
                                    }
                                  >
                                    {cell.displayValue}
                                  </span>

                                  {cell.isWinner && (
                                    <Badge variant="winner" className="shrink-0">
                                      <Check className="h-3 w-3" /> Best
                                    </Badge>
                                  )}
                                </div>

                                {cell.isWinner && cell.barPercent !== null && (
                                  <div
                                    aria-hidden="true"
                                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
                                  >
                                    <div
                                      className="h-full rounded-full bg-[var(--winner-fill)]"
                                      style={{ width: `${cell.barPercent}%` }}
                                    />
                                  </div>
                                )}

                                {cell.isWinner && cell.reason && (
                                  <p
                                    className={`mt-1.5 flex items-center gap-1 text-[11px] opacity-90 ${
                                      isReasonVisible ? "block" : "hidden sm:flex"
                                    }`}
                                  >
                                    <Info className="h-3 w-3 shrink-0" />
                                    <span>{cell.reason}</span>
                                  </p>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 3. Popular / Trending Comparisons */}
      {trending.length > 0 && (
        <section className="space-y-4 border-t border-[var(--border-hairline)] pt-8">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="editorial-kicker">Curated Matchups</p>
              <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
                Popular Comparisons
              </h2>
            </div>
            <Link
              href="/specoscore"
              className="text-xs font-medium text-[var(--accent-text)] underline underline-offset-4"
            >
              How SpecoScore works →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {trending.map((cmp) => (
              <Link
                key={cmp.id}
                href={`/compare?watches=${cmp.shareSlug}`}
                className="flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-color)]"
              >
                <div className="flex items-center justify-between gap-2 pb-3">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {cmp.title}
                  </span>
                  {cmp.isSample && <Badge variant="sample">Sample</Badge>}
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-secondary)]">
                  <span>{cmp.watches.length} models</span>
                  <span className="font-medium text-[var(--accent-text)]">
                    Compare now →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
