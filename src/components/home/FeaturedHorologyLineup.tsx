"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cog,
  Cpu,
  Gauge,
  History,
  LayoutGrid,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui";
import { WatchCard } from "@/components/watches/WatchCard";
import {
  matchesStrapMaterial,
  type StrapFilter,
} from "@/lib/domain/catalogue";
import {
  matchesLineupTab,
  type LineupTab,
  type LineupTabCounts,
} from "@/lib/domain/lineup";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import type { WatchWithRelations } from "@/types/database";

const LINEUP_TABS: Array<{ value: LineupTab; label: string; icon: LucideIcon }> =
  [
    { value: "all", label: "All", icon: LayoutGrid },
    { value: "retro_heritage", label: "Retro & Heritage", icon: History },
    { value: "automatic", label: "Automatic", icon: Cog },
    { value: "manual", label: "Manual Wind", icon: Gauge },
    { value: "digital", label: "Digital", icon: Cpu },
    { value: "dive_sport", label: "Dive & Sport", icon: Waves },
    { value: "dress", label: "Dress", icon: Sparkles },
  ];

const STRAP_PILLS: Array<{ value: StrapFilter; label: string }> = [
  { value: "all", label: "All Straps" },
  { value: "stainless_steel", label: "Stainless Steel" },
  { value: "leather", label: "Leather" },
  { value: "rubber_resin", label: "Resin" },
];

