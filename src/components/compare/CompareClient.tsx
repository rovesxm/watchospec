"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Check,
  Download,
  ExternalLink,
  Info,
  Plus,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { Alert, Badge, Button, Card, Select } from "@/components/ui";
import { WatchVisualCard } from "@/components/watches/WatchVisualCard";
import { useCompareTray } from "@/components/layout/CompareTrayContext";
import { useToast } from "@/components/ui/Toast";
import {
  WatchAutocompleteCombobox,
  type WatchComboboxSelection,
} from "@/components/compare/WatchAutocompleteCombobox";
import type { LiveExtractedWatchSpecs } from "@/lib/ai/gemini-watch";
import type { CachedWatchOption } from "@/lib/data/live-cache";
import { getPrimaryBuyLinkForWatch } from "@/lib/domain/affiliates";
import { evaluateComparison } from "@/lib/domain/comparison";
import { slugify } from "@/lib/domain/catalogue";
import { formatINR, formatIndianDate } from "@/lib/domain/format";
import type { TrendingComparisonView } from "@/lib/data/comparisons";
import type { SpecoScoreWeights, WatchWithRelations } from "@/types/database";

interface LiveCompareItem {
  watch: WatchWithRelations;
  liveMeta: {
    source: "database" | "cache" | "gemini";
    isLiveSpec: boolean;
    modelUsed?: string;
    specScore?: number | null;
    imageUrl?: string | null;
    extracted?: LiveExtractedWatchSpecs;
  };
}

function makeCatalogueSelection(
  watch: WatchWithRelations
): WatchComboboxSelection {
  return {
    kind: "catalogue",
    label: `${watch.brand.name} ${watch.name}`,
    slug: watch.slug,
    watch,
  };
}

function selectionQueryText(
  sel: WatchComboboxSelection | null,
  rawText: string
): string {
  if (!sel) return rawText.trim();
  if (sel.kind === "catalogue") return sel.label;
  return sel.query;
}

