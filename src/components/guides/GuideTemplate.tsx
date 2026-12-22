import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Ruler,
  Scale,
  XCircle,
} from "lucide-react";
import { Alert, Badge, Breadcrumb, ButtonLink, Card } from "@/components/ui";
import { TrackedStoreLink } from "@/components/analytics/TrackedStoreLink";
import { WatchVisualCard } from "@/components/watches/WatchVisualCard";
import type {
  HydratedGuideWatchCard,
  WatchGuideDefinition,
} from "@/lib/data/guides";
import { buildStoreLinks } from "@/lib/domain/affiliates";
import { formatINR } from "@/lib/domain/format";
import {
  appendEnvStoreTag,
  getEnvAmazonTag,
  getEnvFlipkartTag,
  STORE_LINK_REL,
  STORE_LINK_TARGET,
} from "@/lib/store-links";

function GuideWatchCard({ item }: { item: HydratedGuideWatchCard }) {
  const { meta, watch } = item;
  const primaryImage =
    watch.images.find((img) => img.is_primary) ?? watch.images[0] ?? null;

  const storeLinks = buildStoreLinks(watch, {
    amazonTag: getEnvAmazonTag(),
    flipkartId: getEnvFlipkartTag(),
  });
  const amazonHref = appendEnvStoreTag(storeLinks.amazon.href, "amazon_in");
  const flipkartHref = appendEnvStoreTag(storeLinks.flipkart.href, "flipkart");
  const officialHref = storeLinks.official?.href ?? null;
  const compareHref = meta.compareWithSlug
    ? `/compare?watches=${encodeURIComponent(`${watch.slug},${meta.compareWithSlug}`)}`
    : `/compare?watches=${encodeURIComponent(watch.slug)}`;

  return (
    <Card
      variant="surface"
      className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] p-0"
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Visual Frame */}
        <Link
          href={`/watches/${watch.slug}`}
          prefetch={true}
          className="relative block border-b border-[var(--border-hairline)] bg-[#F7F6F2] md:col-span-4 md:border-b-0 md:border-r"
        >
          <WatchVisualCard
            imageUrl={primaryImage?.public_url ?? null}
            brand={watch.brand.name}
            model={watch.name}
            referenceNumber={watch.reference_number}
            movementType={watch.movement_type}
            caseDiameterMm={watch.case_diameter_mm}
            aspectClass="aspect-[4/3] md:h-full md:aspect-auto md:min-h-[240px]"
          />
          <div className="absolute left-3 top-3">
            <Badge variant="brass">{meta.badge}</Badge>
          </div>
        </Link>

        {/* Details & Store Links */}
        <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-8 space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                  {watch.brand.name}
                  {watch.reference_number ? ` · Ref. ${watch.reference_number}` : ""}
                </p>
                <h3 className="mt-0.5 font-editorial text-xl sm:text-2xl text-[var(--text-primary)]">
                  <Link
                    href={`/watches/${watch.slug}`}
                    prefetch={true}
                    className="hover:underline underline-offset-4"
                  >
                    {watch.name}
                  </Link>
                </h3>
              </div>

              <div className="text-left sm:text-right">
                <p className="font-mono text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                  {watch.price_inr !== null ? formatINR(watch.price_inr) : "Price N/A"}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Recorded ref. price (fluctuates)
                </p>
              </div>
            </div>

            {meta.officialMrpNote && (
              <p className="inline-block rounded-md border border-[var(--accent-gold)]/40 bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]">
                {meta.officialMrpNote}
              </p>
            )}

            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {meta.whyPick}
            </p>

            {/* Verified Spec Pills */}
            <div className="flex flex-wrap gap-2 font-mono text-xs text-[var(--text-primary)] tabular-nums">
              <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-2.5 py-1">
                {watch.case_diameter_mm !== null ? `${watch.case_diameter_mm} mm` : "Size N/A"}
                {watch.case_thickness_mm !== null ? ` × ${watch.case_thickness_mm} mm` : ""}
              </span>
              <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-2.5 py-1">
                {watch.water_resistance_display ??
                  (watch.water_resistance_m ? `${watch.water_resistance_m} m WR` : "WR N/A")}
              </span>
              <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-2.5 py-1 capitalize">
                {watch.movement_type ?? "Watch"}
                {watch.calibre ? ` · ${watch.calibre}` : ""}
              </span>
              {watch.crystal_material && (
                <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-2.5 py-1">
                  {watch.crystal_material}
                </span>
              )}
            </div>

            {meta.verifiedExtras && (
              <p className="font-mono text-xs text-[var(--text-secondary)]">
                Verified notes: {meta.verifiedExtras}
              </p>
            )}
          </div>

          {/* CTAs: Watch Page, Compare, and Store Buttons */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-4">
            <ButtonLink
              href={`/watches/${watch.slug}`}
              variant="primary"
              size="sm"
              className="gap-1.5"
            >
              View Full Specs
              <ArrowRight className="h-3.5 w-3.5" />
            </ButtonLink>

            <ButtonLink
              href={compareHref}
              variant="secondary"
              size="sm"
              className="gap-1.5"
            >
              <Scale className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              Compare
            </ButtonLink>

            <TrackedStoreLink
              retailer="amazon_in"
              watchSlug={watch.slug}
              brand={watch.brand.name}
              placement="guide_card"
              href={amazonHref}
              target={STORE_LINK_TARGET}
              rel={STORE_LINK_REL}
              data-cuelinks="false"
              className="no-cuelinks inline-flex h-8 items-center gap-1.5 rounded-[5px] bg-[#14342B] px-3 text-xs font-semibold text-[#FAF8F4] transition-opacity hover:opacity-90 dark:bg-[#2E6B56] dark:text-white"
            >
              Amazon.in
              <ExternalLink className="h-3 w-3" />
            </TrackedStoreLink>

            <TrackedStoreLink
              retailer="flipkart"
              watchSlug={watch.slug}
              brand={watch.brand.name}
              placement="guide_card"
              href={flipkartHref}
              target={STORE_LINK_TARGET}
              rel={STORE_LINK_REL}
              className="inline-flex h-8 items-center gap-1.5 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
            >
              Flipkart
              <ExternalLink className="h-3 w-3" />
            </TrackedStoreLink>

            <span className="text-[11px] text-[var(--text-secondary)]">
              (paid links)
            </span>

            {officialHref && (
              <a
                href={officialHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-[5px] border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
              >
                {watch.brand.name} Official
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export function WatchBuyerGuideView({
  guide,
  primaryCards,
  secondaryCards,
}: {
  guide: WatchGuideDefinition;
  primaryCards: HydratedGuideWatchCard[];
  secondaryCards: HydratedGuideWatchCard[];
}) {
  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Guides", href: "/guides" },
          { label: guide.title },
        ]}
      />

      {/* Header */}
      <header className="space-y-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="editorial-kicker">{guide.kicker}</p>
          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
            {guide.updatedLabel}
          </span>
        </div>

        <h1 className="font-editorial text-3xl leading-[1.15] text-[var(--text-primary)] sm:text-4xl">
          {guide.title}
        </h1>

        <p className="prose-measure text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {guide.intro}
        </p>

        <Alert variant="info" title="Pricing & Verification Notice">
          <div className="space-y-1 text-xs">
            <p>{guide.priceNotice}</p>
            <p className="font-medium text-[var(--text-primary)]">
              As an Amazon Associate I earn from qualifying purchases.
            </p>
          </div>
        </Alert>
      </header>

      {/* Primary Watch Picks */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <p className="editorial-kicker">Verified Shortlist</p>
            <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
              Verified Models ({primaryCards.length})
            </h2>
          </div>
          <Link
            href="/pro-fit"
            prefetch={true}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/70 bg-[var(--accent-gold)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-gold)]/20"
          >
            <Ruler className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
            Check Wrist Size in Pro Fit Guide →
          </Link>
        </div>

        <div className="space-y-5">
          {primaryCards.map((item) => (
            <GuideWatchCard key={item.watch.slug} item={item} />
          ))}
        </div>
      </section>

      {/* Optional Secondary Picks */}
      {secondaryCards.length > 0 && (
        <section className="space-y-5">
          <div className="border-b border-[var(--border-hairline)] pb-3">
            <p className="editorial-kicker">Also Verified</p>
            <h2 className="mt-1 font-editorial text-2xl text-[var(--text-primary)]">
              {guide.secondarySectionTitle ?? "Additional Verified Models"}
            </h2>
          </div>
          <div className="space-y-5">
            {secondaryCards.map((item) => (
              <GuideWatchCard key={item.watch.slug} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Honest Trade-offs: Who Should Buy / Who Should Skip */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card
          variant="surface"
          className="rounded-2xl border border-[var(--border-hairline)] p-6 space-y-3"
        >
          <div className="flex items-center gap-2 text-[var(--status-success)]">
            <CheckCircle2 className="h-4 w-4" />
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Who Should Buy
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {guide.whoShouldBuy.map((point) => (
              <li key={point} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-success)]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          variant="surface"
          className="rounded-2xl border border-[var(--border-hairline)] p-6 space-y-3"
        >
          <div className="flex items-center gap-2 text-[var(--status-warning)]">
            <XCircle className="h-4 w-4" />
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">
              Who Should Skip
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {guide.whoShouldSkip.map((point) => (
              <li key={point} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-warning)]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* Pro Fit Callout */}
      <Card
        variant="surface"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--accent-gold)]/50 bg-[var(--bg-subtle)]/60 p-6 sm:flex-row sm:items-center"
      >
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-gold)]">
            <Ruler className="h-3.5 w-3.5" />
            Pro Fit Wrist Sizing
          </p>
          <h2 className="font-editorial text-xl text-[var(--text-primary)]">
            Not sure whether 36 mm, 39 mm, or 44 mm fits your wrist?
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Compare exact lug-to-lug overhang ratios against your wrist size before buying.
          </p>
        </div>
        <ButtonLink href="/pro-fit" variant="primary" size="sm" className="shrink-0">
          Open Pro Fit Guide →
        </ButtonLink>
      </Card>

      {/* FAQ Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
          <HelpCircle className="h-4 w-4 text-[var(--accent-gold)]" />
          <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {guide.faqs.map((faq) => (
            <div key={faq.question} className="p-5 space-y-1.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {faq.question}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Disclosure & Guide Navigation */}
      <footer className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
          As an Amazon Associate I earn from qualifying purchases.
        </p>
        <Link
          href="/guides"
          prefetch={true}
          className="font-medium text-[var(--accent-text)] underline underline-offset-4"
        >
          ← Browse all WatchoSpec Buying Guides
        </Link>
      </footer>
    </article>
  );
}
