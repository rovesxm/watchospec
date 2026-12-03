"use client";

import * as React from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Drawer,
  EmptyState,
  Input,
  Pagination,
  Select,
} from "@/components/ui";
import { WatchCard } from "./WatchCard";
import {
  filterAndSortWatches,
  type CatalogueSort,
} from "@/lib/domain/catalogue";
import type {
  Brand,
  MovementType,
  WatchCategory,
  WatchWithRelations,
} from "@/types/database";

const PAGE_SIZE = 12;

export function CatalogueClient({
  watches,
  brands,
  favoriteWatchIds,
  isSignedIn,
  usingFallback,
  initialQuery = "",
  initialBrand = "all",
}: {
  watches: WatchWithRelations[];
  brands: Brand[];
  favoriteWatchIds: string[];
  isSignedIn: boolean;
  usingFallback: boolean;
  initialQuery?: string;
  initialBrand?: string;
}) {
  const [q, setQ] = React.useState(initialQuery);
  const [brand, setBrand] = React.useState(initialBrand);
  const [category, setCategory] = React.useState<WatchCategory | "all">("all");
  const [movement, setMovement] = React.useState<MovementType | "all">("all");
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");
  const [minDiameter, setMinDiameter] = React.useState("");
  const [maxDiameter, setMaxDiameter] = React.useState("");
  const [minWaterRes, setMinWaterRes] = React.useState("all");
  const [sort, setSort] = React.useState<CatalogueSort>("popularity");
  const [page, setPage] = React.useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const favSet = React.useMemo(
    () => new Set(favoriteWatchIds),
    [favoriteWatchIds]
  );

  const filtered = React.useMemo(
    () =>
      filterAndSortWatches(watches, {
        q,
        brand,
        category,
        movement,
        minPrice: minPrice ? Number(minPrice) : null,
        maxPrice: maxPrice ? Number(maxPrice) : null,
        minDiameter: minDiameter ? Number(minDiameter) : null,
        maxDiameter: maxDiameter ? Number(maxDiameter) : null,
        minWaterResistance: minWaterRes !== "all" ? Number(minWaterRes) : null,
        sort,
      }),
    [
      watches,
      q,
      brand,
      category,
      movement,
      minPrice,
      maxPrice,
      minDiameter,
      maxDiameter,
      minWaterRes,
      sort,
    ]
  );

  React.useEffect(() => {
    setPage(1);
  }, [
    q,
    brand,
    category,
    movement,
    minPrice,
    maxPrice,
    minDiameter,
    maxDiameter,
    minWaterRes,
    sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasSampleRows = filtered.some((w) => w.is_sample);

  const resetAll = () => {
    setQ("");
    setBrand("all");
    setCategory("all");
    setMovement("all");
    setMinPrice("");
    setMaxPrice("");
    setMinDiameter("");
    setMaxDiameter("");
    setMinWaterRes("all");
    setSort("popularity");
  };

  const filterForm = (
    <div className="space-y-4">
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
        label="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value as WatchCategory | "all")}
        options={[
          { value: "all", label: "All categories" },
          { value: "everyday", label: "Everyday" },
          { value: "dress", label: "Dress" },
          { value: "diver", label: "Diver" },
          { value: "field", label: "Field" },
          { value: "pilot", label: "Pilot" },
          { value: "chronograph", label: "Chronograph" },
          { value: "gmt", label: "GMT" },
          { value: "digital", label: "Digital" },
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

      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Min ₹"
          type="number"
          min={0}
          placeholder="0"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
        />
        <Input
          label="Max ₹"
          type="number"
          min={0}
          placeholder="50000"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Min Case (mm)"
          type="number"
          step="0.5"
          min={20}
          placeholder="34"
          value={minDiameter}
          onChange={(e) => setMinDiameter(e.target.value)}
        />
        <Input
          label="Max Case (mm)"
          type="number"
          step="0.5"
          min={20}
          placeholder="46"
          value={maxDiameter}
          onChange={(e) => setMaxDiameter(e.target.value)}
        />
      </div>

      <Select
        label="Water Resistance"
        value={minWaterRes}
        onChange={(e) => setMinWaterRes(e.target.value)}
        options={[
          { value: "all", label: "Any rating" },
          { value: "30", label: "30 m / 3 ATM & above" },
          { value: "50", label: "50 m / 5 ATM & above" },
          { value: "100", label: "100 m / 10 ATM & above" },
          { value: "200", label: "200 m / 20 ATM & above" },
        ]}
      />

      <Button
        variant="ghost"
        size="sm"
        className="w-full"
        onClick={resetAll}
      >
        Reset all filters
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      {usingFallback && (
        <Alert variant="warning" title="Local Starter Sample Catalogue">
          Supabase is not configured yet, so WatchoSpec is showing starter{" "}
          <strong>SAMPLE DATA</strong> watches. Once Supabase is connected,
          watches added or imported in <code>/owner/watches</code> appear here
          live.
        </Alert>
      )}

      {/* Search + Sort + Mobile Filter Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="Search watches"
            placeholder="Search by brand, model, reference, or calibre…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex items-end gap-2">
          <div className="w-48">
            <Select
              label="Sort by"
              value={sort}
              onChange={(e) => setSort(e.target.value as CatalogueSort)}
              options={[
                { value: "popularity", label: "Most Popular" },
                { value: "price_asc", label: "Price: Low to High" },
                { value: "price_desc", label: "Price: High to Low" },
                { value: "newest", label: "Newest Launch" },
              ]}
            />
          </div>
          <Button
            variant="secondary"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-lg text-[var(--text-primary)]">
                Refine Catalogue
              </h2>
              <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                {filtered.length} found
              </span>
            </div>
            {filterForm}
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span>
              Showing{" "}
              <strong className="text-[var(--text-primary)] tabular-nums">
                {paginated.length}
              </strong>{" "}
              of{" "}
              <strong className="text-[var(--text-primary)] tabular-nums">
                {filtered.length}
              </strong>{" "}
              watches
            </span>
            {hasSampleRows && <Badge variant="sample">Sample Data</Badge>}
          </div>

          {paginated.length === 0 ? (
            <EmptyState
              title="No watches match your filters"
              description="Adjust your price, case diameter, or movement filter—or reset all filters to view the full catalogue."
              actionLabel="Reset filters"
              onAction={resetAll}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {paginated.map((watch) => (
                <WatchCard
                  key={watch.id}
                  watch={watch}
                  initialFavorited={favSet.has(watch.id)}
                  isSignedIn={isSignedIn}
                />
              ))}
            </div>
          )}

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Mobile Bottom Sheet Filters (A5) */}
      <Drawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Watches"
        side="bottom"
      >
        <div className="space-y-4 pb-6">
          {filterForm}
          <Button
            variant="primary"
            className="w-full"
            onClick={() => setMobileFiltersOpen(false)}
          >
            Show {filtered.length} watches
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
