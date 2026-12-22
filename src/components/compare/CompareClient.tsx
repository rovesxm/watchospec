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
import { useStoreTags } from "@/components/layout/StoreTagsContext";
import { useToast } from "@/components/ui/Toast";
import {
  WatchAutocompleteCombobox,
  type WatchComboboxSelection,
} from "@/components/compare/WatchAutocompleteCombobox";
import type { LiveExtractedWatchSpecs } from "@/lib/ai/gemini-watch";
import type { CachedWatchOption } from "@/lib/data/live-cache";
import { buildStoreLinks } from "@/lib/domain/affiliates";
import {
  STORE_LINK_REL,
  STORE_LINK_TARGET,
  appendEnvStoreTag,
} from "@/lib/store-links";
import { evaluateComparison } from "@/lib/domain/comparison";
import { trackOutboundStoreClick } from "@/lib/analytics/umami";
import { slugify } from "@/lib/domain/catalogue";
import { formatINR } from "@/lib/domain/format";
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
  const { amazonTag, flipkartId } = useStoreTags();
  const { pushToast } = useToast();
  const comparisonSectionRef = React.useRef<HTMLElement | null>(null);
  const shouldAutoScrollRef = React.useRef(initialSlugs.length >= 2);

  const [remoteWatchMap, setRemoteWatchMap] = React.useState<
    Record<string, WatchWithRelations>
  >({});

  const registerWatch = React.useCallback((watch: WatchWithRelations) => {
    setRemoteWatchMap((prev) =>
      prev[watch.slug]?.id === watch.id ? prev : { ...prev, [watch.slug]: watch }
    );
  }, []);

  const watchBySlug = React.useMemo(() => {
    const map = new Map(allWatches.map((w) => [w.slug, w]));
    for (const [slug, w] of Object.entries(remoteWatchMap)) {
      if (!map.has(slug)) map.set(slug, w);
    }
    return map;
  }, [allWatches, remoteWatchMap]);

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

  const [viewMode, setViewMode] = React.useState<"core" | "all" | "diff">(
    "core"
  );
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
      const targetSlugs = trayItems.slice(0, 4).map((t) => t.slug);
      const missingSlugs = targetSlugs.filter((s) => !watchBySlug.has(s));

      if (missingSlugs.length > 0) {
        let cancelled = false;
        fetch(`/api/watches/search?slugs=${encodeURIComponent(targetSlugs.join(","))}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (cancelled || !data || !Array.isArray(data.watches)) return;
            const list = data.watches as WatchWithRelations[];
            for (const w of list) registerWatch(w);
            if (list.length >= 2) {
              const w1 = list[0]!;
              const w2 = list[1]!;
              shouldAutoScrollRef.current = true;
              setSelectionA(makeCatalogueSelection(w1));
              setQueryA(`${w1.brand.name} ${w1.name}`);
              setSelectionB(makeCatalogueSelection(w2));
              setQueryB(`${w2.brand.name} ${w2.name}`);
              setExtraSlugs(list.slice(2).map((w) => w.slug));
            }
          })
          .catch(() => {
            // non-fatal
          });
        return () => {
          cancelled = true;
        };
      }

      const fromTray = targetSlugs
        .map((s) => watchBySlug.get(s))
        .filter((w): w is WatchWithRelations => Boolean(w));
      if (fromTray.length >= 2) {
        const w1 = fromTray[0]!;
        const w2 = fromTray[1]!;
        shouldAutoScrollRef.current = true;
        setSelectionA(makeCatalogueSelection(w1));
        setQueryA(`${w1.brand.name} ${w1.name}`);
        setSelectionB(makeCatalogueSelection(w2));
        setQueryB(`${w2.brand.name} ${w2.name}`);
        setExtraSlugs(fromTray.slice(2).map((w) => w.slug));
      }
    }
  }, [initialSlugs.length, trayItems, watchBySlug, registerWatch, selectionA, selectionB]);

  const syncCatalogueUrl = React.useCallback(
    (slA: string | null, slB: string | null, extras: string[]) => {
      const clean = Array.from(
        new Set(
          [slA, slB, ...extras].filter(
            (s): s is string => typeof s === "string" && s.length > 0
          )
        )
      ).slice(0, 4);
      if (clean.length > 0) {
        router.replace(`/compare?watches=${clean.join(",")}`, { scroll: false });
      } else {
        router.replace("/compare", { scroll: false });
      }
    },
    [router]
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
      shouldAutoScrollRef.current = true;
      void runCompareLive(
        selectionQueryText(nextA, textA),
        selectionQueryText(nextB, textB)
      );
    },
    [extraSlugs, runCompareLive, syncCatalogueUrl]
  );

  const handleSelectSlotA = (choice: WatchComboboxSelection) => {
    if (choice.kind === "catalogue") registerWatch(choice.watch);
    setSelectionA(choice);
    setQueryA(choice.label);
    setLiveError(null);

    if (selectionB) {
      shouldAutoScrollRef.current = true;
      maybeAutoResolvePair(choice, selectionB, choice.label, queryB);
    } else if (choice.kind === "ai_custom" && queryB.trim().length >= 2) {
      shouldAutoScrollRef.current = true;
      void runCompareLive(choice.query, queryB.trim());
    }
  };

  const handleSelectSlotB = (choice: WatchComboboxSelection) => {
    if (choice.kind === "catalogue") registerWatch(choice.watch);
    setSelectionB(choice);
    setQueryB(choice.label);
    setLiveError(null);

    if (selectionA) {
      shouldAutoScrollRef.current = true;
      maybeAutoResolvePair(selectionA, choice, queryA, choice.label);
    } else if (
      (choice.kind === "directory" || choice.kind === "ai_custom") &&
      queryA.trim().length >= 2
    ) {
      shouldAutoScrollRef.current = true;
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

  const scrollToComparisonResults = React.useCallback(() => {
    window.requestAnimationFrame(() => {
      comparisonSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, []);

  React.useEffect(() => {
    if (!comparison || !shouldAutoScrollRef.current) return;
    shouldAutoScrollRef.current = false;
    const id = window.requestAnimationFrame(() => {
      comparisonSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, [comparison]);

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
    shouldAutoScrollRef.current = true;
    if (selectionA?.kind === "catalogue" && selectionB?.kind === "catalogue") {
      setLiveItems(null);
      syncCatalogueUrl(selectionA.slug, selectionB.slug, extraSlugs);
      scrollToComparisonResults();
      return;
    }
    await runCompareLive(
      selectionQueryText(selectionA, queryA),
      selectionQueryText(selectionB, queryB)
    );
    scrollToComparisonResults();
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
    ...[...allWatches]
      .sort((a, b) =>
        `${a.brand.name} ${a.name}`.localeCompare(`${b.brand.name} ${b.name}`)
      )
      .map((w) => ({
        value: w.slug,
        label: `${w.brand.name} ${w.name}`,
      })),
  ];

  const suggestedWatches = allWatches
    .filter((w) => !activeWatches.some((sel) => sel.id === w.id))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {usingFallback && allWatches.length < 30 && (
        <Alert variant="warning" title="Sample Catalogue Mode">
          Comparing starter <strong>SAMPLE DATA</strong> watches alongside any
          live lookup models.
        </Alert>
      )}

      {/* 1. Searchable Autocomplete Watch Comboboxes */}
      <Card variant="surface" className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
          <h2 className="font-editorial text-lg sm:text-xl text-[var(--text-primary)]">
            Select Watches to Compare
          </h2>
          {isPureCatalogueCompare && extraSlugs.length < 2 && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setExtraSlugs([...extraSlugs, ""])}
            >
              <Plus className="h-3.5 w-3.5" /> Add Watch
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
            <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--winner-fill)]" />
              <span>Green = spec advantage · Diameter neutral</span>
            </div>
            <Button
              type="submit"
              variant="primary"
              loading={liveLoading}
              disabled={queryA.trim().length < 2 || queryB.trim().length < 2}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Compare Now
            </Button>
          </div>
        </form>

        {/* Quick Compare Matchups */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-secondary)]">
          <span>Quick:</span>
          {(
            [
              {
                label: "Seiko Presage vs Orient Bambino",
                slugA: "seiko-presage-cocktail-srpb41",
                slugB: "orient-bambino-v2",
                q1: "Seiko Presage Cocktail Time SRPB41J1",
                q2: "Orient Bambino Version 2 FAC00009N0",
              },
              {
                label: "Citizen Tsuyosa vs Tissot PRX",
                slugA: "citizen-tsuyosa-nj0150",
                slugB: "tissot-prx-powermatic-80",
                q1: "Citizen Tsuyosa Automatic NJ0150",
                q2: "Tissot PRX Powermatic 80",
              },
              {
                label: "Rolex Submariner vs Hublot Big Bang",
                slugA: "rolex-submariner-124060",
                slugB: "hublot-big-bang-unico-titanium",
                q1: "Rolex Submariner 124060",
                q2: "Hublot Big Bang Unico 42",
              },
              {
                label: "HMT Janata vs Argos Apollo 3",
                slugA: "hmt-janata-mechanical",
                slugB: "argos-apollo-3",
                q1: "HMT Janata",
                q2: "Argos Apollo 3",
              },
            ] as const
          ).map((pair) => (
            <button
              key={pair.label}
              type="button"
              onClick={() => {
                shouldAutoScrollRef.current = true;
                const wA = watchBySlug.get(pair.slugA);
                const wB = watchBySlug.get(pair.slugB);
                if (wA && wB) {
                  const selA = makeCatalogueSelection(wA);
                  const selB = makeCatalogueSelection(wB);
                  setSelectionA(selA);
                  setSelectionB(selB);
                  setQueryA(selA.label);
                  setQueryB(selB.label);
                  setLiveItems(null);
                  setLiveError(null);
                  syncCatalogueUrl(wA.slug, wB.slug, []);
                  scrollToComparisonResults();
                  return;
                }
                setQueryA(pair.q1);
                setQueryB(pair.q2);
                setSelectionA({ kind: "ai_custom", label: pair.q1, query: pair.q1 });
                setSelectionB({ kind: "ai_custom", label: pair.q2, query: pair.q2 });
                void runCompareLive(pair.q1, pair.q2);
                scrollToComparisonResults();
              }}
              className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 hover:border-[#A8864A] hover:text-[var(--text-primary)]"
            >
              {pair.label}
            </button>
          ))}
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
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-[#F7F6F2] dark:border-white/10">
                      <WatchVisualCard
                        imageUrl={w.images[0]?.public_url ?? null}
                        slug={w.slug}
                        brand={w.brand.name}
                        model={w.name}
                        referenceNumber={w.reference_number ?? w.model_number}
                        category={w.category}
                        movementType={w.movement_type}
                        aspectClass="aspect-[4/3]"
                        paddingClass="p-1"
                        sizes="64px"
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
        <section
          id="comparison-results"
          ref={comparisonSectionRef}
          aria-label="Watch Comparison Table"
          className="scroll-mt-24 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 sm:px-4">
            <div
              role="group"
              aria-label="Filter comparison rows"
              className="inline-flex rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
            >
              {(
                [
                  { id: "core", label: "Core View" },
                  { id: "all", label: "All Specs" },
                  { id: "diff", label: "Differences" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-[4px] px-2.5 py-1 text-[11px] sm:text-xs font-medium transition-opacity duration-150 ${
                    viewMode === tab.id
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeWatches.length > 2 && (
                <div className="flex items-center gap-1 text-xs md:hidden">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setMobilePairStart(
                        (prev) => (prev + 1) % (activeWatches.length - 1)
                      )
                    }
                  >
                    Pair {mobilePairStart + 1}–{mobilePairStart + 2}
                  </Button>
                </div>
              )}

              {isPureCatalogueCompare && (
                <>
                  <Button variant="secondary" size="sm" onClick={handleShare}>
                    <Share2 className="h-3.5 w-3.5" /> Share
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

          <div className="overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  <th className="w-[29%] md:w-[190px] border-r border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2 sm:p-3.5 align-bottom">
                    <p className="editorial-kicker text-[10px]">Specs</p>
                    <p className="mt-0.5 text-[10px] font-normal text-[var(--text-secondary)] hidden sm:block">
                      Green = advantage
                    </p>
                  </th>
                  {comparison.watches.map((w, wIdx) => {
                    const img =
                      w.images.find((i) => i.is_primary) ?? w.images[0] ?? null;
                    const liveMeta = liveMetaById.get(w.id);
                    const isLiveSpec = Boolean(liveMeta?.isLiveSpec);
                    const importedId = importedWatchIds[w.id];
                    const storeLinks = buildStoreLinks(w, {
                      amazonTag,
                      flipkartId,
                    });
                    const hideOnMobile =
                      comparison.watches.length > 2 &&
                      (wIdx < mobilePairStart || wIdx > mobilePairStart + 1);

                    return (
                      <th
                        key={w.id}
                        className={`${
                          hideOnMobile ? "hidden md:table-cell" : ""
                        } border-r last:border-r-0 border-[var(--border-hairline)] p-2 sm:p-3.5 align-top font-normal`}
                      >
                        <div className="flex items-start justify-between gap-1 pb-1.5">
                          <div className="flex flex-wrap items-center gap-1 min-w-0">
                            {isLiveSpec && (
                              <Badge variant="info" className="text-[10px] px-1.5 py-0">
                                Live
                              </Badge>
                            )}
                            {!isLiveSpec && w.is_sample && (
                              <Badge variant="sample" className="text-[10px] px-1.5 py-0">
                                Sample
                              </Badge>
                            )}
                            {!isLiveSpec && !w.is_sample && (
                              <Badge variant="success" className="text-[10px] px-1.5 py-0">
                                Verified
                              </Badge>
                            )}
                          </div>
                          {isPureCatalogueCompare && (
                            <button
                              type="button"
                              onClick={() => handleRemoveWatch(w.slug)}
                              aria-label={`Remove ${w.name}`}
                              className="rounded-[4px] p-0.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {isLiveSpec ? (
                          <div className="mx-auto mb-2 w-24 sm:w-28 aspect-[4/3] overflow-hidden rounded-xl border border-black/10 bg-[#F7F6F2] dark:border-white/10">
                            <WatchVisualCard
                              imageUrl={
                                img?.public_url ??
                                liveMeta?.imageUrl ??
                                liveMeta?.extracted?.image_url ??
                                null
                              }
                              slug={w.slug}
                              brand={w.brand.name}
                              model={w.name}
                              referenceNumber={w.reference_number ?? w.model_number}
                              category={w.category}
                              movementType={w.movement_type}
                              caseDiameterMm={w.case_diameter_mm}
                              waterResistance={w.water_resistance_display}
                              dialColor={w.dial_color}
                              strapMaterial={w.strap_material}
                              caseMaterial={w.case_material}
                              bezel={w.bezel}
                              aspectClass="aspect-[4/3]"
                              sizes="120px"
                              priority
                              label="Live"
                            />
                          </div>
                        ) : (
                          <Link
                            href={`/watches/${w.slug}`}
                            className="block mx-auto mb-2 w-24 sm:w-28 aspect-[4/3] overflow-hidden rounded-xl border border-black/10 bg-[#F7F6F2] dark:border-white/10"
                          >
                            <WatchVisualCard
                              imageUrl={img?.public_url ?? null}
                              slug={w.slug}
                              brand={w.brand.name}
                              model={w.name}
                              referenceNumber={w.reference_number ?? w.model_number}
                              category={w.category}
                              movementType={w.movement_type}
                              caseDiameterMm={w.case_diameter_mm}
                              waterResistance={w.water_resistance_display}
                              dialColor={w.dial_color}
                              strapMaterial={w.strap_material}
                              caseMaterial={w.case_material}
                              bezel={w.bezel}
                              aspectClass="aspect-[4/3]"
                              sizes="120px"
                              priority
                            />
                          </Link>
                        )}

                        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                          {w.brand.name}
                        </p>
                        {isLiveSpec ? (
                          <span className="mt-0.5 block font-editorial text-xs sm:text-sm font-medium leading-tight text-[var(--text-primary)] line-clamp-2">
                            {w.name}
                          </span>
                        ) : (
                          <Link
                            href={`/watches/${w.slug}`}
                            className="mt-0.5 block font-editorial text-xs sm:text-sm font-medium leading-tight text-[var(--text-primary)] line-clamp-2 hover:underline underline-offset-4"
                          >
                            {w.name}
                          </Link>
                        )}
                        <p className="mt-1 text-xs sm:text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                          {w.price_inr !== null
                            ? formatINR(w.price_inr)
                            : "Price N/A"}
                        </p>

                        <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                          <a
                            href={appendEnvStoreTag(storeLinks.amazon.href, "amazon")}
                            target={STORE_LINK_TARGET}
                            rel={STORE_LINK_REL}
                            data-cuelinks="false"
                            onClick={() =>
                              trackOutboundStoreClick({
                                retailer: "amazon_in",
                                watchSlug: w.slug,
                                brand: w.brand.name,
                                placement: "compare_card",
                              })
                            }
                            className="no-cuelinks inline-flex items-center justify-center gap-1 rounded-[4px] border border-[var(--accent-color)]/45 bg-[var(--accent-soft)] px-1.5 py-1 text-[10px] sm:text-[11px] font-semibold text-[var(--accent-text)] hover:opacity-85"
                          >
                            Amazon <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                          <a
                            href={appendEnvStoreTag(storeLinks.flipkart.href, "flipkart")}
                            target={STORE_LINK_TARGET}
                            rel={STORE_LINK_REL}
                            onClick={() =>
                              trackOutboundStoreClick({
                                retailer: "flipkart",
                                watchSlug: w.slug,
                                brand: w.brand.name,
                                placement: "compare_card",
                              })
                            }
                            className="inline-flex items-center justify-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-1 text-[10px] sm:text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-color)]"
                          >
                            Flipkart <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                          <span className="col-span-full text-[10px] text-[var(--text-secondary)]">
                            (paid link)
                          </span>
                        </div>

                        {isOwner && isLiveSpec && liveMeta?.extracted && (
                          <div className="mt-2 pt-2 border-t border-[var(--border-hairline)]">
                            {importedId ? (
                              <Link
                                href={`/owner/watches/${importedId}`}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--status-success)] underline underline-offset-4"
                              >
                                <Check className="h-3 w-3" /> Imported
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
                                <Download className="h-3 w-3" />
                                Import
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
                {(() => {
                  const CORE_KEYS = new Set([
                    "movement_type",
                    "calibre",
                    "power_reserve",
                    "case_diameter_mm",
                    "lug_to_lug_mm",
                    "case_thickness_mm",
                    "crystal_material",
                    "water_resistance",
                    "case_material",
                    "strap_material",
                    "price_value",
                    "specoscore",
                  ]);
                  const LABEL_SHORT: Record<string, string> = {
                    movement_type: "Movement",
                    power_reserve: "Power Reserve",
                    case_thickness_mm: "Thickness",
                    crystal_material: "Crystal",
                    strap_material: "Strap",
                    price_value: "Price (INR)",
                    specoscore: "SpecoScore",
                  };

                  return comparison.groups.map((group) => {
                    const visibleRows =
                      viewMode === "diff"
                        ? group.rows.filter((r) => r.hasDifference)
                        : viewMode === "core"
                        ? group.rows.filter((r) => CORE_KEYS.has(r.key))
                        : group.rows;

                    if (visibleRows.length === 0) return null;

                    return (
                      <React.Fragment key={group.name}>
                        {viewMode !== "core" && (
                          <tr>
                            <th
                              colSpan={comparison.watches.length + 1}
                              className="border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 sm:px-3.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]"
                            >
                              {group.name}
                            </th>
                          </tr>
                        )}

                        {visibleRows.map((row) => (
                          <tr
                            key={row.key}
                            className="border-b border-[var(--border-hairline)] last:border-b-0 [contain:layout_style]"
                          >
                            <th className="border-r border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-2 py-2 sm:px-3.5 sm:py-2.5 text-[11px] sm:text-xs font-medium text-[var(--text-secondary)] break-words">
                              <span>
                                {viewMode === "core"
                                  ? (LABEL_SHORT[row.key] ?? row.label)
                                  : row.label}
                              </span>
                            </th>

                            {row.cells.map((cell, cIdx) => {
                              const reasonId = `${row.key}-${cIdx}`;
                              const isReasonVisible = activeReasonKey === reasonId;
                              const hideOnMobile =
                                comparison.watches.length > 2 &&
                                (cIdx < mobilePairStart ||
                                  cIdx > mobilePairStart + 1);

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
                                  className={`${
                                    hideOnMobile ? "hidden md:table-cell" : ""
                                  } relative border-r last:border-r-0 border-[var(--border-hairline)] px-2 py-2 sm:px-3.5 sm:py-2.5 text-[11px] sm:text-xs align-top break-words ${
                                    cell.isWinner
                                      ? "bg-[var(--winner-tint)] text-[var(--winner-text)] cursor-pointer"
                                      : "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-1.5">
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
                                      <Badge
                                        variant="winner"
                                        className="shrink-0 text-[10px] px-1.5 py-0"
                                      >
                                        <Check className="h-2.5 w-2.5" /> Best
                                      </Badge>
                                    )}
                                  </div>

                                  {cell.isWinner && cell.barPercent !== null && (
                                    <div
                                      aria-hidden="true"
                                      className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
                                    >
                                      <div
                                        className="h-full w-full origin-left rounded-full bg-[var(--winner-fill)]"
                                        style={{
                                          transform: `scaleX(${Math.max(
                                            0,
                                            Math.min(1, cell.barPercent / 100)
                                          )})`,
                                        }}
                                      />
                                    </div>
                                  )}

                                  {cell.isWinner && cell.reason && (
                                    <p
                                      className={`mt-1 flex items-center gap-1 text-[10px] sm:text-[11px] opacity-90 ${
                                        isReasonVisible
                                          ? "flex"
                                          : "hidden sm:flex"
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
                  });
                })()}
                <tr className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40">
                  <th className="border-r border-[var(--border-hairline)] px-2 py-2.5 sm:px-3.5 text-[11px] sm:text-xs font-medium text-[var(--text-secondary)]">
                    Buy Online
                  </th>
                  {comparison.watches.map((w, wIdx) => {
                    const storeLinks = buildStoreLinks(w, {
                      amazonTag,
                      flipkartId,
                    });
                    const hideOnMobile =
                      comparison.watches.length > 2 &&
                      (wIdx < mobilePairStart || wIdx > mobilePairStart + 1);
                    return (
                      <td
                        key={`${w.id}-buy`}
                        className={`${
                          hideOnMobile ? "hidden md:table-cell" : ""
                        } border-r last:border-r-0 border-[var(--border-hairline)] px-2 py-2.5 sm:px-3.5`}
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={appendEnvStoreTag(storeLinks.amazon.href, "amazon")}
                            target={STORE_LINK_TARGET}
                            rel={STORE_LINK_REL}
                            data-cuelinks="false"
                            onClick={() =>
                              trackOutboundStoreClick({
                                retailer: "amazon_in",
                                watchSlug: w.slug,
                                brand: w.brand.name,
                                placement: "compare_table",
                              })
                            }
                            className="no-cuelinks inline-flex items-center gap-1 rounded-[4px] border border-[var(--accent-color)]/45 bg-[var(--accent-soft)] px-2 py-1 text-[10px] sm:text-[11px] font-semibold text-[var(--accent-text)] hover:opacity-85"
                          >
                            Buy on Amazon <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                          <a
                            href={appendEnvStoreTag(storeLinks.flipkart.href, "flipkart")}
                            target={STORE_LINK_TARGET}
                            rel={STORE_LINK_REL}
                            onClick={() =>
                              trackOutboundStoreClick({
                                retailer: "flipkart",
                                watchSlug: w.slug,
                                brand: w.brand.name,
                                placement: "compare_table",
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] sm:text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-color)]"
                          >
                            Buy on Flipkart <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                          {storeLinks.official && (
                            <a
                              href={storeLinks.official.href}
                              target={STORE_LINK_TARGET}
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] sm:text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-color)] hover:text-[var(--text-primary)]"
                            >
                              Official Site <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                          <span className="text-[10px] text-[var(--text-secondary)]">
                            (paid link)
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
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
