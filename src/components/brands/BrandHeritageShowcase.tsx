"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { BRAND_STORIES, type BrandStoryEntry } from "@/data/brandStories";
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

  const mergedStories = React.useMemo(() => {
    const bySlug = new Map(dbBrands.map((b) => [b.slug.toLowerCase(), b]));
    return BRAND_STORIES.map((story) => {
      const db = bySlug.get(story.slug.toLowerCase());
      if (!db) return story;
      return {
        ...story,
        country: db.country ?? story.country,
        foundingYear: db.founding_year ?? story.foundingYear,
        summary: db.story ?? story.summary,
        officialUrl: db.official_url ?? story.officialUrl,
      };
    });
  }, [dbBrands]);

  const letters = React.useMemo(() => {
    const set = new Set(
      mergedStories.map((s) => s.name.charAt(0).toUpperCase())
    );
    return Array.from(set).sort();
  }, [mergedStories]);

  const visibleStories = React.useMemo(() => {
    if (letter === "featured") {
      return mergedStories.filter((s) => FEATURED_HOME_SLUGS.has(s.slug));
    }
    return mergedStories.filter(
      (s) => s.name.charAt(0).toUpperCase() === letter
    );
  }, [mergedStories, letter]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="editorial-kicker">06 · A–Z Brand Heritage</p>
          <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)] sm:text-3xl">
            Watchmakers Behind the Dials ({mergedStories.length})
          </h2>
        </div>
        <ButtonLink href="/brands" variant="tertiary">
          All {mergedStories.length} Brands A–Z <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      {/* Compact A-Z Filter Pills */}
      <div className="mt-4 flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => setLetter("featured")}
          className={`rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-opacity duration-150 ${
            letter === "featured"
              ? "border-[var(--brand-deep)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Icons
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

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleStories.map((story) => (
          <div
            key={story.slug}
            className="flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition-opacity duration-150 hover:border-[#A8864A]"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1 font-medium truncate">
                  <Compass className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                  <span className="truncate">{story.country}</span>
                </span>
                <span className="shrink-0 tabular-nums font-semibold text-[var(--accent-text)]">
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
                {story.tagline}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
              <button
                type="button"
                onClick={() => setSelectedStory(story)}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#A8864A]/45 bg-[#A8864A]/10 px-2.5 py-1 text-xs font-medium text-[var(--accent-text)] transition-opacity duration-150 hover:bg-[#A8864A]/20"
              >
                <BookOpen className="h-3 w-3" /> Story
              </button>
              <Link
                href={`/brands/${story.slug}`}
                prefetch={true}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Watches →
              </Link>
            </div>
          </div>
        ))}
      </div>

      <BrandStoryModal
        story={selectedStory}
        open={Boolean(selectedStory)}
        onClose={() => setSelectedStory(null)}
      />
    </section>
  );
}