export function CompareClient({
  allWatches,
  cachedWatches = [],
  initialSlugs,
  initialQueryA = "",
  trending,
  weights,
  isSignedIn,
  isOwner = false,
  usingFallback,
}: {
  allWatches: WatchWithRelations[];
  cachedWatches?: CachedWatchOption[];
  initialSlugs: string[];
  initialQueryA?: string;
  trending: TrendingComparisonView[];
  weights: SpecoScoreWeights;
  isSignedIn: boolean;
  isOwner?: boolean;
  usingFallback: boolean;
}) {
  const router = useRouter();
  const { items: trayItems } = useCompareTray();
  const { pushToast } = useToast();

  const watchBySlug = React.useMemo(
    () => new Map(allWatches.map((w) => [w.slug, w])),
    [allWatches]
  );

  const initialCatalogueWatches = React.useMemo(
    () =>
      initialSlugs
        .map((s) => watchBySlug.get(s))
        .filter((w): w is WatchWithRelations => Boolean(w))
        .slice(0, 4),
    [initialSlugs, watchBySlug]
  );

  const [cachedList, setCachedList] =
    React.useState<CachedWatchOption[]>(cachedWatches);
  const [selectionA, setSelectionA] =
    React.useState<WatchComboboxSelection | null>(() =>
      initialCatalogueWatches[0]
        ? makeCatalogueSelection(initialCatalogueWatches[0])
        : null
    );
  const [selectionB, setSelectionB] =
    React.useState<WatchComboboxSelection | null>(() =>
      initialCatalogueWatches[1]
        ? makeCatalogueSelection(initialCatalogueWatches[1])
        : null
    );
  const [queryA, setQueryA] = React.useState<string>(() =>
    initialCatalogueWatches[0]
      ? `${initialCatalogueWatches[0].brand.name} ${initialCatalogueWatches[0].name}`
      : initialQueryA
  );
  const [queryB, setQueryB] = React.useState<string>(() =>
    initialCatalogueWatches[1]
      ? `${initialCatalogueWatches[1].brand.name} ${initialCatalogueWatches[1].name}`
      : ""
  );
  const [extraSlugs, setExtraSlugs] = React.useState<string[]>(() =>
    initialCatalogueWatches.slice(2).map((w) => w.slug)
  );

  const [liveLoading, setLiveLoading] = React.useState(false);
  const [liveError, setLiveError] = React.useState<string | null>(null);
  const [liveItems, setLiveItems] = React.useState<LiveCompareItem[] | null>(
    null
  );
  const [importingId, setImportingId] = React.useState<string | null>(null);
  const [importedWatchIds, setImportedWatchIds] = React.useState<
    Record<string, string>
  >({});

  const [differencesOnly, setDifferencesOnly] = React.useState(false);
  const [activeReasonKey, setActiveReasonKey] = React.useState<string | null>(
    null
  );
  const [saving, setSaving] = React.useState(false);
  const [mobilePairStart, setMobilePairStart] = React.useState(0);

  // Sync from Compare Tray when landing on /compare with no ?watches= query
  React.useEffect(() => {
    if (
      initialSlugs.length === 0 &&
      trayItems.length >= 2 &&
      !selectionA &&
      !selectionB
    ) {
      const fromTray = trayItems
        .map((t) => watchBySlug.get(t.slug))
        .filter((w): w is WatchWithRelations => Boolean(w))
        .slice(0, 4);
      if (fromTray.length >= 2) {
        const w1 = fromTray[0]!;
        const w2 = fromTray[1]!;
        setSelectionA(makeCatalogueSelection(w1));
        setQueryA(`${w1.brand.name} ${w1.name}`);
        setSelectionB(makeCatalogueSelection(w2));
        setQueryB(`${w2.brand.name} ${w2.name}`);
        setExtraSlugs(fromTray.slice(2).map((w) => w.slug));
      }
    }
  }, [initialSlugs.length, trayItems, watchBySlug, selectionA, selectionB]);

  const syncCatalogueUrl = React.useCallback(
    (slA: string | null, slB: string | null, extras: string[]) => {
      const clean = Array.from(
        new Set(
          [slA, slB, ...extras].filter(
            (s): s is string => typeof s === "string" && watchBySlug.has(s)
          )
        )
      ).slice(0, 4);
      if (clean.length > 0) {
        router.replace(`/compare?watches=${clean.join(",")}`, { scroll: false });
      } else {
        router.replace("/compare", { scroll: false });
      }
    },
    [router, watchBySlug]
  );

  const runCompareLive = React.useCallback(
    async (watchAText: string, watchBText: string) => {
      const a = watchAText.trim();
      const b = watchBText.trim();
      if (a.length < 2 || b.length < 2) return;

      setLiveError(null);
      setLiveLoading(true);
      try {
        const res = await fetch("/api/compare-live", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ watchA: a, watchB: b }),
        });
        const data = await res.json();
        if (!res.ok) {
          const msg = data.error ?? "Could not compare those watches.";
          setLiveError(msg);
          pushToast(msg, "warning");
          return;
        }
        const resolved = data.items as LiveCompareItem[];
        setLiveItems(resolved);
        setExtraSlugs([]);
        setMobilePairStart(0);

        // Add newly cached items into local dropdown directory right away
        setCachedList((prev) => {
          const next = [...prev];
          for (const item of resolved) {
            if (item.liveMeta.isLiveSpec && item.liveMeta.extracted) {
              const qSlug = slugify(
                `${item.liveMeta.extracted.brand}-${item.liveMeta.extracted.model_name}`
              );
              const exists = next.some((c) => c.querySlug === qSlug);
              if (!exists) {
                next.unshift({
                  id: item.watch.id,
                  querySlug: qSlug,
                  brand: item.liveMeta.extracted.brand,
                  modelName: item.liveMeta.extracted.model_name,
                  reference:
                    item.liveMeta.extracted.reference !== "Not available"
                      ? item.liveMeta.extracted.reference
                      : null,
                  watch: item.watch,
                });
              }
            }
          }
          return next;
        });
      } catch {
        const msg = "Network error while fetching live watch specs.";
        setLiveError(msg);
        pushToast(msg, "danger");
      } finally {
        setLiveLoading(false);
      }
    },
    [pushToast]
  );

  const maybeAutoResolvePair = React.useCallback(
    (
      nextA: WatchComboboxSelection | null,
      nextB: WatchComboboxSelection | null,
      textA: string,
      textB: string
    ) => {
      if (!nextA || !nextB) return;

      if (nextA.kind === "catalogue" && nextB.kind === "catalogue") {
        setLiveItems(null);
        setLiveError(null);
        syncCatalogueUrl(nextA.slug, nextB.slug, extraSlugs);
        return;
      }

      if (
        (nextA.kind === "catalogue" || nextA.kind === "cache") &&
        (nextB.kind === "catalogue" || nextB.kind === "cache")
      ) {
        const toItem = (sel: WatchComboboxSelection): LiveCompareItem => {
          if (sel.kind === "catalogue") {
            return {
              watch: sel.watch,
              liveMeta: { source: "database", isLiveSpec: false },
            };
          }
          const c = (sel as Extract<WatchComboboxSelection, { kind: "cache" }>)
            .cached;
          return {
            watch: c.watch,
            liveMeta: {
              source: "cache",
              isLiveSpec: true,
              extracted: c.extracted,
            },
          };
        };
        setLiveError(null);
        setExtraSlugs([]);
        setLiveItems([toItem(nextA), toItem(nextB)]);
        return;
      }

      // One or both selections require Quick Lookup / AI Lookup
      void runCompareLive(
        selectionQueryText(nextA, textA),
        selectionQueryText(nextB, textB)
      );
    },
    [extraSlugs, runCompareLive, syncCatalogueUrl]
  );

  const handleSelectSlotA = (choice: WatchComboboxSelection) => {
    setSelectionA(choice);
    setQueryA(choice.label);
    setLiveError(null);

    if (selectionB) {
      maybeAutoResolvePair(choice, selectionB, choice.label, queryB);
    } else if (choice.kind === "ai_custom" && queryB.trim().length >= 2) {
      void runCompareLive(choice.query, queryB.trim());
    }
  };

  const handleSelectSlotB = (choice: WatchComboboxSelection) => {
    setSelectionB(choice);
    setQueryB(choice.label);
    setLiveError(null);

    if (selectionA) {
      maybeAutoResolvePair(selectionA, choice, queryA, choice.label);
    } else if (
      (choice.kind === "directory" || choice.kind === "ai_custom") &&
      queryA.trim().length >= 2
    ) {
      void runCompareLive(queryA.trim(), choice.query);
    }
  };

  const handleClearA = () => {
    setSelectionA(null);
    setQueryA("");
    setLiveItems(null);
    syncCatalogueUrl(null, selectionB?.kind === "catalogue" ? selectionB.slug : null, extraSlugs);
  };

  const handleClearB = () => {
    setSelectionB(null);
    setQueryB("");
    setLiveItems(null);
    syncCatalogueUrl(selectionA?.kind === "catalogue" ? selectionA.slug : null, null, extraSlugs);
  };

  const catalogueComparisonWatches = React.useMemo(() => {
    if (selectionA?.kind !== "catalogue" || selectionB?.kind !== "catalogue") {
      return [];
    }
    const seen = new Set<string>();
    const list: WatchWithRelations[] = [];
    for (const w of [
      selectionA.watch,
      selectionB.watch,
      ...extraSlugs
        .map((s) => watchBySlug.get(s))
        .filter((x): x is WatchWithRelations => Boolean(x)),
    ]) {
      if (seen.has(w.id)) continue;
      seen.add(w.id);
      list.push(w);
    }
    return list;
  }, [selectionA, selectionB, extraSlugs, watchBySlug]);

  const activeWatches = React.useMemo(() => {
    if (liveItems && liveItems.length >= 2) {
      return liveItems.map((i) => i.watch);
    }
    return catalogueComparisonWatches;
  }, [liveItems, catalogueComparisonWatches]);

  const liveMetaById = React.useMemo(() => {
    const map = new Map<string, LiveCompareItem["liveMeta"]>();
    if (liveItems) {
      for (const item of liveItems) {
        map.set(item.watch.id, item.liveMeta);
      }
    }
    return map;
  }, [liveItems]);

  const comparison = React.useMemo(() => {
    if (activeWatches.length < 2) return null;
    return evaluateComparison(activeWatches, weights);
  }, [activeWatches, weights]);

  const isPureCatalogueCompare =
    !liveItems &&
    selectionA?.kind === "catalogue" &&
    selectionB?.kind === "catalogue" &&
    catalogueComparisonWatches.length >= 2;

  const handleAddWatchToSlot = (slug: string) => {
    const watch = watchBySlug.get(slug);
    if (!watch) return;
    const sel = makeCatalogueSelection(watch);

    if (!selectionA) {
      setSelectionA(sel);
      setQueryA(sel.label);
      if (selectionB) {
        maybeAutoResolvePair(sel, selectionB, sel.label, queryB);
      }
      return;
    }
    if (!selectionB) {
      if (selectionA.kind === "catalogue" && selectionA.slug === slug) {
        pushToast("This watch is already selected in Watch 1.", "info");
        return;
      }
      setSelectionB(sel);
      setQueryB(sel.label);
      maybeAutoResolvePair(selectionA, sel, queryA, sel.label);
      return;
    }
    if (
      (selectionA.kind === "catalogue" && selectionA.slug === slug) ||
      (selectionB.kind === "catalogue" && selectionB.slug === slug) ||
      extraSlugs.includes(slug)
    ) {
      pushToast("This watch is already in the comparison.", "info");
      return;
    }
    if (extraSlugs.length < 2 && selectionA.kind === "catalogue" && selectionB.kind === "catalogue") {
      const nextExtras = [...extraSlugs, slug];
      setExtraSlugs(nextExtras);
      syncCatalogueUrl(selectionA.slug, selectionB.slug, nextExtras);
      return;
    }
    pushToast("Maximum of 4 watches can be compared at once.", "warning");
  };

  const handleRemoveWatch = (slug: string) => {
    if (selectionA?.kind === "catalogue" && selectionA.slug === slug) {
      handleClearA();
      return;
    }
    if (selectionB?.kind === "catalogue" && selectionB.slug === slug) {
      handleClearB();
      return;
    }
    const nextExtras = extraSlugs.filter((s) => s !== slug);
    setExtraSlugs(nextExtras);
    setMobilePairStart(0);
    syncCatalogueUrl(
      selectionA?.kind === "catalogue" ? selectionA.slug : null,
      selectionB?.kind === "catalogue" ? selectionB.slug : null,
      nextExtras
    );
  };

  const handleManualCompareSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectionA?.kind === "catalogue" && selectionB?.kind === "catalogue") {
      setLiveItems(null);
      syncCatalogueUrl(selectionA.slug, selectionB.slug, extraSlugs);
      return;
    }
    await runCompareLive(
      selectionQueryText(selectionA, queryA),
      selectionQueryText(selectionB, queryB)
    );
  };

  const handleImportToCatalogue = async (
    tempWatchId: string,
    specs: LiveExtractedWatchSpecs
  ) => {
    setImportingId(tempWatchId);
    try {
      const res = await fetch("/api/owner/watches/import-live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(specs),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Import failed.", "danger");
        return;
      }
      setImportedWatchIds((prev) => ({
        ...prev,
        [tempWatchId]: data.watch.id as string,
      }));
      pushToast(
        `${specs.brand} ${specs.model_name} imported into WatchoSpec catalogue.`,
        "success"
      );
      router.refresh();
    } finally {
      setImportingId(null);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/compare?watches=${catalogueComparisonWatches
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
    if (!isPureCatalogueCompare) return;
    setSaving(true);
    try {
      const res = await fetch("/api/comparisons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: catalogueComparisonWatches
            .map((w) => `${w.brand.name} ${w.name}`)
            .join(" vs "),
          watch_ids: catalogueComparisonWatches.map((w) => w.id),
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

  const watchSelectOptions = [
    { value: "", label: "Add optional watch from catalogue…" },
    ...allWatches.map((w) => ({
      value: w.slug,
      label: `${w.brand.name} ${w.name}`,
    })),
  ];

  const suggestedWatches = allWatches
    .filter((w) => !activeWatches.some((sel) => sel.id === w.id))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {usingFallback && (
        <Alert variant="warning" title="Sample Catalogue Mode">
          Comparing starter <strong>SAMPLE DATA</strong> watches alongside any
          live lookup models.
        </Alert>
      )}

      {/* 1. Searchable Autocomplete Watch Comboboxes */}
      <Card variant="surface" className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Compare Any Two Watches Side by Side
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Search watches in our catalogue, cached verified specs, 270+
              models in the directory, or type any model on the internet for AI
              lookup.
            </p>
          </div>
          {isPureCatalogueCompare && extraSlugs.length < 2 && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setExtraSlugs([...extraSlugs, ""])}
            >
              <Plus className="h-3.5 w-3.5" /> Add Watch Slot
            </Button>
          )}
        </div>

        <form onSubmit={handleManualCompareSubmit} className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="flex-1 min-w-0">
              <WatchAutocompleteCombobox
                id="compare-watch-a"
                label="Watch 1"
                placeholder="Type brand, model, or reference (e.g. Seiko SRPD55)…"
                value={queryA}
                selection={selectionA}
                catalogueWatches={allWatches}
                cachedWatches={cachedList}
                onInputChange={(next) => {
                  setQueryA(next);
                  setSelectionA(null);
                  setLiveError(null);
                }}
                onSelect={handleSelectSlotA}
                onClear={handleClearA}
              />
            </div>

            <div className="flex justify-center md:pb-2">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--text-primary)] text-[10px] font-bold text-[var(--bg-primary)]">
                VS
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <WatchAutocompleteCombobox
                id="compare-watch-b"
                label="Watch 2"
                placeholder="Type brand, model, or reference (e.g. Orient Bambino)…"
                value={queryB}
                selection={selectionB}
                catalogueWatches={allWatches}
                cachedWatches={cachedList}
                onInputChange={(next) => {
                  setQueryB(next);
                  setSelectionB(null);
                  setLiveError(null);
                }}
                onSelect={handleSelectSlotB}
                onClear={handleClearB}
              />
            </div>
          </div>

          {extraSlugs.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {extraSlugs.map((extraSlug, idx) => (
                <Select
                  key={idx}
                  aria-label={`Select watch ${idx + 3}`}
                  value={extraSlug}
                  onChange={(e) => {
                    const next = [...extraSlugs];
                    next[idx] = e.target.value;
                    setExtraSlugs(next);
                    syncCatalogueUrl(
                      selectionA?.kind === "catalogue" ? selectionA.slug : null,
                      selectionB?.kind === "catalogue" ? selectionB.slug : null,
                      next
                    );
                  }}
                  options={watchSelectOptions}
                />
              ))}
            </div>
          )}

          {liveError && <Alert variant="warning">{liveError}</Alert>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--winner-fill)]" />
              <span>
                Traditional wristwatches only. Green bars mark objective
                advantages; diameter stays neutral.
              </span>
            </div>
            <Button
              type="submit"
              variant="primary"
              loading={liveLoading}
              disabled={queryA.trim().length < 2 || queryB.trim().length < 2}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Compare Watches
            </Button>
          </div>
        </form>

        {/* Quick Compare Matchups */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-secondary)]">
          <span>Quick compare:</span>
          <button
            type="button"
            onClick={() => {
              const q1 = "Seiko Presage Cocktail Time SRPB41J1";
              const q2 = "Orient Bambino Version 2 FAC00009N0";
              setQueryA(q1);
              setQueryB(q2);
              setSelectionA({ kind: "ai_custom", label: q1, query: q1 });
              setSelectionB({ kind: "ai_custom", label: q2, query: q2 });
              void runCompareLive(q1, q2);
            }}
            className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 hover:border-[#A8864A] hover:text-[var(--text-primary)]"
          >
            Seiko Presage vs Orient Bambino
          </button>
          <button
            type="button"
            onClick={() => {
              const q1 = "Citizen Tsuyosa Automatic NJ0150";
              const q2 = "Tissot PRX Powermatic 80";
              setQueryA(q1);
              setQueryB(q2);
              setSelectionA({ kind: "ai_custom", label: q1, query: q1 });
              setSelectionB({ kind: "ai_custom", label: q2, query: q2 });
              void runCompareLive(q1, q2);
            }}
            className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 hover:border-[#A8864A] hover:text-[var(--text-primary)]"
          >
            Citizen Tsuyosa vs Tissot PRX
          </button>
          <button
            type="button"
            onClick={() => {
              const q1 = "HMT Janata";
              const q2 = "Argos Apollo 3";
              setQueryA(q1);
              setQueryB(q2);
              setSelectionA({ kind: "ai_custom", label: q1, query: q1 });
              setSelectionB({ kind: "ai_custom", label: q2, query: q2 });
              void runCompareLive(q1, q2);
            }}
            className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 hover:border-[#A8864A] hover:text-[var(--text-primary)]"
          >
            HMT Janata vs Argos Apollo 3
          </button>
        </div>

        {/* Suggested Watches Row (from DB / Starter Catalogue) */}
        {suggestedWatches.length > 0 && (
          <div className="border-t border-[var(--border-hairline)] pt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Add from WatchoSpec Catalogue
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {suggestedWatches.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-3 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                      <WatchVisualCard
                        imageUrl={w.images[0]?.public_url ?? null}
                        brand={w.brand.name}
                        model={w.name}
                        category={w.category}
                        movementType={w.movement_type}
                        aspectClass="h-full w-full"
                      />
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
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                  }`}
                >
                  All specs
                </button>
                <button
                  type="button"
                  onClick={() => setDifferencesOnly(true)}
                  className={`rounded-[4px] px-3 py-1.5 text-xs font-medium transition-colors ${
                    differencesOnly
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                  }`}
                >
                  Differences only
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeWatches.length > 2 && (
                <div className="flex items-center gap-1 text-xs md:hidden">
                  <span className="text-[var(--text-secondary)]">Mobile view:</span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setMobilePairStart(
                        (prev) => (prev + 1) % (activeWatches.length - 1)
                      )
                    }
                  >
                    Swipe pair ({mobilePairStart + 1}–{mobilePairStart + 2})
                  </Button>
                </div>
              )}

              {isPureCatalogueCompare && (
                <>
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
                </>
              )}
            </div>
          </div>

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
                    const liveMeta = liveMetaById.get(w.id);
                    const isLiveSpec = Boolean(liveMeta?.isLiveSpec);
                    const importedId = importedWatchIds[w.id];

                    return (
                      <th
                        key={w.id}
                        className="min-w-[190px] border-r last:border-r-0 border-[var(--border-hairline)] p-4 align-top font-normal"
                      >
                        <div className="flex items-start justify-between gap-2 pb-2">
                          <div className="flex flex-wrap items-center gap-1">
                            {isLiveSpec && (
                              <Badge variant="info">Live Web Specs</Badge>
                            )}
                            {!isLiveSpec && w.is_sample && (
                              <Badge variant="sample">Sample</Badge>
                            )}
                            {!isLiveSpec && !w.is_sample && (
                              <Badge variant="success">In Catalogue</Badge>
                            )}
                          </div>
                          {isPureCatalogueCompare && (
                            <button
                              type="button"
                              onClick={() => handleRemoveWatch(w.slug)}
                              aria-label={`Remove ${w.name}`}
                              className="rounded-[4px] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {isLiveSpec ? (
                          <div className="mx-auto mb-3 w-28 overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                            <WatchVisualCard
                              imageUrl={
                                img?.public_url ??
                                liveMeta?.imageUrl ??
                                liveMeta?.extracted?.image_url ??
                                null
                              }
                              brand={w.brand.name}
                              model={w.name}
                              category={w.category}
                              movementType={w.movement_type}
                              caseDiameterMm={w.case_diameter_mm}
                              waterResistance={w.water_resistance_display}
                              dialColor={w.dial_color}
                              aspectClass="aspect-square"
                              priority
                              label="Live AI Specs"
                            />
                          </div>
                        ) : (
                          <Link
                            href={`/watches/${w.slug}`}
                            className="block mx-auto mb-3 w-28 overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                          >
                            <WatchVisualCard
                              imageUrl={img?.public_url ?? null}
                              brand={w.brand.name}
                              model={w.name}
                              category={w.category}
                              movementType={w.movement_type}
                              caseDiameterMm={w.case_diameter_mm}
                              waterResistance={w.water_resistance_display}
                              dialColor={w.dial_color}
                              aspectClass="aspect-square"
                              priority
                            />
                          </Link>
                        )}

                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                          {w.brand.name}
                        </p>
                        {isLiveSpec ? (
                          <span className="mt-0.5 block font-editorial text-base font-medium text-[var(--text-primary)]">
                            {w.name}
                          </span>
                        ) : (
                          <Link
                            href={`/watches/${w.slug}`}
                            className="mt-0.5 block font-editorial text-base font-medium text-[var(--text-primary)] hover:underline underline-offset-4"
                          >
                            {w.name}
                          </Link>
                        )}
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

                        {(() => {
                          const buyLink = getPrimaryBuyLinkForWatch(w);
                          return (
                            <a
                              href={buyLink.href}
                              target="_blank"
                              rel="noopener noreferrer sponsored"
                              className="mt-2 inline-flex items-center gap-1 rounded-[4px] border border-[var(--accent-color)]/45 bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-text)] hover:border-[var(--accent-color)]"
                            >
                              {buyLink.label}
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          );
                        })()}

                        {isOwner && isLiveSpec && liveMeta?.extracted && (
                          <div className="mt-3 pt-2 border-t border-[var(--border-hairline)]">
                            {importedId ? (
                              <Link
                                href={`/owner/watches/${importedId}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--status-success)] underline underline-offset-4"
                              >
                                <Check className="h-3.5 w-3.5" /> Imported · Edit
                              </Link>
                            ) : (
                              <Button
                                type="button"
                                size="sm"
                                variant="secondary"
                                className="w-full"
                                loading={importingId === w.id}
                                onClick={() =>
                                  handleImportToCatalogue(
                                    w.id,
                                    liveMeta.extracted!
                                  )
                                }
                              >
                                <Download className="h-3.5 w-3.5" />
                                Import to Catalogue
                              </Button>
                            )}
                          </div>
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
                          className="border-b border-[var(--border-hairline)] last:border-b-0 [contain:layout_style]"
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
