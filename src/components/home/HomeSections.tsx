import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  Ruler,
  Scale,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { Badge, ButtonLink, Card } from "@/components/ui";
import { BrandHeritageShowcase } from "@/components/brands/BrandHeritageShowcase";
import { WATCH_GUIDES } from "@/lib/data/guides";
import { YEAR_END_AWARD_CATEGORIES } from "@/lib/data/sample-preview";
import type {
  Brand,
  DailyPollData,
  SiteSettings,
  WatchWithRelations,
} from "@/types/database";
import type { TrendingComparisonView } from "@/lib/data/comparisons";

import type { LineupTabCounts } from "@/lib/domain/lineup";
import { DailyVoteBox } from "./DailyVoteBox";
import { FeaturedHorologyLineup } from "./FeaturedHorologyLineup";
import { FestivalBanner } from "./FestivalBanner";

export function FestivalBannerSection({
  settings,
  isSampleFallback = false,
}: {
  settings: SiteSettings;
  isSampleFallback?: boolean;
}) {
  return (
    <FestivalBanner
      settings={settings}
      isSampleFallback={isSampleFallback}
    />
  );
}

export function HomepageSections({
  watches,
  totalWatchesCount,
  tabCounts,
  brands,
  trendingComparisons,
  favoriteWatchIds,
  isSignedIn,
  dailyPoll = null,
}: {
  watches: WatchWithRelations[];
  totalWatchesCount?: number;
  tabCounts?: LineupTabCounts;
  brands: Brand[];
  trendingComparisons: TrendingComparisonView[];
  favoriteWatchIds: string[];
  isSignedIn: boolean;
  dailyPoll?: DailyPollData | null;
}) {
  return (
    <div>
      {/* 1. Featured Horology Lineup */}
      <FeaturedHorologyLineup
        watches={watches}
        totalWatchesCount={totalWatchesCount}
        tabCounts={tabCounts}
        favoriteWatchIds={favoriteWatchIds}
        isSignedIn={isSignedIn}
      />

      {/* 2. Year-End Awards Flashcards */}
      <section className="border-y border-black/10 bg-[var(--bg-subtle)] text-[var(--text-primary)] dark:border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-3 border-b border-black/10 pb-4 dark:border-white/10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="editorial-kicker">02 · Annual Honours</p>
              <h2 className="mt-1 font-editorial text-[clamp(1.5rem,3vw,2.25rem)] font-semibold leading-[1.1] tracking-[-0.01em] text-[var(--text-primary)]">
                Year-End Awards
              </h2>
            </div>
            <Link
              href="/awards"
              prefetch={true}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-gold)] underline underline-offset-4 hover:opacity-80"
            >
              Awards archive <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {YEAR_END_AWARD_CATEGORIES.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-[var(--text-primary)] shadow-[0_2px_10px_rgba(31,42,46,0.04)] transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--accent-gold)] hover:shadow-md dark:shadow-[0_4px_16px_rgba(16,24,21,0.35)]"
              >
                <div>
                  <div className="font-mono flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)] tabular-nums">
                    <span className="text-[var(--accent-gold)]">0{idx + 1}</span>
                    <span>{item.edition}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Award className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" strokeWidth={1.5} />
                    <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                      {item.category}
                    </h3>
                  </div>
                </div>

                <div className="mt-4 border-t border-[var(--border-hairline)] pt-2.5">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)] tabular-nums">
                    {item.edition} Pick
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.winner}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Trending Comparisons */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="editorial-kicker">03 · Comparison Engine</p>
            <h2 className="font-editorial text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.1] text-[var(--text-primary)]">
              Side-by-Side SpecoScore Matchups
            </h2>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <ButtonLink href="/compare" variant="primary">
                <Scale className="h-4 w-4" />
                Open Compare
              </ButtonLink>
              <ButtonLink href="/watches" variant="tertiary">
                Browse watches
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card variant="surface" className="p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                  Popular Comparison Matchups
                </span>
                <Badge variant="brass">Top Matchups</Badge>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {trendingComparisons.slice(0, 2).map((cmp) => {
                  const left = cmp.watches[0];
                  const right = cmp.watches[1];
                  if (!left || !right) return null;
                  return (
                    <Link
                      key={cmp.id}
                      href={`/compare?watches=${cmp.shareSlug}`}
                      prefetch={true}
                      className="group flex items-center justify-between gap-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/45 p-3.5 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--accent-gold)] hover:shadow-md"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {left.brand.name} {left.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {left.case_diameter_mm ? `${left.case_diameter_mm} mm` : "View specs"}
                        </p>
                      </div>
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--text-primary)] text-[10px] font-bold text-[var(--bg-primary)]">
                        VS
                      </span>
                      <div className="min-w-0 flex-1 text-right">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {right.brand.name} {right.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {right.case_diameter_mm ? `${right.case_diameter_mm} mm` : "View specs"}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. Daily Vote & Pro Guide Asymmetric Split */}
      <section className="border-y border-black/10 bg-[var(--bg-subtle)]/55 dark:border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <DailyVoteBox initialPoll={dailyPoll} />

          <Card
            variant="surface"
            className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="editorial-kicker">05 · Pro Mode</span>
                <Ruler className="h-4 w-4 text-[var(--accent-text)]" />
              </div>
              <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
                Wrist Size &amp; Lug-to-Lug Fit
              </h2>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Badge variant="brass">14–21 cm Wrists</Badge>
                <Badge variant="success">Dial Matcher</Badge>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5">
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                Zero upload needed
              </span>
              <ButtonLink href="/pro-fit" variant="primary" size="sm">
                Open Pro Mode
              </ButtonLink>
            </div>
          </Card>
        </div>
      </section>

      {/* 5. Brand Heritage & Interactive Stories (Synced to all 484 Brands) */}
      <BrandHeritageShowcase dbBrands={brands} />

      {/* 6. Marketplace Highlights & Latest Reviews */}
      <section className="border-t border-black/10 bg-[var(--bg-subtle)]/40 dark:border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <div>
                <p className="editorial-kicker">07 · Marketplace</p>
                <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
                  Pre-Owned India Exchange
                </h2>
              </div>
              <ButtonLink href="/marketplace" variant="tertiary">
                Browse
              </ButtonLink>
            </div>

            <Card variant="surface" className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="success">Verified Authentic</Badge>
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  28 States · 8 UTs
                </span>
              </div>
              <p className="font-editorial text-lg text-[var(--text-primary)]">
                Buy, Sell &amp; Rent Collector Watches
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--status-success)] font-medium">
                  <ShieldCheck className="h-3.5 w-3.5" /> Box, Papers &amp; Serial Check
                </span>
                <ButtonLink href="/marketplace" variant="primary" size="sm">
                  Open Marketplace
                </ButtonLink>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <div>
                <p className="editorial-kicker">08 · Reviews &amp; SpecoScore</p>
                <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
                  Editorial Evaluations
                </h2>
              </div>
              <ButtonLink href="/reviews" variant="tertiary">
                Reviews
              </ButtonLink>
            </div>

            <Card variant="surface" className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)]">
                  <FileText className="h-3.5 w-3.5" /> SpecoScore System
                </span>
                <Badge variant="brass">9-Pillar Scale</Badge>
              </div>
              <p className="font-editorial text-lg text-[var(--text-primary)]">
                Hands-on wrist tests &amp; objective SpecoScore ratings
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                  Spec-verified data
                </span>
                <span className="inline-flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                  Amazon · Flipkart · Official
                </span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 9. Spec-Verified Buyer Guides */}
      <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/45">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14 space-y-6">
          <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="editorial-kicker">09 · Buying Guides</p>
              <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)] sm:text-3xl">
                India Watch Buying Guides
              </h2>
            </div>
            <Link
              href="/guides"
              prefetch={true}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-gold)] underline underline-offset-4 hover:opacity-80"
            >
              All buying guides <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WATCH_GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={guide.href}
                prefetch={true}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[var(--accent-gold)]/70 hover:shadow-sm"
              >
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                    {guide.kicker}
                  </p>
                  <h3 className="font-editorial text-base leading-snug text-[var(--text-primary)] group-hover:underline underline-offset-4">
                    {guide.seoTitle}
                  </h3>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)]">
                  Read guide <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
