import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { Alert, Badge, Breadcrumb, Card } from "@/components/ui";
import { WatchPlaceholder } from "@/components/watches/WatchPlaceholder";
import { WatchCard } from "@/components/watches/WatchCard";
import { WatchDetailActions } from "@/components/watches/WatchDetailActions";
import {
  getUserFavoriteWatchIds,
  getWatchBySlug,
} from "@/lib/data/catalogue";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { formatAvailability } from "@/lib/domain/catalogue";
import {
  formatIndianDate,
  formatINR,
  formatSpecValue,
} from "@/lib/domain/format";
import {
  SPECOSCORE_CATEGORIES,
  computeSpecoScore,
  extractSpecoScoreInputs,
} from "@/lib/domain/specoscore";
import { getSiteSettings } from "@/lib/data/site-settings";
import { getAffiliateProductsForWatch } from "@/lib/data/affiliates";
import {
  computeDiscountPercent,
  formatRetailerLabel,
} from "@/lib/domain/affiliates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { watch } = await getWatchBySlug(slug);
  if (!watch) return { title: "Watch Not Found" };

  return {
    title: `${watch.brand.name} ${watch.name} — Specs & Price in India`,
    description: `Verified specifications, dimensions, water resistance, and INR pricing for the ${watch.brand.name} ${watch.name}.`,
  };
}

