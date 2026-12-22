"use client";

import * as React from "react";
import Link from "next/link";
import { ExternalLink, SlidersHorizontal, Tag } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Drawer,
  EmptyState,
  Input,
  Select,
} from "@/components/ui";
import { WatchVisualCard } from "@/components/watches/WatchVisualCard";
import {
  computeDiscountPercent,
  filterAffiliateDeals,
  formatRetailerLabel,
} from "@/lib/domain/affiliates";
import { STORE_LINK_REL, STORE_LINK_TARGET } from "@/lib/store-links";
import { trackOutboundStoreClick } from "@/lib/analytics/umami";
import { formatAvailability } from "@/lib/domain/catalogue";
import { formatINR, formatIndianDate } from "@/lib/domain/format";
import type {
  AffiliateProductWithWatch,
  AffiliateRetailer,
  Brand,
  MovementType,
} from "@/types/database";

const LOCAL_CLICKS_KEY = "watchospec-local-affiliate-clicks";

export function DealsClient({
  products,
  brands,
  usingFallback,
}: {
  products: AffiliateProductWithWatch[];
  brands: Brand[];
  usingFallback: boolean;
}) {
  const [q, setQ] = React.useState("");
  const [brand, setBrand] = React.useState("all");
  const [retailer, setRetailer] = React.useState<AffiliateRetailer | "all">("all");
  const [movement, setMovement] = React.useState<MovementType | "all">("all");
  const [maxBudget, setMaxBudget] = React.useState("");
  const [onlyDeals, setOnlyDeals] = React.useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const [localClicks, setLocalClicks] = React.useState<Record<string, number>>({});

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_CLICKS_KEY);
      if (raw) {
        setLocalClicks(JSON.parse(raw) as Record<string, number>);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const recordLocalClick = (productId: string) => {
    if (!usingFallback) return;
    setLocalClicks((prev) => {
      const next = { ...prev, [productId]: (prev[productId] ?? 0) + 1 };
      try {
        window.localStorage.setItem(LOCAL_CLICKS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const filtered = React.useMemo(
    () =>
      filterAffiliateDeals(products, {
        q,
        brand,
        retailer,
        movement,
        maxBudget: maxBudget ? Number(maxBudget) : null,
        onlyDeals,
      }),
    [products, q, brand, retailer, movement, maxBudget, onlyDeals]
  );

  const resetFilters = () => {
    setQ("");
    setBrand("all");
    setRetailer("all");
    setMovement("all");
    setMaxBudget("");
    setOnlyDeals(false);
  };

  const filterControls = (
    <div className="space-y-4">
      <Select
        label="Retailer"
        value={retailer}
        onChange={(e) =>
          setRetailer(e.target.value as AffiliateRetailer | "all")
        }
        options={[
          { value: "all", label: "All retailers" },
          { value: "amazon_in", label: "Amazon India" },
          { value: "flipkart", label: "Flipkart" },
          { value: "brand_store", label: "Official Brand Store" },
          { value: "authorized_retailer", label: "Authorized Retailer" },
        ]}
      />

      <Select
        label="Brand"
        value={brand}
        onChange={(e) => setBrand(e.target.value)}
        options={[
          { value: "all", label: "All brands" },
          ...brands.map((b) => ({ value: b.slug, label: b.name })),
        ]}
      />

      <Select
        label="Movement"
        value={movement}
        onChange={(e) => setMovement(e.target.value as MovementType | "all")}
        options={[
          { value: "all", label: "All movements" },
          { value: "automatic", label: "Automatic" },
          { value: "manual", label: "Manual" },
          { value: "quartz", label: "Quartz" },
          { value: "solar_quartz", label: "Solar Quartz" },
          { value: "digital", label: "Digital" },
        ]}
      />

      <Input
        label="Max Budget (₹ INR)"
        type="number"
        min={0}
        placeholder="e.g. 25000"
        value={maxBudget}
        onChange={(e) => setMaxBudget(e.target.value)}
      />

      <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
        <input
          type="checkbox"
          checked={onlyDeals}
          onChange={(e) => setOnlyDeals(e.target.checked)}
          className="h-4 w-4 accent-[var(--brand-deep)]"
        />
        Discounted / deal-flagged only
      </label>

      <Button
        variant="ghost"
        size="sm"
        className="w-full"
        onClick={resetFilters}
      >
        Reset filters
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      {usingFallback && (
        <Alert variant="warning" title="Retail Deals Preview">
          Showing starter store links. Add live store listings in Owner Studio
          anytime.
        </Alert>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="Search deals"
            placeholder="Search by watch, brand, reference, or retailer…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Button
          variant="secondary"
          className="lg:hidden"
          onClick={() => setMobileFiltersOpen(true)}
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <Card variant="surface" className="sticky top-24 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-lg">Filter Deals</h2>
              <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                {filtered.length} found
              </span>
            </div>
            {filterControls}
          </Card>
        </aside>

        <div className="lg:col-span-9 space-y-5">
          {filtered.length === 0 ? (
            <EmptyState
              title="No matching watch deals"
              description="Widen your INR budget or clear filters."
              actionLabel="Reset filters"
              onAction={resetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => {
                const discountPct = computeDiscountPercent(
                  item.price_inr,
                  item.original_price_inr
                );
                const img =
                  item.watch.images.find((i) => i.is_primary) ??
                  item.watch.images[0] ??
                  null;
                const displayClicks =
                  item.click_count + (localClicks[item.id] ?? 0);

                return (
                  <Card
                    key={item.id}
                    variant="editorial"
                    className="flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="relative aspect-[4/3] border-b border-black/10 bg-[#F7F6F2] dark:border-white/10">
                        <Link
                          href={`/watches/${item.watch.slug}`}
                          className="block h-full w-full relative"
                        >
                          <WatchVisualCard
                            imageUrl={img?.public_url ?? null}
                            slug={item.watch.slug}
                            brand={item.watch.brand.name}
                            model={item.watch.name}
                            referenceNumber={item.watch.reference_number ?? item.watch.model_number}
                            category={item.watch.category}
                            movementType={item.watch.movement_type}
                            caseDiameterMm={item.watch.case_diameter_mm}
                            waterResistance={item.watch.water_resistance_display}
                            dialColor={item.watch.dial_color}
                            strapMaterial={item.watch.strap_material}
                            caseMaterial={item.watch.case_material}
                            bezel={item.watch.bezel}
                            aspectClass="aspect-[4/3]"
                          />
                        </Link>
                        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
                          {item.is_sample && (
                            <Badge variant="sample">Sample Data</Badge>
                          )}
                          {item.is_featured && (
                            <Badge variant="deep">Featured</Badge>
                          )}
                        </div>
                        {discountPct !== null && (
                          <div className="absolute right-2.5 top-2.5">
                            <Badge variant="success" className="tabular-nums">
                              {discountPct}% off
                            </Badge>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2.5 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                            {item.watch.brand.name}
                          </span>
                          <Badge variant="brass">
                            {formatRetailerLabel(item.retailer)}
                          </Badge>
                        </div>

                        <h3 className="font-editorial text-lg leading-snug text-[var(--text-primary)]">
                          <Link
                            href={`/watches/${item.watch.slug}`}
                            className="hover:underline underline-offset-4"
                          >
                            {item.product_title || item.watch.name}
                          </Link>
                        </h3>

                        <div className="space-y-0.5 pt-1">
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                              {item.price_inr !== null
                                ? formatINR(item.price_inr)
                                : "Not available"}
                            </span>
                            {discountPct !== null &&
                              item.original_price_inr !== null && (
                                <span className="text-xs text-[var(--text-secondary)] line-through tabular-nums">
                                  {formatINR(item.original_price_inr)}
                                </span>
                              )}
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {item.price_as_of
                              ? `as of ${formatIndianDate(item.price_as_of)} · `
                              : ""}
                            Live store price may vary
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pt-1">
                          <span>
                            {item.direct_product_url
                              ? "Direct product link"
                              : "Search fallback"}{" "}
                            · {formatAvailability(item.availability)}
                          </span>
                          <span className="tabular-nums">
                            {displayClicks} clicks
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-[var(--border-hairline)] p-4">
                      <a
                        href={`/api/affiliate/click/${item.id}`}
                        target={STORE_LINK_TARGET}
                        rel={
                          item.retailer === "amazon_in" ||
                          item.retailer === "flipkart"
                            ? STORE_LINK_REL
                            : "noopener noreferrer"
                        }
                        data-cuelinks={
                          item.retailer === "amazon_in" ? "false" : undefined
                        }
                        onClick={() => {
                          recordLocalClick(item.id);
                          if (
                            item.retailer === "amazon_in" ||
                            item.retailer === "flipkart"
                          ) {
                            trackOutboundStoreClick({
                              retailer: item.retailer,
                              watchSlug: item.watch.slug,
                              brand: item.watch.brand.name,
                              placement: "deals_card",
                            });
                          }
                        }}
                        className={`${
                          item.retailer === "amazon_in" ? "no-cuelinks " : ""
                        }inline-flex h-10 w-full items-center justify-center gap-2 rounded-[5px] bg-[var(--brand-deep)] px-4 text-xs font-medium text-[var(--brand-deep-foreground)] transition-opacity duration-150 hover:opacity-90`}
                      >
                        <Tag className="h-3.5 w-3.5" />
                        Buy on {formatRetailerLabel(item.retailer)}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      {(item.retailer === "amazon_in" ||
                        item.retailer === "flipkart") && (
                        <p className="text-center text-[10px] text-[var(--text-secondary)]">
                          Outbound store link (paid link)
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Drawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Deals"
        side="bottom"
      >
        <div className="space-y-4 pb-6">
          {filterControls}
          <Button
            variant="primary"
            className="w-full"
            onClick={() => setMobileFiltersOpen(false)}
          >
            Show {filtered.length} deals
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