export function FeaturedHorologyLineup({
  watches,
  totalWatchesCount,
  tabCounts,
  favoriteWatchIds,
  isSignedIn,
}: {
  watches: WatchWithRelations[];
  totalWatchesCount?: number;
  tabCounts?: LineupTabCounts;
  favoriteWatchIds: string[];
  isSignedIn: boolean;
}) {
  const fullTotal = totalWatchesCount ?? watches.length;
  const [activeTab, setActiveTab] = React.useState<LineupTab>("all");
  const [activeStrap, setActiveStrap] = React.useState<StrapFilter>("all");
  const [minBudget, setMinBudget] = React.useState("");
  const [maxBudget, setMaxBudget] = React.useState("");
  const debouncedMin = useDebouncedValue(minBudget, 250);
  const debouncedMax = useDebouncedValue(maxBudget, 250);
  const [expandedAll, setExpandedAll] = React.useState(false);

  const [liveFavoriteIds, setLiveFavoriteIds] =
    React.useState<string[]>(favoriteWatchIds);
  const [liveSignedIn, setLiveSignedIn] = React.useState<boolean>(isSignedIn);

  React.useEffect(() => {
    setLiveFavoriteIds(favoriteWatchIds);
  }, [favoriteWatchIds]);

  React.useEffect(() => {
    setLiveSignedIn(isSignedIn);
  }, [isSignedIn]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/favorites", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isSignedIn?: boolean; watchIds?: string[] } | null) => {
        if (!active || !data) return;
        if (typeof data.isSignedIn === "boolean") {
          setLiveSignedIn(data.isSignedIn);
        }
        if (Array.isArray(data.watchIds)) {
          setLiveFavoriteIds(data.watchIds);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const favSet = React.useMemo(
    () => new Set(liveFavoriteIds),
    [liveFavoriteIds]
  );

  const localCounts = React.useMemo<LineupTabCounts>(() => {
    if (tabCounts) return tabCounts;
    const base: LineupTabCounts = {
      all: 0,
      retro_heritage: 0,
      automatic: 0,
      manual: 0,
      digital: 0,
      dive_sport: 0,
      dress: 0,
    };
    for (const w of watches) {
      if (w.category === "smart_hybrid") continue;
      base.all += 1;
      if (matchesLineupTab(w, "retro_heritage")) base.retro_heritage += 1;
      if (matchesLineupTab(w, "automatic")) base.automatic += 1;
      if (matchesLineupTab(w, "manual")) base.manual += 1;
      if (matchesLineupTab(w, "digital")) base.digital += 1;
      if (matchesLineupTab(w, "dive_sport")) base.dive_sport += 1;
      if (matchesLineupTab(w, "dress")) base.dress += 1;
    }
    return base;
  }, [tabCounts, watches]);

  const filtered = React.useMemo(() => {
    const min = debouncedMin.trim() ? Number(debouncedMin) : null;
    const max = debouncedMax.trim() ? Number(debouncedMax) : null;

    return watches.filter((w) => {
      if (w.category === "smart_hybrid") return false;
      if (!matchesLineupTab(w, activeTab)) return false;
      if (!matchesStrapMaterial(w, activeStrap)) return false;
      if (
        min !== null &&
        Number.isFinite(min) &&
        (w.price_inr === null || w.price_inr < min)
      ) {
        return false;
      }
      if (
        max !== null &&
        Number.isFinite(max) &&
        (w.price_inr === null || w.price_inr > max)
      ) {
        return false;
      }
      return true;
    });
  }, [watches, activeTab, activeStrap, debouncedMin, debouncedMax]);

  const visibleWatches = expandedAll ? filtered : filtered.slice(0, 16);
  const hasFilters =
    activeTab !== "all" ||
    activeStrap !== "all" ||
    minBudget.trim() !== "" ||
    maxBudget.trim() !== "";

  const resetFilters = () => {
    setActiveTab("all");
    setActiveStrap("all");
    setMinBudget("");
    setMaxBudget("");
  };

  return (
    <section
      id="featured-lineup"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="flex flex-col gap-3 border-b border-black/10 dark:border-white/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="editorial-kicker">01 · Featured Horology</p>
          <h2 className="mt-1 font-editorial text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.1] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
            Curated Timepieces
          </h2>
        </div>
        <Link
          href="/watches"
          prefetch={true}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-gold)] underline decoration-[var(--accent-gold)]/60 underline-offset-4 transition-opacity duration-150 hover:opacity-80"
        >
          <span>
            Explore all{" "}
            <span className="font-mono font-semibold tabular-nums">
              {fullTotal.toLocaleString("en-IN")}
            </span>{" "}
            watches
          </span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>

      {/* Interactive Filter Controls */}
      <div className="mt-6 space-y-4 rounded-2xl border border-black/10 dark:border-white/10 bg-[var(--bg-surface)] p-4 sm:p-5">
        {/* Category / Movement Filter Chips with Uniform 1.5px Icons & Live Counts */}
        <div
          role="tablist"
          aria-label="Horology category filter tabs"
          className="flex flex-wrap items-center gap-2"
        >
          {LINEUP_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.value;
            const count = localCounts[tab.value] ?? 0;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.value)}
                className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-[background-color,border-color,color] duration-200 ease-out ${
                  active
                    ? "border-[var(--accent-gold)] bg-[var(--brand-deep)] font-semibold text-[var(--active-chip-gold,#E4C98B)]"
                    : "border-black/10 dark:border-white/10 bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active ? "text-[var(--active-chip-gold,#E4C98B)]" : "text-[var(--accent-gold)]"
                  }`}
                  strokeWidth={1.5}
                />
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active
                      ? "text-[var(--active-chip-gold,#E4C98B)]/90"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  ({count.toLocaleString("en-IN")})
                </span>
              </button>
            );
          })}
        </div>

        {/* Strap Pills & INR Budget Range */}
        <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <SlidersHorizontal className="h-3 w-3 text-[var(--accent-gold)]" strokeWidth={1.5} /> Strap:
            </span>
            {STRAP_PILLS.map((pill) => {
              const active = activeStrap === pill.value;
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => setActiveStrap(pill.value)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors duration-150 ease-out ${
                    active
                      ? "border-[var(--accent-gold)] bg-[var(--brand-deep)] font-semibold text-[var(--active-chip-gold,#E4C98B)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Budget (INR):
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Min ₹"
              aria-label="Minimum INR budget"
              value={minBudget}
              onChange={(e) => setMinBudget(e.target.value)}
              className="font-mono w-24 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-primary)] tabular-nums focus:border-[var(--accent-gold)] focus:outline-none"
            />
            <span className="text-xs text-[var(--text-secondary)]">to</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Max ₹"
              aria-label="Maximum INR budget"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="font-mono w-24 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-primary)] tabular-nums focus:border-[var(--accent-gold)] focus:outline-none"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border-hairline)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.5} /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          Showing{" "}
          <strong className="font-mono text-[var(--text-primary)] tabular-nums">
            {visibleWatches.length}
          </strong>{" "}
          of{" "}
          <strong className="font-mono text-[var(--text-primary)] tabular-nums">
            {filtered.length}
          </strong>{" "}
          curated picks
        </span>
        <Link
          href="/compare"
          className="font-medium text-[var(--accent-gold)] hover:underline underline-offset-4"
        >
          Open Side-by-Side Compare →
        </Link>
      </div>

      {/* 12-16+ Grid */}
      {visibleWatches.length === 0 ? (
        <div className="mt-6 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="font-editorial text-lg text-[var(--text-primary)]">
            No traditional watches match this exact filter combination.
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Widen your INR budget or reset category and strap filters.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={resetFilters}
          >
            Reset Lineup Filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleWatches.map((watch) => (
            <WatchCard
              key={watch.id}
              watch={watch}
              initialFavorited={favSet.has(watch.id)}
              isSignedIn={liveSignedIn}
            />
          ))}
        </div>
      )}

      {/* Expand / Show All Toggle */}
      {filtered.length > 16 && (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setExpandedAll((prev) => !prev)}
          >
            {expandedAll
              ? "Show Top 16 Picks"
              : `Show All ${filtered.length} Watches Here`}
          </Button>
          <ButtonLink href="/watches" variant="primary">
            Open Full Filterable Catalogue{" "}
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </ButtonLink>
        </div>
      )}
    </section>
  );
}
