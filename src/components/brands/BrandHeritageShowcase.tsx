"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { BRAND_STORIES, type BrandStoryEntry } from "@/data/brandStories";
import type { Brand } from "@/types/database";
import { BrandStoryModal } from "./BrandStoryModal";

export function BrandHeritageShowcase({
  dbBrands = [],
}: {
  dbBrands?: Brand[];
}) {
  const [selectedStory, setSelectedStory] =
    React.useState<BrandStoryEntry | null>(null);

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

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="editorial-kicker">06 · Brand Heritage &amp; Stories</p>
          <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)] sm:text-3xl">
            Watchmakers Behind the Dials
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Click Read Brand Story on any Indian pioneer, Japanese icon, or Swiss
            manufactory to explore timelines and signature calibres.
          </p>
        </div>
        <ButtonLink href="/brands" variant="tertiary">
          Explore all watchmakers <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {mergedStories.map((story) => (
          <div
            key={story.slug}
            className="flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[#A8864A]"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Compass className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                  {story.country}
                </span>
                <span className="tabular-nums font-semibold text-[var(--accent-text)]">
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
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#A8864A]/45 bg-[#A8864A]/10 px-2.5 py-1 text-xs font-medium text-[var(--accent-text)] transition-colors hover:bg-[#A8864A]/20"
              >
                <BookOpen className="h-3 w-3" /> Read Brand Story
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
