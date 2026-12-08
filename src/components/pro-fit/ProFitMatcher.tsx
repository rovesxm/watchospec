"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Palette,
  Ruler,
  Sparkles,
  Unlock,
} from "lucide-react";
import { Badge, Button, ButtonLink, Card, Select } from "@/components/ui";
import { WatchVisualCard } from "@/components/watches/WatchVisualCard";
import { formatINR } from "@/lib/domain/format";
import {
  cmToInches,
  computeWristFitSummary,
  evaluateWatchWristFit,
  findAlternativeFitWatches,
  OCCASION_OPTIONS,
  recommendDialAndStrap,
  SKIN_UNDERTONE_OPTIONS,
  WRIST_CIRCUMFERENCE_PRESETS,
  type FitVerdict,
  type OutfitOccasion,
  type SkinUndertone,
} from "@/lib/domain/pro-fit";
import type { ProGuideSettings, WatchWithRelations } from "@/types/database";

function verdictBadgeVariant(
  verdict: FitVerdict
): "success" | "info" | "warning" | "danger" {
  switch (verdict) {
    case "Ideal Everyday Fit":
      return "success";
    case "Compact Vintage Fit":
      return "info";
    case "Bold Statement Fit":
      return "warning";
    case "May Overhang Smaller Wrists":
      return "danger";
  }
}

function barFillColor(verdict: FitVerdict): string {
  switch (verdict) {
    case "Ideal Everyday Fit":
      return "bg-emerald-600 dark:bg-emerald-500";
    case "Compact Vintage Fit":
      return "bg-sky-600 dark:bg-sky-500";
    case "Bold Statement Fit":
      return "bg-amber-600 dark:bg-amber-500";
    case "May Overhang Smaller Wrists":
      return "bg-rose-600 dark:bg-rose-500";
  }
}