export default async function WatchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ watch, related }, authUser, { settings }] = await Promise.all([
    getWatchBySlug(slug),
    getCurrentUserContext(),
    getSiteSettings(),
  ]);

  if (!watch) notFound();

  const favoriteIds = await getUserFavoriteWatchIds(authUser?.userId ?? null);
  const { products: affiliateOffers } = await getAffiliateProductsForWatch(watch.id);
  const isFavorited = favoriteIds.includes(watch.id);
  const primaryImage =
    watch.images.find((img) => img.is_primary) ?? watch.images[0] ?? null;

  const specoInputs = extractSpecoScoreInputs(watch.specoscore);
  const specoComputed = computeSpecoScore(
    specoInputs,
    settings.specoscore_weights,
    watch.specoscore?.owner_override_score
  );

  const specGroups: Array<{
    title: string;
    rows: Array<{ label: string; value: string }>;
  }> = [
    {
      title: "Movement",
      rows: [
        {
          label: "Movement Type",
          value: watch.movement_type
            ? watch.movement_type
                .split("_")
                .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
                .join(" ")
            : "Not available",
        },
        {
          label: "Manufacturer",
          value: formatSpecValue(watch.movement_manufacturer),
        },
        { label: "Calibre", value: formatSpecValue(watch.calibre) },
        {
          label: "Power Reserve / Battery Life",
          value: watch.power_reserve_display
            ? watch.power_reserve_display
            : watch.power_reserve_hours !== null
            ? `${watch.power_reserve_hours} hours`
            : "Not available",
        },
      ],
    },
    {
      title: "Dimensions",
      rows: [
        {
          label: "Case Diameter",
          value: formatSpecValue(watch.case_diameter_mm, " mm"),
        },
        {
          label: "Case Thickness",
          value: formatSpecValue(watch.case_thickness_mm, " mm"),
        },
        {
          label: "Lug-to-Lug",
          value: formatSpecValue(watch.lug_to_lug_mm, " mm"),
        },
        {
          label: "Lug Width",
          value: formatSpecValue(watch.lug_width_mm, " mm"),
        },
        {
          label: "Weight",
          value: formatSpecValue(watch.weight_g, " g"),
        },
      ],
    },
    {
      title: "Materials",
      rows: [
        { label: "Case Material", value: formatSpecValue(watch.case_material) },
        { label: "Crystal", value: formatSpecValue(watch.crystal_material) },
        { label: "Dial Color", value: formatSpecValue(watch.dial_color) },
        {
          label: "Strap / Bracelet",
          value: formatSpecValue(watch.strap_material),
        },
        { label: "Bezel", value: formatSpecValue(watch.bezel) },
        { label: "Clasp", value: formatSpecValue(watch.clasp) },
      ],
    },
    {
      title: "Performance",
      rows: [
        {
          label: "Water Resistance",
          value: watch.water_resistance_display ?? "Not available",
        },
        { label: "Lume", value: formatSpecValue(watch.lume) },
        {
          label: "Complications",
          value:
            watch.complications && watch.complications.length > 0
              ? watch.complications.join(", ")
              : "Not available",
        },
      ],
    },
    {
      title: "Reference & Ownership",
      rows: [
        { label: "Collection", value: formatSpecValue(watch.collection) },
        { label: "Model Number", value: formatSpecValue(watch.model_number) },
        {
          label: "Reference Number",
          value: formatSpecValue(watch.reference_number),
        },
        { label: "Launch Year", value: formatSpecValue(watch.launch_year) },
        {
          label: "Warranty",
          value: formatSpecValue(watch.warranty_months, " months"),
        },
        {
          label: "Availability",
          value: formatAvailability(watch.availability),
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Watches", href: "/watches" },
          { label: watch.brand.name, href: `/brands/${watch.brand.slug}` },
          { label: watch.name },
        ]}
      />

      {/* Luxury Product Hero Presentation */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] aspect-[4/5]">
            {primaryImage ? (
              <Image
                src={primaryImage.public_url}
                alt={primaryImage.alt_text}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            ) : (
              <WatchPlaceholder label="Image pending" />
            )}
          </div>

          {primaryImage ? (
            <p className="text-[11px] text-[var(--text-secondary)]">
              Image source: {primaryImage.image_source} ·{" "}
              {primaryImage.license_note}
            </p>
          ) : (
            <p className="text-[11px] text-[var(--text-secondary)]">
              Verified brand or owner studio photography pending.
            </p>
          )}

          {watch.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {watch.images.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-[4/5] overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                >
                  <Image
                    src={img.public_url}
                    alt={img.alt_text}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Primary Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/brands/${watch.brand.slug}`}
                className="editorial-kicker hover:underline underline-offset-4"
              >
                {watch.brand.name}
              </Link>
              {watch.is_sample && <Badge variant="sample">Sample Data</Badge>}
              <Badge variant="default" className="capitalize">
                {watch.category.replace("_", " ")}
              </Badge>
            </div>

            <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
              {watch.name}
            </h1>

            <p className="text-xs text-[var(--text-secondary)]">
              Reference: {formatSpecValue(watch.reference_number)} · Last
              verified: {formatIndianDate(watch.last_verified_at)}
            </p>
          </div>

          {/* Pricing Block (Rule A3) */}
          <Card variant="subtle" className="p-5 space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  Indicative India Price (INR)
                </p>
                <p className="mt-1 font-editorial text-3xl text-[var(--text-primary)] tabular-nums">
                  {watch.price_inr !== null
                    ? formatINR(watch.price_inr)
                    : "Not available"}
                </p>
              </div>
              {watch.original_price_inr !== null && (
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                    Original Retail
                  </p>
                  <p className="text-sm font-medium text-[var(--text-secondary)] line-through tabular-nums">
                    {formatINR(watch.original_price_inr)}
                  </p>
                </div>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {watch.price_as_of
                ? `Price recorded as of ${formatIndianDate(watch.price_as_of)}. Live store price may vary.`
                : "Retailer price has not been entered yet. Live store price may vary."}
            </p>
          </Card>

          {/* Actions */}
          <WatchDetailActions
            watchId={watch.id}
            slug={watch.slug}
            brandName={watch.brand.name}
            watchName={watch.name}
            initialFavorited={isFavorited}
            isSignedIn={Boolean(authUser)}
          />

          {/* Quick Spec Highlights */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Diameter",
                value: formatSpecValue(watch.case_diameter_mm, " mm"),
              },
              {
                label: "Movement",
                value: watch.movement_type
                  ? watch.movement_type
                      .split("_")
                      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
                      .join(" ")
                  : "Not available",
              },
              {
                label: "Crystal",
                value: formatSpecValue(watch.crystal_material),
              },
              {
                label: "Water Resistance",
                value: watch.water_resistance_display ?? "Not available",
              },
            ].map((item) => (
              <Card key={item.label} variant="stat" className="p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  {item.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {item.value}
                </p>
              </Card>
            ))}
          </div>

          {/* SpecoScore Card (B5) */}
          <Card variant="surface" className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-editorial text-lg text-[var(--text-primary)]">
                  SpecoScore
                </h2>
                {specoComputed.isIncomplete ? (
                  <Badge variant="warning">
                    Incomplete data ({specoComputed.scoredCount}/9)
                  </Badge>
                ) : (
                  <Badge variant="deep" className="tabular-nums">
                    {specoComputed.effectiveScore} / 100
                  </Badge>
                )}
              </div>
              <Link
                href="/specoscore"
                className="text-xs font-medium text-[var(--accent-text)] underline underline-offset-4"
              >
                Methodology →
              </Link>
            </div>

            {watch.specoscore?.explanation ? (
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {watch.specoscore.explanation}
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                WatchoSpec&apos;s own weighted evaluation across 9 pillars—not
                a scientific measurement. Missing category scores keep the total
                marked incomplete rather than inventing a rating.
              </p>
            )}

            {specoComputed.scoredCount > 0 && (
              <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                {SPECOSCORE_CATEGORIES.map((cat) => {
                  const val = specoInputs[cat.key];
                  return (
                    <div
                      key={cat.key}
                      className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[var(--text-secondary)]">
                          {cat.label}
                        </span>
                        <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                          {val !== null && val !== undefined ? val : "N/A"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Where to buy + Official URL (Rule B6) */}
          <Card variant="surface" className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial text-lg text-[var(--text-primary)]">
                Where to Buy &amp; Official Reference
              </h2>
              <Link
                href="/legal/affiliate-disclosure"
                className="text-[11px] text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
              >
                Affiliate disclosure
              </Link>
            </div>

            {affiliateOffers.length === 0 ? (
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                No retailer links have been published for this model yet.
                WatchoSpec never invents stock or store links.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] rounded-[5px] border border-[var(--border-hairline)]">
                {affiliateOffers.map((offer) => {
                  const discount = computeDiscountPercent(
                    offer.price_inr,
                    offer.original_price_inr
                  );
                  return (
                    <div
                      key={offer.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {formatRetailerLabel(offer.retailer)}
                          </span>
                          {offer.is_sample && (
                            <Badge variant="sample">Sample</Badge>
                          )}
                          {discount !== null && (
                            <Badge variant="success">{discount}% off</Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {offer.price_inr !== null
                            ? formatINR(offer.price_inr)
                            : "Price pending"}{" "}
                          {offer.price_as_of
                            ? `as of ${formatIndianDate(offer.price_as_of)}`
                            : ""}
                          {" · "}
                          {offer.direct_product_url
                            ? "Direct listing"
                            : "Search fallback"}
                          {" · "}
                          {formatAvailability(offer.availability)}
                          {" · Live store price may vary"}
                        </p>
                      </div>

                      <a
                        href={`/api/affiliate/click/${offer.id}`}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="inline-flex h-8 items-center gap-1.5 rounded-[4px] bg-[var(--brand-deep)] px-3 text-xs font-medium text-[var(--brand-deep-foreground)] hover:bg-[var(--brand-deep-hover)]"
                      >
                        Buy on {formatRetailerLabel(offer.retailer)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-[11px] text-[var(--text-secondary)]">
              WatchoSpec does not sell or ship watches directly. Retailer prices
              and availability may differ from the snapshot date above.
            </p>

            {watch.official_url && (
              <a
                href={watch.official_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)] underline underline-offset-4"
              >
                Official Brand Page <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </Card>
        </div>
      </div>

      {/* Grouped Specifications (Missing fields explicitly show "Not available") */}
      <section className="space-y-6">
        <div className="border-b border-[var(--border-hairline)] pb-4">
          <p className="editorial-kicker">Specification Sheet</p>
          <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
            Verified Technical Specifications
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {specGroups.map((group) => (
            <Card key={group.title} variant="surface" className="overflow-hidden">
              <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]">
                  {group.title}
                </h3>
              </div>
              <dl className="divide-y divide-[var(--border-hairline)]">
                {group.rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-baseline justify-between gap-4 px-5 py-3 text-sm"
                  >
                    <dt className="text-[var(--text-secondary)]">{row.label}</dt>
                    <dd
                      className={`text-right font-medium ${
                        row.value === "Not available"
                          ? "text-[var(--text-secondary)] font-normal"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}
        </div>
      </section>

      {/* Per-watch & Per-spec Provenance Citations */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[var(--status-success)]" />
          <h2 className="font-editorial text-xl text-[var(--text-primary)]">
            Data Sources &amp; Verification Log
          </h2>
        </div>

        {watch.sources.length === 0 && watch.specifications.length === 0 ? (
          <Alert variant="info">
            No additional source citations have been attached to this record
            yet.
          </Alert>
        ) : (
          <Card variant="surface" className="divide-y divide-[var(--border-hairline)]">
            {watch.sources.map((src) => (
              <div
                key={src.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {src.source_name}
                  </p>
                  {src.notes && (
                    <p className="mt-0.5 text-[var(--text-secondary)]">
                      {src.notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[var(--text-secondary)]">
                    Verified {formatIndianDate(src.verified_date)}
                  </span>
                  <a
                    href={src.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent-text)] underline underline-offset-4"
                  >
                    Source <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </Card>
        )}
      </section>

      {/* Related Watches & Quick Comparisons */}
      {related.length > 0 && (
        <section className="space-y-6 border-t border-[var(--border-hairline)] pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
              Related Watches &amp; Comparisons
            </h2>
            <Link
              href={`/compare?watches=${[watch.slug, related[0]?.slug].filter(Boolean).join(",")}`}
              className="text-xs font-medium text-[var(--accent-text)] underline underline-offset-4"
            >
              Compare {watch.name} vs {related[0]?.name} →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <WatchCard
                key={item.id}
                watch={item}
                initialFavorited={favoriteIds.includes(item.id)}
                isSignedIn={Boolean(authUser)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
