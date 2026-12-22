import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Award, ExternalLink, ShieldCheck } from "lucide-react";
import { Alert, Badge, Breadcrumb, Card } from "@/components/ui";
import { TrackedStoreLink } from "@/components/analytics/TrackedStoreLink";
import { BrandStoryTriggerButton } from "@/components/brands/BrandStoryModal";
import { WatchVisualCard } from "@/components/watches/WatchVisualCard";
import { OwnerPhotoManagerButton } from "@/components/watches/OwnerPhotoManagerButton";
import { WatchCard } from "@/components/watches/WatchCard";
import { WatchDetailActions } from "@/components/watches/WatchDetailActions";
import { WatchReviewsSection } from "@/components/watches/WatchReviewsSection";
import { ProFitMatcher } from "@/components/pro-fit/ProFitMatcher";
import { findBrandStory } from "@/data/brandStories";
import {
  getPublishedWatches,
  getUserFavoriteWatchIds,
  getWatchBySlug,
} from "@/lib/data/catalogue";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { getAwardsForWatch, getReviewsForWatch } from "@/lib/data/editorial";
import { formatAvailability } from "@/lib/domain/catalogue";
import {
  formatIndianDate,
  formatINR,
  formatSpecValue,
} from "@/lib/domain/format";
import {
  SPECOSCORE_CATEGORIES,
  computeSpecoScore,
  computeWatchSpecScore,
  extractSpecoScoreInputs,
} from "@/lib/domain/specoscore";
import { getSiteSettings } from "@/lib/data/site-settings";
import { getAffiliateProductsForWatch } from "@/lib/data/affiliates";
import {
  computeDiscountPercent,
  mergeWatchBuyOffers,
} from "@/lib/domain/affiliates";
import {
  STORE_LINK_REL,
  STORE_LINK_TARGET,
  appendEnvStoreTag,
  getEnvAmazonTag,
  getEnvFlipkartTag,
} from "@/lib/store-links";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ watch }, { settings }] = await Promise.all([
    getWatchBySlug(slug),
    getSiteSettings(),
  ]);
  if (!watch) return { title: "Watch Not Found" };

  const baseName = `${watch.brand.name} ${watch.name}`;
  const refCode = watch.reference_number?.trim();
  const fullWatchTitle =
    refCode &&
    refCode.toLowerCase() !== "not available" &&
    !baseName.toLowerCase().includes(refCode.toLowerCase())
      ? `${baseName} ${refCode}`
      : baseName;

  const absoluteTitle = `${fullWatchTitle} Price in India, Specs & SpecoScore | WatchoSpec`;
  const priceText =
    watch.price_inr !== null
      ? `INR ${watch.price_inr.toLocaleString("en-IN")}`
      : "INR Price N/A";
  const speco = computeSpecoScore(
    extractSpecoScoreInputs(watch.specoscore),
    settings.specoscore_weights,
    watch.specoscore?.owner_override_score
  );
  const scoreVal = speco.effectiveScore ?? computeWatchSpecScore(watch) ?? "N/A";
  const ogSubtitle = `${priceText} • SpecoScore ${scoreVal}/100`;
  const priceNote =
    watch.price_inr !== null
      ? ` Indicative India price ₹${watch.price_inr.toLocaleString("en-IN")}.`
      : "";
  const diaText = watch.case_diameter_mm ? `${watch.case_diameter_mm} mm case, ` : "";
  const movText = watch.movement_type ? `${watch.movement_type.replace("_", " ")} movement, ` : "";
  const description = `${fullWatchTitle} specs & SpecoScore (${scoreVal}/100): ${movText}${diaText}${watch.water_resistance_display ?? "water resistance"}, crystal & India retailer prices.${priceNote}`;
  const ogImageUrl = `/api/og?title=${encodeURIComponent(fullWatchTitle)}&subtitle=${encodeURIComponent(ogSubtitle)}&slug=${encodeURIComponent(watch.slug)}`;

  return {
    title: { absolute: absoluteTitle },
    description,
    alternates: {
      canonical: `/watches/${watch.slug}`,
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "WatchoSpec",
      url: `/watches/${watch.slug}`,
      title: absoluteTitle,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${fullWatchTitle} — WatchoSpec`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: absoluteTitle,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function WatchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ watch, related }, { watches: allWatches }, authUser, { settings }] =
    await Promise.all([
      getWatchBySlug(slug),
      getPublishedWatches(),
      getCurrentUserContext(),
      getSiteSettings(),
    ]);

  if (!watch) notFound();

  const [favoriteIds, { products: persistedOffers }, { awards }, { reviews }] =
    await Promise.all([
      getUserFavoriteWatchIds(authUser?.userId ?? null),
      getAffiliateProductsForWatch(watch.id),
      getAwardsForWatch(watch.id),
      getReviewsForWatch(watch.id, authUser?.userId ?? null),
    ]);

  const proFitCandidateWatches = [
    watch,
    ...related,
    ...allWatches.slice(0, 48),
  ].filter(
    (item, index, arr) => arr.findIndex((x) => x.id === item.id) === index
  );
  const affiliateOffers = mergeWatchBuyOffers(watch, persistedOffers, {
    amazonTag: getEnvAmazonTag(),
    flipkartId: getEnvFlipkartTag(),
  });
  const isFavorited = favoriteIds.includes(watch.id);
  const primaryImage =
    watch.images.find((img) => img.is_primary) ?? watch.images[0] ?? null;

  const numericOfferPrices = affiliateOffers
    .map((o) => o.priceInr)
    .filter((p): p is number => typeof p === "number" && p > 0);
  if (watch.price_inr !== null && watch.price_inr > 0) {
    numericOfferPrices.push(watch.price_inr);
  }
  const lowPrice =
    numericOfferPrices.length > 0 ? Math.min(...numericOfferPrices) : undefined;
  const highPrice =
    numericOfferPrices.length > 0 ? Math.max(...numericOfferPrices) : undefined;
  const schemaAvailability =
    watch.availability === "out_of_stock"
      ? "https://schema.org/OutOfStock"
      : watch.availability === "discontinued"
        ? "https://schema.org/Discontinued"
        : "https://schema.org/InStock";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${watch.brand.name} ${watch.name}`,
    sku: watch.reference_number ?? watch.model_number ?? watch.slug,
    mpn: watch.reference_number ?? watch.model_number ?? undefined,
    image: primaryImage?.public_url ? [primaryImage.public_url] : undefined,
    description: `${watch.brand.name} ${watch.name} (${watch.movement_type ?? "Watch"}, ${
      watch.case_diameter_mm ? `${watch.case_diameter_mm}mm` : "verified case"
    }, ${watch.crystal_material ?? "verified crystal"}, ${
      watch.water_resistance_display ?? "verified WR"
    }).`,
    brand: {
      "@type": "Brand",
      name: watch.brand.name,
    },
    ...(lowPrice !== undefined
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice,
            highPrice: highPrice ?? lowPrice,
            offerCount: Math.max(1, affiliateOffers.length),
            availability: schemaAvailability,
            offers: affiliateOffers.map((offer) => ({
              "@type": "Offer",
              priceCurrency: "INR",
              price: offer.priceInr ?? lowPrice,
              availability:
                offer.availability === "out_of_stock"
                  ? "https://schema.org/OutOfStock"
                  : "https://schema.org/InStock",
              seller: {
                "@type": "Organization",
                name: offer.retailerLabel,
              },
              url: offer.href,
            })),
          },
        }
      : {}),
    ...(reviews.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(
              (
                reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
              ).toFixed(1)
            ),
            reviewCount: reviews.length,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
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
        <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-24 lg:self-start">
          <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-[#F7F6F2] dark:border-white/10 aspect-[4/3]">
            <WatchVisualCard
              imageUrl={primaryImage?.public_url ?? null}
              slug={watch.slug}
              brand={watch.brand.name}
              model={watch.name}
              referenceNumber={watch.reference_number ?? watch.model_number}
              category={watch.category}
              movementType={watch.movement_type}
              caseDiameterMm={watch.case_diameter_mm}
              waterResistance={watch.water_resistance_display}
              dialColor={watch.dial_color}
              strapMaterial={watch.strap_material}
              caseMaterial={watch.case_material}
              bezel={watch.bezel}
              aspectClass="aspect-[4/3]"
              sizes="(max-width: 1024px) 100vw, 42vw"
              priority
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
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
            {authUser?.profile?.role === "owner" &&
              !authUser.profile.is_suspended && (
              <OwnerPhotoManagerButton
                watchId={watch.id}
                watchSlug={watch.slug}
                watchName={watch.name}
                brandName={watch.brand.name}
                referenceNumber={watch.reference_number ?? watch.model_number}
                currentImage={
                  primaryImage
                    ? { id: primaryImage.id, public_url: primaryImage.public_url }
                    : null
                }
              />
            )}
          </div>

          {watch.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {watch.images.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-[4/3] overflow-hidden rounded-xl border border-black/10 bg-[#F7F6F2] dark:border-white/10"
                >
                  <Image
                    src={img.public_url}
                    alt={img.alt_text}
                    fill
                    sizes="120px"
                    loading="lazy"
                    className="object-contain p-2 mix-blend-multiply"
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
              <BrandStoryTriggerButton
                story={
                  findBrandStory(watch.brand.slug) ??
                  findBrandStory(watch.brand.name)
                }
              />
              {watch.is_sample && <Badge variant="sample">Sample Data</Badge>}
              <Badge variant="default" className="capitalize">
                {watch.category.replace("_", " ")}
              </Badge>
              {awards.map((award) => (
                <Badge key={award.id} variant="brass" className="gap-1">
                  <Award className="h-3 w-3" />
                  {award.badge_label}
                </Badge>
              ))}
            </div>

            <h1 className="font-editorial text-3xl text-[var(--text-primary)] sm:text-4xl">
              {watch.name}
            </h1>

            <p className="text-xs text-[var(--text-secondary)]">
              Reference: {formatSpecValue(watch.reference_number)} · Last
              verified: {formatIndianDate(watch.last_verified_at)}
            </p>

            {awards.some(
              (a) => a.category && a.category !== a.badge_label
            ) && (
              <div className="mt-2 space-y-1 rounded-[5px] border border-[var(--accent-color)]/30 bg-[var(--bg-subtle)]/70 px-3.5 py-2.5 text-xs">
                {awards
                  .filter((a) => a.category && a.category !== a.badge_label)
                  .map((award) => (
                    <p key={award.id} className="text-[var(--text-primary)]">
                      <span className="font-semibold text-[var(--accent-text)]">
                        {award.badge_label}:
                      </span>{" "}
                      {award.category}
                    </p>
                  ))}
              </div>
            )}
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

            {/* Above-the-Fold Store Buy Links */}
            {affiliateOffers.length > 0 && (
              <div className="border-t border-[var(--border-hairline)] pt-3.5 mt-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                    Buy in India
                  </p>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    (paid links)
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {affiliateOffers.map((offer) => {
                    const shortLabel =
                      offer.retailer === "amazon_in"
                        ? "Amazon"
                        : offer.retailer === "flipkart"
                        ? "Flipkart"
                        : offer.retailer === "brand_store"
                        ? "Official Store"
                        : offer.retailerLabel.toLowerCase().includes("ethos")
                        ? "Ethos"
                        : offer.retailerLabel;

                    const isAmazon = offer.retailer === "amazon_in";
                    const isFlipkart = offer.retailer === "flipkart";
                    const finalHref = appendEnvStoreTag(offer.href, offer.retailer);
                    const isAmazonHref =
                      isAmazon || finalHref.toLowerCase().includes("amazon.");

                    return (
                      <TrackedStoreLink
                        key={`hero-${offer.id}`}
                        retailer={offer.retailer}
                        watchSlug={watch.slug}
                        brand={watch.brand.name}
                        placement="watch_detail_hero"
                        href={finalHref}
                        target={STORE_LINK_TARGET}
                        rel={
                          isAmazon || isFlipkart
                            ? STORE_LINK_REL
                            : "noopener noreferrer"
                        }
                        data-cuelinks={isAmazonHref ? "false" : undefined}
                        className={`${isAmazonHref ? "no-cuelinks " : ""}inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-all duration-150 ${
                          isAmazon
                            ? "bg-[#14342B] text-[#FAF8F4] shadow-xs hover:opacity-90 dark:bg-[#2E6B56] dark:text-white"
                            : isFlipkart
                            ? "border border-[var(--accent-color)]/50 bg-[var(--accent-soft)] text-[var(--accent-text)] hover:border-[var(--accent-color)]"
                            : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-color)]"
                        }`}
                      >
                        {shortLabel}
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </TrackedStoreLink>
                    );
                  })}
                </div>
              </div>
            )}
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

          {/* Where to buy in India + Official URL */}
          <Card variant="surface" className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial text-lg text-[var(--text-primary)]">
                Where to Buy in India
              </h2>
              <span className="text-[11px] text-[var(--text-secondary)]">
                Outbound store links (paid link)
              </span>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded-[5px] border border-[var(--border-hairline)]">
              {affiliateOffers.map((offer) => {
                const discount = computeDiscountPercent(
                  offer.priceInr,
                  offer.originalPriceInr
                );
                return (
                  <div
                    key={offer.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {offer.retailerLabel}
                        </span>
                        {offer.isSample && (
                          <Badge variant="sample">Sample</Badge>
                        )}
                        {discount !== null && (
                          <Badge variant="success">{discount}% off</Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {offer.priceInr !== null
                          ? formatINR(offer.priceInr)
                          : "Check store price"}
                        {" · "}
                        {formatAvailability(offer.availability)}
                      </p>
                    </div>

                    {(() => {
                      const finalHref = appendEnvStoreTag(
                        offer.href,
                        offer.retailer
                      );
                      const isAmazonHref =
                        offer.retailer === "amazon_in" ||
                        finalHref.toLowerCase().includes("amazon.");
                      return (
                        <TrackedStoreLink
                          retailer={offer.retailer}
                          watchSlug={watch.slug}
                          brand={watch.brand.name}
                          placement="watch_detail_table"
                          href={finalHref}
                          target={STORE_LINK_TARGET}
                          rel={
                            offer.retailer === "amazon_in" ||
                            offer.retailer === "flipkart"
                              ? STORE_LINK_REL
                              : "noopener noreferrer"
                          }
                          data-cuelinks={isAmazonHref ? "false" : undefined}
                          className={`${isAmazonHref ? "no-cuelinks " : ""}inline-flex h-8 items-center gap-1.5 rounded-[4px] bg-[var(--brand-deep)] px-3 text-xs font-medium text-[var(--brand-deep-foreground)] hover:bg-[var(--brand-deep-hover)]`}
                        >
                          Buy on {offer.retailerLabel}
                          <ExternalLink className="h-3 w-3" />
                        </TrackedStoreLink>
                      );
                    })()}
                  </div>
                );
              })}
            </div>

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

      {/* Pro Fit Wrist Size & Skin-Tone Dial Matcher */}
      <ProFitMatcher
        watches={proFitCandidateWatches}
        focusedWatch={watch}
        proGuideSettings={settings.pro_guide_settings}
        proModePriceInr={settings.pro_mode_price_inr}
        mode="watch-detail"
      />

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

      {/* User Ratings & Collector Reviews */}
      <WatchReviewsSection
        watchId={watch.id}
        watchSlug={watch.slug}
        initialReviews={reviews}
        currentUserId={authUser?.userId ?? null}
        isSignedIn={Boolean(authUser)}
      />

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
