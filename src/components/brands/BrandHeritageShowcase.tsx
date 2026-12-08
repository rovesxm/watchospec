"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Search } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui";
import {
  BRAND_STORIES,
  findBrandStory,
  type BrandStoryEntry,
} from "@/data/brandStories";
import type { Brand } from "@/types/database";
import { BrandStoryModal } from "./BrandStoryModal";

const FEATURED_HOME_SLUGS = new Set([
  "rolex",
  "hublot",
  "omega",
  "patek-philippe",
  "grand-seiko",
  "seiko",
  "tissot",
  "longines",
  "hmt",
  "titan",
  "dwc",
  "casio",
]);

export function BrandHeritageShowcase({
  dbBrands = [],
}: {
  dbBrands?: Brand[];
}) {
  const [selectedStory, setSelectedStory] =
    React.useState<BrandStoryEntry | null>(null);
  const [letter, setLetter] = React.useState<string>("featured");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [visibleLimit, setVisibleLimit] = React.useState(12);

  // Build unified A–Z directory from all live Supabase / catalog brands (484+)
  // enriched with full heritage data cleanly without capping at 54 entries.
  const mergedStories = React.useMemo<BrandStoryEntry[]>(() => {
    const sourceBrands =
      dbBrands.length > 0
        ? dbBrands
        : BRAND_STORIES.map((s) => ({
            id: s.slug,
            name: s.name,
            slug: s.slug,
            country: s.country,
            founding_year: s.foundingYear,
            logo_url: null,
            logo_source: null,
            logo_license_note: null,
            story: s.summary,
            official_url: s.officialUrl,
            is_featured: FEATURED_HOME_SLUGS.has(s.slug),
            is_sample: false,
            created_at: "",
            updated_at: "",
          }));

    return sourceBrands
      .map((b): BrandStoryEntry => {
        const curated = findBrandStory(b.slug) ?? findBrandStory(b.name);
        if (curated) {
          return {
            ...curated,
            name: b.name,
            slug: b.slug,
            country: b.country ?? curated.country,
            foundingYear: b.founding_year ?? curated.foundingYear,
            summary: b.story ?? curated.summary,
            officialUrl: b.official_url ?? curated.officialUrl,
          };
        }

        return {
          slug: b.slug,
          name: b.name,
          country: b.country ?? "Horological Maison",
          foundingYear: b.founding_year ?? 1900,
          tagline: `${b.name} traditional watchmaking heritage`,
          officialUrl: b.official_url ?? `/brands/${b.slug}`,
          summary:
            b.story ??
            `${b.name} crafts mechanical and quartz timepieces rooted in traditional horology.`,
          indiaConnect: `Explore ${b.name} timepieces, dimensions, and pricing on WatchoSpec.`,
          signatureInnovations: [],
          milestones: [],
          iconicModels: [],
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [dbBrands]);

  const letters = React.useMemo(() => {
    const set = new Set(
      mergedStories.map((s) => s.name.charAt(0).toUpperCase()).filter(Boolean)
    );
    return Array.from(set).sort();
  }, [mergedStories]);

  const filteredStories = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return mergedStories.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          (s.specialty ?? "").toLowerCase().includes(q)
      );
    }
    if (letter === "featured") {
      return mergedStories.filter((s) => FEATURED_HOME_SLUGS.has(s.slug));
    }
    if (letter === "all") {
      return mergedStories;
    }
    return mergedStories.filter(
      (s) => s.name.charAt(0).toUpperCase() === letter
    );
  }, [mergedStories, letter, searchQuery]);

  React.useEffect(() => {
    setVisibleLimit(12);
  }, [letter, searchQuery]);

  const visibleStories = filteredStories.slice(0, visibleLimit);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="editorial-kicker">06 · A–Z Brand Heritage</p>
          <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)] sm:text-3xl">
            Watchmakers Behind the Dials ({mergedStories.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${mergedStories.length} brands…`}
              aria-label="Search homepage watchmakers"
              className="h-8 w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-color)] focus:outline-none"
            />
          </div>
          <ButtonLink href="/brands" variant="tertiary" size="sm">
            Directory <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
        </div>
      </div>

      {/* Compact A-Z Filter Pills */}
      <div className="mt-4 flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => {
            setSearchQuery("");
            setLetter("featured");
          }}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150 ${
            !searchQuery && letter === "featured"
              ? "border-[var(--accent-gold)] bg-[var(--brand-deep)] text-[var(--active-chip-gold,#E4C98B)]"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
          }`}
        >
          Icons
        </button>
        <button
          type="button"
          onClick={() => {
            setSearchQuery("");
            setLetter("all");
          }}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150 ${
            !searchQuery && letter === "all"
              ? "border-[var(--accent-gold)] bg-[var(--brand-deep)] text-[var(--active-chip-gold,#E4C98B)]"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
          }`}
        >
          All ({mergedStories.length})
        </button>
        {letters.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => {
              setSearchQuery("");
              setLetter(l);
            }}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
              !searchQuery && letter === l
                ? "border-[var(--accent-gold)] bg-[var(--brand-deep)] text-[var(--active-chip-gold,#E4C98B)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleStories.map((story) => (
          <div
            key={story.slug}
            className="flex flex-col justify-between rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 shadow-[0_2px_10px_rgba(31,42,46,0.04)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-gold)] hover:shadow-md dark:shadow-[0_4px_16px_rgba(16,24,21,0.35)]"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1 font-medium truncate">
                  <Compass className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                  <span className="truncate">{story.country}</span>
                </span>
                <span className="shrink-0 font-mono font-semibold text-[var(--accent-text)] tabular-nums">
                  Est. {story.foundingYear}
                </span>
              </div>

              <Link
                href={`/brands/${story.slug}`}
                prefetch={true}
                className="block font-editorial text-xl font-medium text-[var(--text-primary)] hover:underline underline-offset-4"
              >
                {story.name}
              </Link>

              <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                {story.specialty ?? story.tagline}
              </p>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5">
              <button
                type="button"
                onClick={() => setSelectedStory(story)}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--accent-color)]/45 bg-[var(--accent-color)]/10 px-2.5 py-1 text-xs font-medium text-[var(--accent-text)] transition-opacity duration-150 hover:bg-[var(--accent-color)]/20"
              >
                <BookOpen className="h-3 w-3" /> Story
              </button>
              <Link
                href={`/brands/${story.slug}`}
                prefetch={true}
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Watches →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {visibleStories.length < filteredStories.length && (
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setVisibleLimit((prev) => prev + 24)}
          >
            Show More ({filteredStories.length - visibleStories.length} remaining)
          </Button>
          <ButtonLink href="/brands" variant="primary" size="sm">
            View Full {mergedStories.length}-Brand Directory →
          </ButtonLink>
        </div>
      )}

      <BrandStoryModal
        story={selectedStory}
        open={Boolean(selectedStory)}
        onClose={() => setSelectedStory(null)}
      />
    </section>
  );
}