export function ProFitMatcher({
  watches,
  focusedWatch = null,
  proGuideSettings,
  proModePriceInr = 49,
  mode = "studio",
}: {
  watches: WatchWithRelations[];
  focusedWatch?: WatchWithRelations | null;
  proGuideSettings?: Partial<ProGuideSettings> | null;
  proModePriceInr?: number;
  mode?: "studio" | "watch-detail";
}) {
  const freePreviewEnabled = proGuideSettings?.pro_mode_free_preview !== false;

  const selectableWatches = React.useMemo(() => {
    const withDims = watches.filter((w) => w.case_diameter_mm !== null);
    return withDims.length > 0 ? withDims : watches;
  }, [watches]);

  const [wristCm, setWristCm] = React.useState<number>(16.5);
  const [selectedSlug, setSelectedSlug] = React.useState<string>(
    focusedWatch?.slug ?? selectableWatches[0]?.slug ?? ""
  );
  const [compareSlugs, setCompareSlugs] = React.useState<string[]>(() => {
    const primary = focusedWatch?.slug ?? selectableWatches[0]?.slug;
    const second = selectableWatches.find((w) => w.slug !== primary)?.slug;
    const third = selectableWatches.find(
      (w) => w.slug !== primary && w.slug !== second
    )?.slug;
    return [primary, second, third].filter((s): s is string => Boolean(s));
  });
  const [undertone, setUndertone] =
    React.useState<SkinUndertone>("wheatish_warm");
  const [occasion, setOccasion] =
    React.useState<OutfitOccasion>("office_formals");
  const [proUnlocked, setProUnlocked] = React.useState<boolean>(false);

  const activeWatch = React.useMemo(() => {
    if (focusedWatch) return focusedWatch;
    return (
      selectableWatches.find((w) => w.slug === selectedSlug) ??
      selectableWatches[0] ??
      null
    );
  }, [focusedWatch, selectableWatches, selectedSlug]);

  const summary = React.useMemo(
    () => computeWristFitSummary(wristCm, proGuideSettings),
    [wristCm, proGuideSettings]
  );

  const activeEval = React.useMemo(() => {
    if (!activeWatch) return null;
    return evaluateWatchWristFit(activeWatch, wristCm, proGuideSettings);
  }, [activeWatch, wristCm, proGuideSettings]);

  const alternativeFits = React.useMemo(
    () =>
      findAlternativeFitWatches(
        selectableWatches,
        wristCm,
        activeWatch?.slug,
        4,
        proGuideSettings
      ),
    [selectableWatches, wristCm, activeWatch?.slug, proGuideSettings]
  );

  const dialRecommendation = React.useMemo(
    () => recommendDialAndStrap(undertone, occasion),
    [undertone, occasion]
  );

  const multiWatchEvaluations = React.useMemo(
    () =>
      compareSlugs
        .map((slug) => selectableWatches.find((w) => w.slug === slug))
        .filter((w): w is WatchWithRelations => Boolean(w))
        .map((watch) => ({
          watch,
          evaluation: evaluateWatchWristFit(watch, wristCm, proGuideSettings),
        })),
    [compareSlugs, selectableWatches, wristCm, proGuideSettings]
  );

  const handleProToggle = () => {
    setProUnlocked((prev) => !prev);
  };

  return (
    <section
      id="pro-fit-matcher"
      aria-label="Pro Fit Wrist & Dial Matcher"
      className="space-y-6"
    >
      {/* Header Strip */}
      <Card variant="surface" className="p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="editorial-kicker">
                WatchoSpec Pro Fit Studio
              </span>
              <Badge variant="brass" className="gap-1">
                <Sparkles className="h-3 w-3" />
                {proModePriceInr === 0
                  ? "Free Editorial Access"
                  : freePreviewEnabled
                    ? `Free Preview · Pro ₹${proModePriceInr}`
                    : `Pro Mode · ₹${proModePriceInr}`}
              </Badge>
            </div>
            <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
              {mode === "watch-detail" && activeWatch
                ? `Will the ${activeWatch.brand.name} ${activeWatch.name} Fit Your Wrist?`
                : "Wrist Circumference Fit & Skin-Tone Dial Matcher"}
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
              Select your wrist circumference (5.5&quot; to 8.0+&quot; / 14 cm to
              20.5 cm) to calculate lug-to-lug proportions, preview wrist
              occupancy, and match dial colors &amp; strap finishes to your
              undertone and occasion.
            </p>
          </div>

          <Button
            type="button"
            variant={proUnlocked ? "ink" : "primary"}
            size="sm"
            onClick={handleProToggle}
            className="shrink-0 gap-1.5"
          >
            {proUnlocked ? (
              <>
                <Unlock className="h-3.5 w-3.5" /> Pro Insights Active
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" />{" "}
                {proModePriceInr === 0 || freePreviewEnabled
                  ? "Unlock Pro Mode Preview"
                  : `Unlock Pro Mode (₹${proModePriceInr})`}
              </>
            )}
          </Button>
        </div>

        {/* 1. Wrist Circumference Selector */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-[var(--accent-text)]" />
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                  Your Wrist Circumference
                </span>
              </div>
              <Badge variant="deep" className="tabular-nums">
                {summary.wristInches}&quot; ({summary.wristCm.toFixed(1)} cm)
              </Badge>
            </div>

            {/* Preset Pills 5.5" to 8.0+" */}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {WRIST_CIRCUMFERENCE_PRESETS.map((preset) => {
                const isSelected = Math.abs(wristCm - preset.cm) <= 0.45;
                return (
                  <button
                    key={preset.inchesLabel}
                    type="button"
                    onClick={() => setWristCm(preset.cm)}
                    className={`rounded-[5px] border px-2 py-2 text-center transition-colors ${
                      isSelected
                        ? "border-[var(--accent-color)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 text-[var(--text-primary)] hover:border-[var(--accent-color)]"
                    }`}
                  >
                    <p className="text-xs font-semibold tabular-nums">
                      {preset.inchesLabel}
                    </p>
                    <p
                      className={`text-[10px] ${
                        isSelected
                          ? "text-[var(--brand-deep-foreground)]/80"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {preset.cm.toFixed(1)} cm
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Fine Range Slider */}
            <div className="space-y-1.5">
              <input
                type="range"
                min={14.0}
                max={20.5}
                step={0.1}
                value={wristCm}
                onChange={(e) => setWristCm(Number(e.target.value))}
                aria-label="Wrist circumference in centimetres"
                className="w-full accent-[var(--brand-deep)]"
              />
              <div className="flex justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
                <span>14.0 cm (5.5&quot;)</span>
                <span>~{summary.wristSpanMm} mm flat wrist top</span>
                <span>20.5 cm (8.0+&quot;)</span>
              </div>
            </div>

            {/* Calculated Anthropometric Ranges */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-3">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Ideal Diameter
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                  {summary.idealDiameterMinMm}–{summary.idealDiameterMaxMm} mm
                </p>
              </div>
              <div className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-3">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Sweet-Spot L2L
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                  {summary.idealLugToLugMinMm}–{summary.idealLugToLugMaxMm} mm
                </p>
              </div>
              <div className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-3">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Max Safe L2L
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                  {summary.maxComfortLugToLugMm} mm
                </p>
              </div>
            </div>
          </div>

          {/* 2. Selected Watch Wrist-Proportion Bar & Verdict */}
          <div className="lg:col-span-6 space-y-4 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-5">
            {mode === "studio" && (
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Check Fit for Catalogue Watch
                </label>
                <Select
                  value={activeWatch?.slug ?? ""}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  options={selectableWatches.map((w) => ({
                    value: w.slug,
                    label: `${w.brand.name} ${w.name} (${w.case_diameter_mm ?? "?"} mm · ${w.lug_to_lug_mm ?? "~"} L2L)`,
                  }))}
                />
              </div>
            )}

            {activeWatch && activeEval && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      {activeWatch.brand.name}
                    </p>
                    <p className="font-editorial text-lg text-[var(--text-primary)]">
                      {activeWatch.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                      Case: {activeEval.caseDiameterMm ?? "N/A"} mm · Lug-to-Lug:{" "}
                      {activeEval.lugToLugMm} mm
                      {activeEval.isLugToLugEstimated ? " (est.)" : ""} · Flat
                      wrist: ~{activeEval.summary.wristSpanMm} mm
                    </p>
                  </div>
                  <Badge variant={verdictBadgeVariant(activeEval.verdict)}>
                    {activeEval.verdict}
                  </Badge>
                </div>

                {/* Visual Wrist-Proportion Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">
                      Visual Wrist Span Occupancy
                    </span>
                    <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                      {activeEval.wristOccupancyPct}% of wrist top
                    </span>
                  </div>
                  <div className="relative h-6 w-full overflow-hidden rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                    {/* Safe zone markers */}
                    <div
                      className="absolute inset-y-0 border-x border-dashed border-emerald-500/40 bg-emerald-500/10"
                      style={{ left: "72%", width: "22%" }}
                      title="72%–94% ergonomic sweet spot"
                    />
                    <div
                      className={`h-full w-full origin-left transition-transform duration-200 ease-out ${barFillColor(
                        activeEval.verdict
                      )}`}
                      style={{
                        transform: `scaleX(${Math.max(0.18, Math.min(1, activeEval.barWidthPct / 100))})`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-[var(--text-secondary)]">
                    <span>0% (Left wrist edge)</span>
                    <span>72%–94% Sweet Spot</span>
                    <span>100% (Overhang limit)</span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeEval.explanation}
                </p>

                {mode === "watch-detail" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      Want multi-watch fit comparison &amp; styling guide?
                    </span>
                    <Link
                      href="/pro-fit"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline underline-offset-4"
                    >
                      Open Full Pro Fit Studio <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Alternative Size Recommendations for This Wrist */}
        {alternativeFits.length > 0 && (
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-editorial text-lg text-[var(--text-primary)]">
                Best-Fitting Catalogue Alternatives for{" "}
                {cmToInches(wristCm)}&quot; ({wristCm.toFixed(1)} cm) Wrists
              </h3>
              <Link
                href={`/watches?maxDiameter=${Math.round(summary.idealDiameterMaxMm)}`}
                className="text-xs font-medium text-[var(--accent-text)] hover:underline underline-offset-4"
              >
                Browse all ≤{Math.round(summary.idealDiameterMaxMm)} mm watches →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {alternativeFits.map(({ watch: alt, evaluation }) => {
                const imgUrl =
                  alt.images.find((i) => i.is_primary)?.public_url ??
                  alt.images[0]?.public_url ??
                  null;
                return (
                  <Link
                    key={alt.id}
                    href={`/watches/${alt.slug}`}
                    className="group flex items-center gap-3 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-2.5 transition-colors hover:border-[var(--accent-color)]"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-[#EFEAE0]/60 dark:bg-[#1E2C27]">
                      <WatchVisualCard
                        imageUrl={imgUrl}
                        slug={alt.slug}
                        brand={alt.brand.name}
                        model={alt.name}
                        referenceNumber={alt.reference_number ?? alt.model_number}
                        category={alt.category}
                        movementType={alt.movement_type}
                        caseDiameterMm={alt.case_diameter_mm}
                        waterResistance={alt.water_resistance_display}
                        dialColor={alt.dial_color}
                        strapMaterial={alt.strap_material}
                        caseMaterial={alt.case_material}
                        bezel={alt.bezel}
                        aspectClass="aspect-square"
                        paddingClass="p-1.5"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        {alt.brand.name}
                      </p>
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
                        {alt.name}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                        {alt.case_diameter_mm} mm · {evaluation.wristOccupancyPct}%
                        span
                      </p>
                      <Badge
                        variant={verdictBadgeVariant(evaluation.verdict)}
                        className="mt-0.5 text-[10px]"
                      >
                        {evaluation.verdict}
                      </Badge>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* 3. Skin-Tone & Outfit Dial Matcher */}
      <Card variant="surface" className="p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[var(--accent-text)]" />
              <span className="editorial-kicker">
                Skin-Tone &amp; Outfit Dial Matcher
              </span>
            </div>
            <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
              Curated Dial Colors &amp; Strap Finishes for Indian Wardrobes
            </h2>
          </div>
          {!proUnlocked && (
            <Badge variant="sample">Free Summary · Unlock Pro for Styling Notes</Badge>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Selectors */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                1. Select Skin Undertone
              </p>
              <div className="space-y-2">
                {SKIN_UNDERTONE_OPTIONS.map((opt) => {
                  const selected = undertone === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setUndertone(opt.id)}
                      className={`flex w-full items-center gap-3 rounded-[5px] border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? "border-[var(--accent-color)] bg-[var(--bg-subtle)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-color)]/60"
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: opt.swatchHex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {opt.subtext}
                        </p>
                      </div>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                2. Select Occasion
              </p>
              <div className="space-y-2">
                {OCCASION_OPTIONS.map((opt) => {
                  const selected = occasion === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setOccasion(opt.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-[5px] border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? "border-[var(--accent-color)] bg-[var(--bg-subtle)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-color)]/60"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {opt.subtext}
                        </p>
                      </div>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Recommendations Panel */}
          <div className="lg:col-span-7 space-y-4 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-5">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                Recommended Pairing
              </p>
              <h3 className="font-editorial text-xl text-[var(--text-primary)]">
                {dialRecommendation.headline}
              </h3>
            </div>

            {/* Recommended Dials */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {dialRecommendation.dials.map((dial) => (
                <Link
                  key={dial.name}
                  href={`/watches?q=${encodeURIComponent(dial.filterQuery)}`}
                  className="group flex items-start gap-3 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 transition-colors hover:border-[var(--accent-color)]"
                >
                  <span
                    className="mt-0.5 h-8 w-8 shrink-0 rounded-full border border-black/15 shadow-inner"
                    style={{ backgroundColor: dial.hex }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
                        {dial.name}
                      </p>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)] group-hover:text-[var(--accent-text)]" />
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {dial.reason}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Strap Finishes */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {dialRecommendation.straps.map((strap) => (
                <Link
                  key={strap.name}
                  href={`/watches?strap=${strap.strapParam}`}
                  className="group rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 transition-colors hover:border-[var(--accent-color)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
                      {strap.name}
                    </span>
                    <span className="text-[10px] font-medium text-[var(--accent-text)]">
                      Filter →
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                    {strap.finishNote}
                  </p>
                </Link>
              ))}
            </div>

            {/* Pro Mode Detailed Styling Note & Multi-Watch Fit Gate */}
            <div className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              {proUnlocked ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Pro Styling Note
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                    {dialRecommendation.proStylingNote}
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Pro Mode Styling Notes &amp; Multi-Watch Wrist Comparison
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {freePreviewEnabled
                        ? `Preview Pro Mode insights free (configured Owner tier: ₹${proModePriceInr}).`
                        : `Configured Owner tier: ₹${proModePriceInr}.`}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={handleProToggle}
                  >
                    Unlock Pro Insights
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <ButtonLink
                href={dialRecommendation.primaryCatalogueHref}
                variant="primary"
                size="sm"
              >
                Shop Top Dial + Strap Match <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
              <ButtonLink
                href={dialRecommendation.secondaryCatalogueHref}
                variant="secondary"
                size="sm"
              >
                Alternate Match Filter
              </ButtonLink>
            </div>
          </div>
        </div>
      </Card>

      {/* 4. Pro Mode Multi-Watch Fit Comparison */}
      <Card variant="surface" className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="editorial-kicker">Pro Mode Comparison</p>
            <h3 className="font-editorial text-xl text-[var(--text-primary)]">
              Side-by-Side Multi-Watch Wrist Fit ({summary.wristInches}&quot; /{" "}
              {summary.wristCm.toFixed(1)} cm)
            </h3>
          </div>
          {!proUnlocked && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleProToggle}
              className="gap-1.5"
            >
              <Lock className="h-3.5 w-3.5" /> Unlock Multi-Watch Comparison
            </Button>
          )}
        </div>

        {proUnlocked ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {[0, 1, 2].map((slotIdx) => (
                <Select
                  key={slotIdx}
                  label={`Compare Slot ${slotIdx + 1}`}
                  value={compareSlugs[slotIdx] ?? ""}
                  onChange={(e) => {
                    const next = [...compareSlugs];
                    next[slotIdx] = e.target.value;
                    setCompareSlugs(next);
                  }}
                  options={selectableWatches.map((w) => ({
                    value: w.slug,
                    label: `${w.brand.name} ${w.name} (${w.case_diameter_mm ?? "?"} mm)`,
                  }))}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {multiWatchEvaluations.map(({ watch, evaluation }) => (
                <div
                  key={watch.id}
                  className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        {watch.brand.name}
                      </p>
                      <Link
                        href={`/watches/${watch.slug}`}
                        className="font-editorial text-base text-[var(--text-primary)] hover:underline underline-offset-4"
                      >
                        {watch.name}
                      </Link>
                    </div>
                    <Badge variant={verdictBadgeVariant(evaluation.verdict)}>
                      {evaluation.wristOccupancyPct}%
                    </Badge>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                    <div
                      className={`h-full ${barFillColor(evaluation.verdict)}`}
                      style={{ width: `${evaluation.barWidthPct}%` }}
                    />
                  </div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {evaluation.verdict}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                    {watch.case_diameter_mm ?? "N/A"} mm case ·{" "}
                    {evaluation.lugToLugMm} mm L2L ·{" "}
                    {watch.price_inr !== null
                      ? formatINR(watch.price_inr)
                      : "INR N/A"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-secondary)]">
            Free users can preview wrist proportions, fit verdict, and catalogue
            alternatives above. Click{" "}
            <strong className="text-[var(--text-primary)]">
              Unlock Multi-Watch Comparison
            </strong>{" "}
            to compare up to 3 wristwatches simultaneously on your exact{" "}
            {summary.wristInches}&quot; wrist.
          </p>
        )}
      </Card>
    </section>
  );
}
