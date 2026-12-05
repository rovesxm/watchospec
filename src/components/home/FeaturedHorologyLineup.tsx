"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui";
import { WatchCard } from "@/components/watches/WatchCard";
import {
  matchesStrapMaterial,
  type StrapFilter,
} from "@/lib/domain/catalogue";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import type { WatchWithRelations } from "@/types/database";

type LineupTab =
  | "all"
  | "retro_heritage"
  | "automatic"
  | "manual"
  | "digital"
  | "dive_sport"
  | "dress";

const LINEUP_TABS: Array<{ value: LineupTab; label: string }> = [
  { value: "all", label: "All" },
  { value: "retro_heritage", label: "Retro & Heritage" },
  { value: "automatic", label: "Automatic" },
  { value: "manual", label: "Manual Wind" },
  { value: "digital", label: "Digital" },
  { value: "dive_sport", label: "Dive & Sport" },
  { value: "dress", label: "Dress" },
];

const STRAP_PILLS: Array<{ value: StrapFilter; label: string }> = [
  { value: "all", label: "All Straps" },
  { value: "stainless_steel", label: "Stainless Steel" },
  { value: "leather", label: "Leather" },
  { value: "rubber_resin", label: "Resin" },
];

function matchesLineupTab(watch: WatchWithRelations, tab: LineupTab): boolean {
  if (tab === "all") return true;
  const styles = watch.watch_styles ?? [];
  switch (tab) {
    case "retro_heritage":
      return (
        styles.includes("retro_vintage") ||
        watch.brand.slug === "hmt" ||
        watch.slug.includes("f-91w") ||
        watch.slug.includes("a158")
      );
    case "automatic":
      return watch.movement_type === "automatic";
    case "manual":
      return watch.movement_type === "manual";
    case "digital":
      return (
        watch.movement_type === "digital" ||
        watch.category === "digital" ||
        styles.includes("digital")
      );
    case "dive_sport":
      return (
        watch.category === "diver" ||
        watch.category === "chronograph" ||
        watch.category === "gmt" ||
        watch.category === "pilot" ||
        styles.includes("diver") ||
        styles.includes("chronograph") ||
        (watch.water_resistance_m ?? 0) >= 100
      );
    case "dress":
      return watch.category === "dress" || styles.includes("dress");
    default:
      return true;
  }
}

export function FeaturedHorologyLineup({
  watches,
  favoriteWatchIds,
  isSignedIn,
}: {
  watches: WatchWithRelations[];
  favoriteWatchIds: string[];
  isSignedIn: boolean;
}) {
  const [activeTab, setActiveTab] = React.useState<LineupTab>("all");
  const [activeStrap, setActiveStrap] = React.useState<StrapFilter>("all");
  const [minBudget, setMinBudget] = React.useState("");
  const [maxBudget, setMaxBudget] = React.useState("");
  const debouncedMin = useDebouncedValue(minBudget, 150);
  const debouncedMax = useDebouncedValue(maxBudget, 150);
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

  const filtered = React.useMemo(() => {
    const min = debouncedMin.trim() ? Number(debouncedMin) : null;
    const max = debouncedMax.trim() ? Number(debouncedMax) : null;

    return watches.filter((w) => {
      if (w.category === "smart_hybrid") return false;
      if (!matchesLineupTab(w, activeTab)) return false;
      if (!matchesStrapMaterial(w, activeStrap)) return false;
      if (min !== null && Number.isFinite(min) && (w.price_inr === null || w.price_inr < min)) {
        return false;
      }
      if (max !== null && Number.isFinite(max) && (w.price_inr === null || w.price_inr > max)) {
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
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="editorial-kicker">01 · Featured Horology Lineup</p>
          <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)] sm:text-3xl">
            Traditional wristwatches curated for India
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {watches.length} genuine mechanical, automatic, solar, and quartz
            references—zero smartwatches, zero duplicates.
          </p>
        </div>
        <ButtonLink href="/watches" variant="tertiary">
          Explore full catalogue ({watches.length}) <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      {/* Interactive Filter Controls */}
      <div className="mt-6 space-y-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        {/* Category / Movement Tabs */}
        <div
          role="tablist"
          aria-label="Horology category filter tabs"
          className="flex flex-wrap items-center gap-1.5"
        >
          {LINEUP_TABS.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.value)}
                className={`rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-transform transition-opacity duration-150 ease-out active:scale-[0.98] ${
                  active
                    ? "border-[var(--brand-deep)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[#A8864A] hover:opacity-90"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Strap Pills & INR Budget Range */}
        <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <SlidersHorizontal className="h-3 w-3" /> Strap:
            </span>
            {STRAP_PILLS.map((pill) => {
              const active = activeStrap === pill.value;
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => setActiveStrap(pill.value)}
                  className={`rounded-[4px] border px-2.5 py-1 text-xs transition-transform transition-opacity duration-150 ease-out active:scale-[0.98] ${
                    active
                      ? "border-[#A8864A] bg-[#A8864A]/15 font-semibold text-[var(--text-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-[#A8864A] hover:text-[var(--text-primary)]"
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
              className="w-24 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-primary)] tabular-nums focus:border-[#A8864A] focus:outline-none"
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
              className="w-24 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-primary)] tabular-nums focus:border-[#A8864A] focus:outline-none"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border-hairline)] px-2 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span>
          Showing <strong>{visibleWatches.length}</strong> of{" "}
          <strong>{filtered.length}</strong> matching wristwatches
        </span>
        <Link
          href="/compare"
          className="font-medium text-[var(--accent-text)] hover:underline underline-offset-4"
        >
          Open Side-by-Side Compare →
        </Link>
      </div>

      {/* 12-16+ Grid */}
      {visibleWatches.length === 0 ? (
        <div className="mt-6 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center">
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
          {visibleWatches.map((watch, idx) => (
            <WatchCard
              key={watch.id}
              watch={watch}
              initialFavorited={favSet.has(watch.id)}
              isSignedIn={liveSignedIn}
              priority={idx < 4}
            />
          ))}
        </div>
      )}

      {/* Expand / Show All Toggle */}
      {filtered.length > 16 && (
        <div className="mt-8 flex justify-center gap-3">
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
            Open Full Filterable Catalogue <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      )}
    </section>
  );
}
