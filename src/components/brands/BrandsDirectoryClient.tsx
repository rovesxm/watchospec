"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { BrandStoryTriggerButton } from "@/components/brands/BrandStoryModal";
import { findBrandStory } from "@/data/brandStories";
import type { Brand } from "@/types/database";

export function BrandsDirectoryClient({ brands }: { brands: Brand[] }) {
  const [query, setQuery] = React.useState("");
  const [letter, setLetter] = React.useState<string>("all");
  const [showAllUnfiltered, setShowAllUnfiltered] = React.useState(false);

  const letters = React.useMemo(() => {
    const set = new Set(brands.map((b) => b.name.charAt(0).toUpperCase()));
    return Array.from(set).sort();
  }, [brands]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter((b) => {
      if (letter !== "all" && b.name.charAt(0).toUpperCase() !== letter) {
        return false;
      }
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        (b.country ?? "").toLowerCase().includes(q)
      );
    });
  }, [brands, query, letter]);

  const visibleBrands = React.useMemo(() => {
    if (query.trim() || letter !== "all" || showAllUnfiltered) {
      return filtered;
    }
    return filtered.slice(0, 80);
  }, [filtered, query, letter, showAllUnfiltered]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search A–Z brands (e.g. Hublot, Rolex, Seiko)…"
            aria-label="Search watch brands"
            className="h-9 w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-color)] focus:outline-none"
          />
        </div>
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {filtered.length} of {brands.length} watchmakers
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => setLetter("all")}
          className={`rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-opacity duration-150 ${
            letter === "all"
              ? "border-[var(--brand-deep)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          All
        </button>
        {letters.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLetter(l)}
            className={`rounded-[4px] border px-2 py-1 text-xs font-medium transition-opacity duration-150 ${
              letter === l
                ? "border-[var(--brand-deep)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleBrands.map((brand) => {
          const story = findBrandStory(brand.slug) ?? findBrandStory(brand.name);
          const summaryText =
            brand.story ??
            story?.summary ??
            `Est. ${brand.founding_year ?? story?.foundingYear ?? "Heritage"}`;

          return (
            <Card
              key={brand.id}
              variant="editorial"
              className="flex h-full flex-col justify-between p-4 space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-[var(--text-secondary)]">
                    {brand.country ?? story?.country ?? "Heritage"}
                    {(brand.founding_year ?? story?.foundingYear)
                      ? ` · ${brand.founding_year ?? story?.foundingYear}`
                      : ""}
                  </span>
                  {brand.is_sample && <Badge variant="sample">Sample</Badge>}
                </div>

                <Link
                  href={`/brands/${brand.slug}`}
                  prefetch={true}
                  className="block font-editorial text-xl text-[var(--text-primary)] hover:underline underline-offset-4"
                >
                  {brand.name}
                </Link>

                <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                  {summaryText}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5">
                <BrandStoryTriggerButton story={story} label="Story" />
                <Link
                  href={`/brands/${brand.slug}`}
                  prefetch={true}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline underline-offset-4"
                >
                  Watches <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {visibleBrands.length < filtered.length && (
        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={() => setShowAllUnfiltered(true)}
            className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[#A8864A] hover:text-[var(--accent-text)]"
          >
            Show All {filtered.length} Watchmakers ({filtered.length - visibleBrands.length} more A–Z)
          </button>
        </div>
      )}
    </div>
  );
}
