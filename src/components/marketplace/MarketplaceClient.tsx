"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { WatchVisualCard } from "@/components/watches/WatchVisualCard";
import {
  formatListingLocation,
  formatProvenanceSummary,
  INDIAN_STATES,
  INDIAN_UNION_TERRITORIES,
  LISTING_CONDITION_GRADES,
  type IndianRegion,
  type ListingConditionGrade,
  type ListingMode,
  type MarketplaceListing,
} from "@/data/marketplaceListings";
import { formatINR } from "@/lib/domain/format";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";

type ModeFilter = "all" | "buy" | "sell" | "rent";

function modeBadgeLabel(mode: ListingMode): string {
  if (mode === "both") return "Buy or Rent";
  if (mode === "rent") return "Rent Only";
  return "Buy / Sell";
}

function getEffectivePriceForBudget(
  listing: MarketplaceListing,
  modeFilter: ModeFilter
): number | null {
  if (modeFilter === "rent") {
    return listing.rent_weekly_inr ?? listing.rent_daily_inr;
  }
  return listing.sale_price_inr ?? listing.rent_weekly_inr ?? listing.rent_daily_inr;
}

export function MarketplaceClient({
  initialListings,
  usingFallback,
  isOwner,
  isSignedIn,
  userDisplayName,
}: {
  initialListings: MarketplaceListing[];
  usingFallback: boolean;
  isOwner: boolean;
  isSignedIn: boolean;
  userDisplayName?: string | null;
}) {
  const { pushToast } = useToast();
  const [listings, setListings] =
    React.useState<MarketplaceListing[]>(initialListings);

  // Filters
  const [modeFilter, setModeFilter] = React.useState<ModeFilter>("all");
  const [regionFilter, setRegionFilter] = React.useState<string>("all");
  const [cityFilterText, setCityFilterText] = React.useState("");
  const [shippingOnly, setShippingOnly] = React.useState(false);
  const [conditionFilter, setConditionFilter] = React.useState<string>("all");
  const [minBudget, setMinBudget] = React.useState("");
  const [maxBudget, setMaxBudget] = React.useState("");
  const [searchQuery, setSearchQuery] = React.useState("");

  const debouncedSearch = useDebouncedValue(searchQuery, 250);
  const debouncedCity = useDebouncedValue(cityFilterText, 250);
  const debouncedMinBudget = useDebouncedValue(minBudget, 250);
  const debouncedMaxBudget = useDebouncedValue(maxBudget, 250);

  // Drawer & Submit Modal
  const [selectedListing, setSelectedListing] =
    React.useState<MarketplaceListing | null>(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [moderatingId, setModeratingId] = React.useState<string | null>(null);

  // Form state
  const [sellerName, setSellerName] = React.useState(
    userDisplayName || "Verified Collector"
  );
  const [brand, setBrand] = React.useState("");
  const [modelName, setModelName] = React.useState("");
  const [referenceNumber, setReferenceNumber] = React.useState("");
  const [listingMode, setListingMode] = React.useState<ListingMode>("sell");
  const [salePrice, setSalePrice] = React.useState("");
  const [rentDaily, setRentDaily] = React.useState("");
  const [rentWeekly, setRentWeekly] = React.useState("");
  const [securityDeposit, setSecurityDeposit] = React.useState("");
  const [stateUt, setStateUt] = React.useState<IndianRegion>("Maharashtra");
  const [city, setCity] = React.useState("");
  const [panIndiaShipping, setPanIndiaShipping] = React.useState(true);
  const [conditionGrade, setConditionGrade] =
    React.useState<ListingConditionGrade>("Mint");
  const [movementType, setMovementType] = React.useState("Automatic");
  const [caseDiameter, setCaseDiameter] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [hasBill, setHasBill] = React.useState(true);
  const [hasBox, setHasBox] = React.useState(true);
  const [hasPapers, setHasPapers] = React.useState(false);
  const [serialVerified, setSerialVerified] = React.useState(true);
  const [serialInput, setSerialInput] = React.useState("");
  const [requestBoost, setRequestBoost] = React.useState(false);
  const [attestGenuine, setAttestGenuine] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const filteredListings = React.useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const cityQ = debouncedCity.trim().toLowerCase();
    const min = debouncedMinBudget.trim() ? Number(debouncedMinBudget) : null;
    const max = debouncedMaxBudget.trim() ? Number(debouncedMaxBudget) : null;

    return listings.filter((item) => {
      if (item.moderation_status === "rejected") return false;

      if (modeFilter === "buy" || modeFilter === "sell") {
        if (item.listing_mode !== "sell" && item.listing_mode !== "both") {
          return false;
        }
      } else if (modeFilter === "rent") {
        if (item.listing_mode !== "rent" && item.listing_mode !== "both") {
          return false;
        }
      }

      if (regionFilter !== "all" && item.state_ut !== regionFilter) {
        return false;
      }
      if (
        cityQ &&
        !`${item.city} ${item.state_ut}`.toLowerCase().includes(cityQ)
      ) {
        return false;
      }
      if (shippingOnly && !item.pan_india_shipping) {
        return false;
      }
      if (conditionFilter !== "all" && item.condition_grade !== conditionFilter) {
        return false;
      }

      if (q) {
        const hay = `${item.brand} ${item.model_name} ${item.reference_number ?? ""} ${item.city} ${item.state_ut}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const budgetVal = getEffectivePriceForBudget(item, modeFilter);
      if (min !== null && Number.isFinite(min) && (budgetVal === null || budgetVal < min)) {
        return false;
      }
      if (max !== null && Number.isFinite(max) && (budgetVal === null || budgetVal > max)) {
        return false;
      }

      return true;
    });
  }, [
    listings,
    modeFilter,
    regionFilter,
    debouncedCity,
    shippingOnly,
    conditionFilter,
    debouncedMinBudget,
    debouncedMaxBudget,
    debouncedSearch,
  ]);

  const resetFilters = () => {
    setModeFilter("all");
    setRegionFilter("all");
    setCityFilterText("");
    setShippingOnly(false);
    setConditionFilter("all");
    setMinBudget("");
    setMaxBudget("");
    setSearchQuery("");
  };

  const handleSubmitListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seller_name: sellerName,
          brand,
          model_name: modelName,
          reference_number: referenceNumber || null,
          listing_mode: listingMode,
          sale_price_inr: salePrice || null,
          rent_daily_inr: rentDaily || null,
          rent_weekly_inr: rentWeekly || null,
          security_deposit_inr: securityDeposit || null,
          state_ut: stateUt,
          city: city.trim() || null,
          pan_india_shipping: panIndiaShipping,
          condition_grade: conditionGrade,
          movement_type: movementType || null,
          case_diameter_mm: caseDiameter || null,
          image_url: imageUrl || null,
          description,
          has_bill: hasBill,
          has_box: hasBox,
          has_papers: hasPapers,
          serial_number_verified: serialVerified,
          serial_input: serialInput || null,
          request_boost: requestBoost,
          attest_genuine: attestGenuine,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "Could not publish listing.");
        return;
      }

      const created = data.listing as MarketplaceListing;
      setListings((prev) => [created, ...prev]);
      setCreateOpen(false);
      setBrand("");
      setModelName("");
      setReferenceNumber("");
      setSalePrice("");
      setRentDaily("");
      setRentWeekly("");
      setSecurityDeposit("");
      setCity("");
      setCaseDiameter("");
      setImageUrl("");
      setDescription("");
      setSerialInput("");
      setAttestGenuine(false);
      pushToast(
        `${created.brand} ${created.model_name} listed in ${formatListingLocation(created)}.`,
        "success"
      );
    } catch {
      setFormError("Network error while creating marketplace listing.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOwnerModerate = async (
    id: string,
    patch: {
      moderation_status?: "approved" | "rejected";
      availability_status?: "available" | "sold" | "rented";
      is_boosted?: boolean;
    }
  ) => {
    setModeratingId(id);
    try {
      const res = await fetch(`/api/owner/marketplace/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Moderation update failed.", "danger");
        return;
      }
      const updated = data.listing as MarketplaceListing;
      setListings((prev) => prev.map((l) => (l.id === id ? updated : l)));
      if (selectedListing?.id === id) setSelectedListing(updated);
      pushToast("Marketplace listing updated.", "success");
    } finally {
      setModeratingId(null);
    }
  };

  const handleOwnerDelete = async (id: string) => {
    setModeratingId(id);
    try {
      const res = await fetch(`/api/owner/marketplace/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        pushToast(data.error ?? "Remove failed.", "danger");
        return;
      }
      setListings((prev) => prev.filter((l) => l.id !== id));
      if (selectedListing?.id === id) setSelectedListing(null);
      pushToast("Listing removed from marketplace.", "info");
    } finally {
      setModeratingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Strict Zero-Replica Policy Banner */}
      <Alert variant="warning" title="Strict Authenticity & Horology Policy">
        <div className="flex flex-col gap-1 text-xs">
          <span>
            WatchoSpec strictly prohibits <strong>replicas, first copies, fake serials, and smartwatches</strong>.
            Every pre-owned listing displays explicit Bill, Box, Papers &amp;
            masked Caseback Serial verification badges.
          </span>
        </div>
      </Alert>

      {usingFallback && (
        <Alert variant="info" title="Curated Pre-Owned Showcase Active">
          Showing verified collector listings across India. Run{" "}
          <code>0009_marketplace_pan_india.sql</code> in Supabase to enable
          persistent pan-India Postgres storage for community submissions.
        </Alert>
      )}

      {listings.some((l) => l.is_demo) && (
        <Alert variant="info" title="Demo / Sample Marketplace Showcase">
          The listings marked <strong>Demo / Sample Listing</strong> below are
          illustrative showcase entries for browsing and filter testing until real
          community watch submissions are approved.
        </Alert>
      )}

      {/* Filter Bar + CTA */}
      <Card variant="surface" className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div
            role="tablist"
            aria-label="Marketplace mode filter"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { value: "all", label: "All Listings" },
                { value: "buy", label: "Buy" },
                { value: "sell", label: "Sell (Available)" },
                { value: "rent", label: "Rent" },
              ] as const
            ).map((tab) => {
              const active = modeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setModeFilter(tab.value)}
                  className={`rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--brand-deep)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[#A8864A]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={() => {
              setFormError(null);
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            List a Watch (Sell / Rent)
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label
              htmlFor="mp-search"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Search Watch
            </label>
            <input
              id="mp-search"
              type="text"
              placeholder="Brand, model, reference…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[#A8864A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="mp-state-ut"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              State / Union Territory
            </label>
            <select
              id="mp-state-ut"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[#A8864A] focus:outline-none"
            >
              <option value="all">All India (28 States &amp; 8 UTs)</option>
              <optgroup label="Indian States (28)">
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Union Territories (8)">
                {INDIAN_UNION_TERRITORIES.map((ut) => (
                  <option key={ut} value={ut}>
                    {ut}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label
              htmlFor="mp-city-district"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              City / District (Opt.)
            </label>
            <input
              id="mp-city-district"
              type="text"
              placeholder="e.g. Gurugram, Kochi…"
              value={cityFilterText}
              onChange={(e) => setCityFilterText(e.target.value)}
              className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[#A8864A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="mp-condition"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Condition Grade
            </label>
            <select
              id="mp-condition"
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[#A8864A] focus:outline-none"
            >
              <option value="all">All Conditions</option>
              {LISTING_CONDITION_GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="mp-min-budget"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Min Budget (₹)
            </label>
            <input
              id="mp-min-budget"
              type="number"
              min={0}
              placeholder="e.g. 2000"
              value={minBudget}
              onChange={(e) => setMinBudget(e.target.value)}
              className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] tabular-nums focus:border-[#A8864A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="mp-max-budget"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Max Budget (₹)
            </label>
            <div className="flex gap-1.5">
              <input
                id="mp-max-budget"
                type="number"
                min={0}
                placeholder="e.g. 50000"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)] tabular-nums focus:border-[#A8864A] focus:outline-none"
              />
              {(modeFilter !== "all" ||
                regionFilter !== "all" ||
                cityFilterText ||
                shippingOnly ||
                conditionFilter !== "all" ||
                minBudget ||
                maxBudget ||
                searchQuery) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  title="Reset filters"
                  className="shrink-0 rounded-[5px] border border-[var(--border-hairline)] px-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={shippingOnly}
              onChange={(e) => setShippingOnly(e.target.checked)}
              className="accent-[#16302B]"
            />
            <Truck className="h-3.5 w-3.5 text-[#A8864A]" />
            <span>Pan-India Insured Shipping Only</span>
          </label>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Covers All India · 28 States &amp; 8 Union Territories
          </span>
        </div>
      </Card>

      {/* Listings Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          Showing <strong>{filteredListings.length}</strong> authenticated
          pre-owned watches
        </span>
        {isOwner && (
          <Link
            href="/owner/marketplace"
            prefetch={true}
            className="font-medium text-[var(--accent-text)] underline underline-offset-4"
          >
            Open Owner Moderation Queue →
          </Link>
        )}
      </div>

      {/* Marketplace Cards Grid */}
      {filteredListings.length === 0 ? (
        <Card variant="surface" className="p-8 text-center space-y-3">
          <p className="font-editorial text-lg text-[var(--text-primary)]">
            No pre-owned watches match your selected filters.
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Try switching Indian cities, expanding your INR budget, or post your
            own watch.
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={resetFilters}>
            Reset Marketplace Filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((item) => {
            const provenance = formatProvenanceSummary(item);
            const isWatchOnly = provenance === "Watch Only";

            return (
              <Card
                key={item.id}
                variant="surface"
                className="card-cv-auto group flex flex-col justify-between overflow-hidden rounded-[8px] p-0 transition-[transform,box-shadow,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-md hover:border-[var(--text-primary)]/25"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedListing(item)}
                    className="relative block w-full text-left border-b border-black/10 bg-[#F7F6F2] dark:border-white/10"
                  >
                    <WatchVisualCard
                      imageUrl={item.image_url}
                      brand={item.brand}
                      model={item.model_name}
                      movementType={item.movement_type}
                      caseDiameterMm={item.case_diameter_mm}
                      aspectClass="aspect-[4/3]"
                    />
                    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                      {item.is_demo && (
                        <Badge variant="sample">Demo / Sample Listing</Badge>
                      )}
                      {item.is_boosted && (
                        <Badge variant="promoted">Promoted</Badge>
                      )}
                      <Badge variant="deep">{modeBadgeLabel(item.listing_mode)}</Badge>
                      <Badge
                        variant={
                          item.availability_status === "available"
                            ? "success"
                            : "warning"
                        }
                        className="capitalize"
                      >
                        {item.availability_status}
                      </Badge>
                    </div>
                  </button>

                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                        {item.brand}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate text-[var(--text-secondary)]">
                        <MapPin className="h-3 w-3 shrink-0 text-[#A8864A]" />
                        <span className="truncate">
                          {formatListingLocation(item)}
                        </span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedListing(item)}
                      className="block text-left font-editorial text-lg leading-snug text-[var(--text-primary)] hover:underline underline-offset-4"
                    >
                      {item.model_name}
                    </button>

                    {/* Provenance & Shipping Badges */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={isWatchOnly ? "warning" : "success"}>
                        {provenance}
                      </Badge>
                      {item.serial_number_verified && (
                        <Badge variant="info" className="gap-1">
                          <ShieldCheck className="h-3 w-3" />
                          Serial Verified
                          {item.masked_serial ? ` · ${item.masked_serial}` : ""}
                        </Badge>
                      )}
                      {item.pan_india_shipping && (
                        <Badge variant="brass" className="gap-1">
                          <Truck className="h-3 w-3" />
                          Insured Pan-India
                        </Badge>
                      )}
                      <Badge variant="default">{item.condition_grade}</Badge>
                    </div>

                    {/* Pricing */}
                    <div className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 p-3 space-y-1 text-xs">
                      {item.sale_price_inr !== null && (
                        <div className="flex items-center justify-between">
                          <span className="text-[var(--text-secondary)]">
                            Buy Price:
                          </span>
                          <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                            {formatINR(item.sale_price_inr)}
                          </span>
                        </div>
                      )}
                      {(item.rent_daily_inr !== null ||
                        item.rent_weekly_inr !== null) && (
                        <div className="flex items-center justify-between">
                          <span className="text-[var(--text-secondary)]">
                            Rent Rate:
                          </span>
                          <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                            {item.rent_daily_inr
                              ? `${formatINR(item.rent_daily_inr)}/day`
                              : ""}
                            {item.rent_daily_inr && item.rent_weekly_inr
                              ? " · "
                              : ""}
                            {item.rent_weekly_inr
                              ? `${formatINR(item.rent_weekly_inr)}/wk`
                              : ""}
                          </span>
                        </div>
                      )}
                      {item.security_deposit_inr !== null && (
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[var(--text-secondary)]">
                            Refundable Deposit:
                          </span>
                          <span className="text-[var(--text-secondary)] tabular-nums">
                            {formatINR(item.security_deposit_inr)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-hairline)] px-4 py-2.5 text-xs">
                  <span className="truncate text-[11px] text-[var(--text-secondary)]">
                    {item.seller_name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedListing(item)}
                    className="shrink-0 font-medium text-[var(--accent-text)] hover:underline underline-offset-4"
                  >
                    Inspect Provenance →
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Detail & Provenance Drawer */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-label="Listing Provenance Details"
          onClick={() => setSelectedListing(null)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col bg-[var(--bg-surface)] border-l border-[var(--border-hairline)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
              <div>
                <p className="editorial-kicker">{selectedListing.brand}</p>
                <h2 className="font-editorial text-xl text-[var(--text-primary)]">
                  {selectedListing.model_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                aria-label="Close detail drawer"
                className="rounded-[4px] border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#F7F6F2] dark:border-white/10">
                <WatchVisualCard
                  imageUrl={selectedListing.image_url}
                  brand={selectedListing.brand}
                  model={selectedListing.model_name}
                  movementType={selectedListing.movement_type}
                  caseDiameterMm={selectedListing.case_diameter_mm}
                  aspectClass="aspect-[4/3]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="deep">
                  {modeBadgeLabel(selectedListing.listing_mode)}
                </Badge>
                <Badge variant="default">{selectedListing.condition_grade}</Badge>
                <Badge variant="info">
                  {formatListingLocation(selectedListing)}
                </Badge>
                {selectedListing.pan_india_shipping && (
                  <Badge variant="brass" className="gap-1">
                    <Truck className="h-3 w-3" /> Insured Pan-India Shipping
                  </Badge>
                )}
                <Badge
                  variant={
                    selectedListing.availability_status === "available"
                      ? "success"
                      : "warning"
                  }
                  className="capitalize"
                >
                  {selectedListing.availability_status}
                </Badge>
              </div>

              {/* 4-Point Provenance & Authenticity Checklist */}
              <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-4 space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  Authenticity &amp; Provenance Verification
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    {
                      label: "Original Purchase Bill",
                      ok: selectedListing.has_bill,
                    },
                    { label: "Original Box", ok: selectedListing.has_box },
                    {
                      label: "Warranty / Papers",
                      ok: selectedListing.has_papers,
                    },
                    {
                      label: selectedListing.masked_serial
                        ? `Serial (${selectedListing.masked_serial})`
                        : "Caseback Serial Verified",
                      ok: selectedListing.serial_number_verified,
                    },
                  ].map((check) => (
                    <div
                      key={check.label}
                      className={`flex items-center gap-2 rounded-[4px] border px-2.5 py-2 ${
                        check.ok
                          ? "border-[var(--status-success)]/40 bg-[var(--winner-tint)] text-[var(--winner-text)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {check.ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      )}
                      <span className="font-medium">{check.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Condition &amp; Collector Notes
                </p>
                <p className="leading-relaxed text-[var(--text-primary)]">
                  {selectedListing.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-[6px] border border-[var(--border-hairline)] p-3.5">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                    Reference
                  </p>
                  <p className="font-medium text-[var(--text-primary)]">
                    {selectedListing.reference_number ?? "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                    Movement / Size
                  </p>
                  <p className="font-medium text-[var(--text-primary)]">
                    {selectedListing.movement_type ?? "Traditional"}{" "}
                    {selectedListing.case_diameter_mm
                      ? `· ${selectedListing.case_diameter_mm} mm`
                      : ""}
                  </p>
                </div>
                {selectedListing.sale_price_inr !== null && (
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Asking Sale Price
                    </p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {formatINR(selectedListing.sale_price_inr)}
                    </p>
                  </div>
                )}
                {selectedListing.security_deposit_inr !== null && (
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Refundable Rental Deposit
                    </p>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {formatINR(selectedListing.security_deposit_inr)}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/compare?qA=${encodeURIComponent(
                    `${selectedListing.brand} ${selectedListing.model_name}`
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[#A8864A]"
                >
                  <Scale className="h-3.5 w-3.5 text-[#A8864A]" />
                  Compare New Specs
                </Link>
              </div>

              {isOwner && (
                <div className="border-t border-[var(--border-hairline)] pt-4 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                    Owner Moderation Controls
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={moderatingId === selectedListing.id}
                      onClick={() =>
                        handleOwnerModerate(selectedListing.id, {
                          is_boosted: !selectedListing.is_boosted,
                        })
                      }
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {selectedListing.is_boosted ? "Unfeature" : "Feature / Boost"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        handleOwnerModerate(selectedListing.id, {
                          availability_status:
                            selectedListing.availability_status === "sold"
                              ? "available"
                              : "sold",
                        })
                      }
                    >
                      {selectedListing.availability_status === "sold"
                        ? "Mark Available"
                        : "Mark Sold"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        handleOwnerModerate(selectedListing.id, {
                          availability_status: "rented",
                        })
                      }
                    >
                      Mark Rented
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={() => handleOwnerDelete(selectedListing.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Listing Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-listing-title"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-4">
              <div>
                <p className="editorial-kicker">Collector Submission</p>
                <h2
                  id="create-listing-title"
                  className="font-editorial text-xl text-[var(--text-primary)]"
                >
                  List a Watch (Sell / Rent)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close submission modal"
                className="rounded-[4px] border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitListing}
              className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-xs"
            >
              {!isSignedIn && (
                <Alert variant="info">
                  Submitting as guest collector preview. Sign in anytime via{" "}
                  <code>/login</code> to tie listings to your account.
                </Alert>
              )}

              {formError && <Alert variant="warning">{formError}</Alert>}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    Brand *
                  </label>
                  <input
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Seiko, HMT, Tissot"
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    Model Name *
                  </label>
                  <input
                    required
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    placeholder="e.g. Presage Cocktail Time"
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    Reference Number
                  </label>
                  <input
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    placeholder="e.g. SRPB41J1"
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    Listing Mode *
                  </label>
                  <select
                    value={listingMode}
                    onChange={(e) => setListingMode(e.target.value as ListingMode)}
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    <option value="sell">Sell Only</option>
                    <option value="rent">Rent Only</option>
                    <option value="both">Both (Buy or Rent)</option>
                  </select>
                </div>

                {(listingMode === "sell" || listingMode === "both") && (
                  <div>
                    <label className="mb-1 block font-medium text-[var(--text-primary)]">
                      Sale Price (INR) *
                    </label>
                    <input
                      type="number"
                      min={500}
                      required
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      placeholder="e.g. 24500"
                      className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                )}

                {(listingMode === "rent" || listingMode === "both") && (
                  <>
                    <div>
                      <label className="mb-1 block font-medium text-[var(--text-primary)]">
                        Daily Rent (INR)
                      </label>
                      <input
                        type="number"
                        min={100}
                        value={rentDaily}
                        onChange={(e) => setRentDaily(e.target.value)}
                        placeholder="e.g. 600"
                        className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-[var(--text-primary)]">
                        Weekly Rent (INR)
                      </label>
                      <input
                        type="number"
                        min={200}
                        value={rentWeekly}
                        onChange={(e) => setRentWeekly(e.target.value)}
                        placeholder="e.g. 3500"
                        className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-[var(--text-primary)]">
                        Refundable Security Deposit (INR)
                      </label>
                      <input
                        type="number"
                        min={500}
                        value={securityDeposit}
                        onChange={(e) => setSecurityDeposit(e.target.value)}
                        placeholder="e.g. 10000"
                        className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    State / Union Territory *
                  </label>
                  <select
                    aria-label="Listing State or Union Territory"
                    value={stateUt}
                    onChange={(e) => setStateUt(e.target.value as IndianRegion)}
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    <optgroup label="Indian States (28)">
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Union Territories (8)">
                      {INDIAN_UNION_TERRITORIES.map((ut) => (
                        <option key={ut} value={ut}>
                          {ut}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    City / District (Optional)
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Gurugram, Kochi, Jaipur, Panaji…"
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    Condition Grade *
                  </label>
                  <select
                    value={conditionGrade}
                    onChange={(e) =>
                      setConditionGrade(e.target.value as ListingConditionGrade)
                    }
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    {LISTING_CONDITION_GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    Movement / Diameter (mm)
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={movementType}
                      onChange={(e) => setMovementType(e.target.value)}
                      placeholder="Automatic"
                      className="flex-1 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={caseDiameter}
                      onChange={(e) => setCaseDiameter(e.target.value)}
                      placeholder="40 mm"
                      className="w-24 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    Photo URL (HTTPS or safe fallback)
                  </label>
                  <input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... (optional)"
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              {/* Authenticity & Provenance Toggles */}
              <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  Provenance &amp; Serial Verification Toggles
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    {
                      label: "Purchase Bill",
                      checked: hasBill,
                      onChange: setHasBill,
                    },
                    {
                      label: "Original Box",
                      checked: hasBox,
                      onChange: setHasBox,
                    },
                    {
                      label: "Warranty Papers",
                      checked: hasPapers,
                      onChange: setHasPapers,
                    },
                    {
                      label: "Serial Verified",
                      checked: serialVerified,
                      onChange: setSerialVerified,
                    },
                  ].map((toggle) => (
                    <label
                      key={toggle.label}
                      className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2"
                    >
                      <input
                        type="checkbox"
                        checked={toggle.checked}
                        onChange={(e) => toggle.onChange(e.target.checked)}
                        className="accent-[#16302B]"
                      />
                      <span>{toggle.label}</span>
                    </label>
                  ))}
                </div>

                {serialVerified && (
                  <div>
                    <label className="mb-1 block font-medium text-[var(--text-secondary)]">
                      Caseback / Movement Serial (auto-masked publicly)
                    </label>
                    <input
                      value={serialInput}
                      onChange={(e) => setSerialInput(e.target.value)}
                      placeholder="e.g. SK928172 (displayed as SK****172)"
                      className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-[var(--text-primary)]">
                    Seller Name
                  </label>
                  <input
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
                {isOwner && (
                  <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#A8864A]/45 bg-[#A8864A]/10 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={requestBoost}
                      onChange={(e) => setRequestBoost(e.target.checked)}
                    />
                    <span className="font-medium text-[var(--accent-text)]">
                      Feature as Promoted Slot
                    </span>
                  </label>
                )}
              </div>

              <div>
                <label className="mb-1 block font-medium text-[var(--text-primary)]">
                  Condition &amp; History Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Service history, spare links, crystal & bezel condition…"
                  className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={panIndiaShipping}
                    onChange={(e) => setPanIndiaShipping(e.target.checked)}
                    className="accent-[#16302B]"
                  />
                  <Truck className="h-3.5 w-3.5 text-[#A8864A]" />
                  <span>
                    <strong>Pan-India Insured Shipping Available</strong> (Ship securely to any State / UT via insured courier)
                  </span>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-3">
                <input
                  type="checkbox"
                  checked={attestGenuine}
                  onChange={(e) => setAttestGenuine(e.target.checked)}
                  className="mt-0.5 accent-[#16302B]"
                />
                <span>
                  I confirm this is a <strong>100% genuine traditional wristwatch</strong>{" "}
                  (no replicas, no knockoffs, no smartwatches) and provenance
                  details are accurate.
                </span>
              </label>

              <div className="flex justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={submitting}>
                  Publish Watch Listing
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
