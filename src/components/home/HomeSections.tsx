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
import { YEAR_END_AWARD_CATEGORIES } from "@/lib/data/sample-preview";
import type {
  Brand,
  DailyPollData,
  SiteSettings,
  WatchWithRelations,
} from "@/types/database";
import type { TrendingComparisonView } from "@/lib/data/comparisons";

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
  brands,
  trendingComparisons,
  favoriteWatchIds,
  isSignedIn,
  dailyPoll = null,
}: {
  watches: WatchWithRelations[];
  brands: Brand[];
  trendingComparisons: TrendingComparisonView[];
  favoriteWatchIds: string[];
  isSignedIn: boolean;
  dailyPoll?: DailyPollData | null;
}) {
  return (
    <div>
      {/* 1. Featured Horology Lineup (12–16+ Watches + Interactive Filters) */}
      <FeaturedHorologyLineup
        watches={watches}
        favoriteWatchIds={favoriteWatchIds}
        isSignedIn={isSignedIn}
      />

      {/* 2. Year-End Awards Flashcards */}
      <section className="border-y border-[var(--border-hairline)] bg-[#16302B] text-[#F7F4EE]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 border-b border-white/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C4A05E]">
                02 · Annual Horology Honours
              </p>
              <h2 className="mt-1 font-editorial text-2xl text-[#F7F4EE] sm:text-3xl">
                Year-End Awards Flashcards
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#D8D3C8]">
                Seven distinct categories curated annually by the owner. Winners
                and runners-up publish once Phase 5 awards are finalized.
              </p>
            </div>
            <Link
              href="/awards"
              prefetch={true}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C4A05E] underline underline-offset-4 hover:text-white"
            >
              Browse Awards archive <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {YEAR_END_AWARD_CATEGORIES.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[4px] border-[6px] border-[#F7F4EE] bg-[#102420] p-5 text-[#F7F4EE] transition-transform duration-150 ease-out hover:[transform:translate3d(0,-2px,0)]"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#C4A05E]">
                    <span>0{idx + 1}</span>
                    <span>{item.edition}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <Award className="h-4 w-4 text-[#C4A05E]" />
                    <h3 className="font-editorial text-xl text-[#F7F4EE]">
                      {item.category}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#D8D3C8]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-white/15 pt-3">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C2B5]">
                    2026 Selection
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#F7F4EE]">
                    {item.winner}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Trending Comparisons */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="editorial-kicker">03 · Comparison Engine</p>
            <h2 className="font-editorial text-2xl text-[var(--text-primary)] sm:text-3xl">
              Side-by-side specs, highlighted by objective rules
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Compare 2 to 4 watches across Movement, Dimensions, Materials,
              Performance, and Value. Objective criteria like water resistance
              (ATM/m), sapphire crystal, and titanium cases receive our green
              winner indicator—while subjective dimensions stay neutral.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <ButtonLink href="/compare" variant="primary">
                <Scale className="h-4 w-4" />
                Open Compare Tool
              </ButtonLink>
              <ButtonLink href="/watches" variant="tertiary">
                Pick watches from tray
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card variant="surface" className="p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                  Popular Comparison Matchups
                </span>
                <Badge variant="sample">Preview Slots</Badge>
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
                      className="group flex items-center justify-between gap-3 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/45 p-3.5 transition-colors hover:border-[var(--accent-color)]"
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
      <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          <DailyVoteBox initialPoll={dailyPoll} />

          <Card
            variant="surface"
            className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="editorial-kicker">05 · Pro Fit Guide</span>
                <Ruler className="h-4 w-4 text-[var(--accent-text)]" />
              </div>
              <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
                Find proportions that match your wrist
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Enter your wrist circumference in centimetres or inches, your
                budget in INR, and preferred style to receive practical case
                diameter and lug-to-lug ranges without overhang.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
              <span className="text-xs text-[var(--text-secondary)]">
                Manual calculation · No photo upload
              </span>
              <ButtonLink href="/pro-fit" variant="primary" size="sm">
                Open Pro Guide
              </ButtonLink>
            </div>
          </Card>
        </div>
      </section>

      {/* 5. Brand Heritage & Interactive Stories */}
      <BrandHeritageShowcase dbBrands={brands} />

      {/* 6. Marketplace Highlights & Latest Reviews */}
      <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <div>
                <p className="editorial-kicker">07 · Watch Marketplace</p>
                <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
                  Pre-Owned Buy, Sell &amp; Rent across India
                </h2>
              </div>
              <ButtonLink href="/marketplace" variant="tertiary">
                Browse listings
              </ButtonLink>
            </div>

            <Card variant="surface" className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="success">Authenticity Checked</Badge>
                <span className="text-xs text-[var(--text-secondary)]">
                  Phase 5 Live
                </span>
              </div>
              <div className="space-y-2">
                <p className="font-editorial text-lg text-[var(--text-primary)]">
                  Collector-grade listings with Bill, Box, Papers &amp; Serial checks
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Buy, sell, or rent authentic mechanical and quartz wristwatches across
                  Mumbai, Delhi NCR, Bengaluru, Gurugram, and more—with daily/weekly
                  rental rates, refundable security deposits, and zero replicas permitted.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--status-success)] font-medium">
                  <ShieldCheck className="h-3.5 w-3.5" /> Zero counterfeits or smartwatches
                </span>
                <ButtonLink href="/marketplace" variant="primary" size="sm">
                  Open Marketplace
                </ButtonLink>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <div>
                <p className="editorial-kicker">08 · Editorial Reviews</p>
                <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
                  Long-form hands-on evaluations
                </h2>
              </div>
              <ButtonLink href="/reviews" variant="tertiary">
                Read reviews
              </ButtonLink>
            </div>

            <Card variant="surface" className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)]">
                  <FileText className="h-3.5 w-3.5" /> SpecoScore Methodology
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  Phase 5
                </span>
              </div>
              <p className="font-editorial text-lg text-[var(--text-primary)]">
                Structured reviews built around finishing, comfort, and value
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Reviews break down dial finishing, calibre performance, wear
                comfort, water resistance, and Indian retail pricing—paired with
                WatchoSpec&apos;s weighted SpecoScore breakdown.
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                  Zero fabricated ratings
                </span>
                <span className="inline-flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                  Clear affiliate disclosures
                </span>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
