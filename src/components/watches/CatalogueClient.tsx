"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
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
  HOROLOGY_MOVEMENT_OPTIONS,
  HOROLOGY_STYLE_OPTIONS,
  STRAP_MATERIAL_OPTIONS,
  WATCH_GENDER_OPTIONS,
  type CatalogueSort,
  type StrapFilter,
  type WatchGenderFilter,
  type WatchStyleFilter,
} from "@/lib/domain/catalogue";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import type {
  Brand,
  MovementType,
  WatchWithRelations,
} from "@/types/database";

const PAGE_SIZE = 24;

export function CatalogueClient({
  watches,
  totalCount,
  brands,
  favoriteWatchIds: initialFavoriteWatchIds = [],
  isSignedIn: initialIsSignedIn = false,
  usingFallback,
  initialQuery = "",
  initialBrand = "all",
  initialMovement = "all",
  initialStyle = "all",
  initialGender = "all",
  initialStrap = "all",
  initialMaxDiameter = "",
}: {
  watches: WatchWithRelations[];
  totalCount?: number;
  brands: Brand[];
  favoriteWatchIds?: string[];
  isSignedIn?: boolean;
  usingFallback: boolean;
  initialQuery?: string;
  initialBrand?: string;
  initialMovement?: MovementType | "all";
  initialStyle?: WatchStyleFilter;
  initialGender?: WatchGenderFilter;
  initialStrap?: StrapFilter;
  initialMaxDiameter?: string;
}) {
  const searchParams = useSearchParams();
  const [favoriteWatchIds, setFavoriteWatchIds] = React.useState<string[]>(
    initialFavoriteWatchIds
  );
  const [isSignedIn, setIsSignedIn] = React.useState(initialIsSignedIn);

  const [q, setQ] = React.useState(
    () => searchParams.get("q") ?? initialQuery
  );
  const [brand, setBrand] = React.useState(
    () => searchParams.get("brand") ?? initialBrand
  );
  const [style, setStyle] = React.useState<WatchStyleFilter>(
    () => (searchParams.get("style") as WatchStyleFilter) ?? initialStyle
  );
  const [movement, setMovement] = React.useState<MovementType | "all">(
    () => (searchParams.get("movement") as MovementType | "all") ?? initialMovement
  );
  const [gender, setGender] = React.useState<WatchGenderFilter>(
    () => (searchParams.get("gender") as WatchGenderFilter) ?? initialGender
  );
  const [strap, setStrap] = React.useState<StrapFilter>(
    () => (searchParams.get("strap") as StrapFilter) ?? initialStrap
  );
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");
  const [minDiameter, setMinDiameter] = React.useState("");
  const [maxDiameter, setMaxDiameter] = React.useState(
    () => searchParams.get("maxDiameter") ?? initialMaxDiameter
  );
  const [minWaterRes, setMinWaterRes] = React.useState("all");
  const [sort, setSort] = React.useState<CatalogueSort>("popularity");
  const [page, setPage] = React.useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  const searchKey = searchParams.toString();
  const prevSearchKeyRef = React.useRef(searchKey);

  React.useEffect(() => {
    if (prevSearchKeyRef.current === searchKey) return;
    prevSearchKeyRef.current = searchKey;
    setQ(searchParams.get("q") ?? initialQuery);
    setBrand(searchParams.get("brand") ?? initialBrand);
    setStyle((searchParams.get("style") as WatchStyleFilter) ?? initialStyle);
    setMovement(
      (searchParams.get("movement") as MovementType | "all") ?? initialMovement
    );
    setGender((searchParams.get("gender") as WatchGenderFilter) ?? initialGender);
    setStrap((searchParams.get("strap") as StrapFilter) ?? initialStrap);
    setMaxDiameter(searchParams.get("maxDiameter") ?? initialMaxDiameter);
  }, [
    searchKey,
    searchParams,
    initialQuery,
    initialBrand,
    initialStyle,
    initialMovement,
    initialGender,
    initialStrap,
    initialMaxDiameter,
  ]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/favorites", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (typeof data.isSignedIn === "boolean") {
          setIsSignedIn(data.isSignedIn);
        }
        if (Array.isArray(data.watchIds)) {
          setFavoriteWatchIds(data.watchIds as string[]);
        }
      })
      .catch(() => {
        // non-fatal
      });
    return () => {
      active = false;
    };
  }, []);

  const debouncedQ = useDebouncedValue(q, 150);
  const debouncedMinPrice = useDebouncedValue(minPrice, 150);
  const debouncedMaxPrice = useDebouncedValue(maxPrice, 150);
  const debouncedMinDiameter = useDebouncedValue(minDiameter, 150);
  const debouncedMaxDiameter = useDebouncedValue(maxDiameter, 150);

  const favSet = React.useMemo(
    () => new Set(favoriteWatchIds),
    [favoriteWatchIds]
  );

  const serverMode = typeof totalCount === "number" && totalCount > watches.length;
  const [serverState, setServerState] = React.useState<{
    watches: WatchWithRelations[];
    total: number;
    totalPages: number;
    loading: boolean;
  }>({
    watches,
    total: totalCount ?? watches.length,
    totalPages: Math.max(1, Math.ceil((totalCount ?? watches.length) / PAGE_SIZE)),
    loading: false,
  });

  const isDefaultFirstPage =
    page === 1 &&
    !debouncedQ.trim() &&
    brand === "all" &&
    style === "all" &&
    movement === "all" &&
    gender === "all" &&
    strap === "all" &&
    !debouncedMinPrice &&
    !debouncedMaxPrice &&
    !debouncedMinDiameter &&
    !debouncedMaxDiameter &&
    minWaterRes === "all" &&
    sort === "popularity";

  React.useEffect(() => {
    if (!serverMode) return;
    if (isDefaultFirstPage) {
      setServerState({
        watches,
        total: totalCount ?? watches.length,
        totalPages: Math.max(
          1,
          Math.ceil((totalCount ?? watches.length) / PAGE_SIZE)
        ),
        loading: false,
      });
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams();
    if (debouncedQ.trim()) params.set("q", debouncedQ.trim());
    if (brand !== "all") params.set("brand", brand);
    if (style !== "all") params.set("style", style);
    if (movement !== "all") params.set("movement", movement);
    if (gender !== "all") params.set("gender", gender);
    if (strap !== "all") params.set("strap", strap);
    if (debouncedMinPrice) params.set("minPrice", debouncedMinPrice);
    if (debouncedMaxPrice) params.set("maxPrice", debouncedMaxPrice);
    if (debouncedMinDiameter) params.set("minDia", debouncedMinDiameter);
    if (debouncedMaxDiameter) params.set("maxDia", debouncedMaxDiameter);
    if (minWaterRes !== "all") params.set("minWr", minWaterRes);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(PAGE_SIZE));

    setServerState((prev) => ({ ...prev, loading: true }));

    fetch(`/api/watches/search?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.watches)) return;
        setServerState({
          watches: data.watches as WatchWithRelations[],
          total: typeof data.total === "number" ? data.total : data.watches.length,
          totalPages: typeof data.totalPages === "number" ? data.totalPages : 1,
          loading: false,
        });
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        setServerState((prev) => ({ ...prev, loading: false }));
      });

    return () => controller.abort();
  }, [
    serverMode,
    isDefaultFirstPage,
    watches,
    totalCount,
    debouncedQ,
    brand,
    style,
    movement,
    gender,
    strap,
    debouncedMinPrice,
    debouncedMaxPrice,
    debouncedMinDiameter,
    debouncedMaxDiameter,
    minWaterRes,
    sort,
    page,
  ]);

  const filteredLocal = React.useMemo(
    () =>
      serverMode
        ? []
        : filterAndSortWatches(watches, {
            q: debouncedQ,
            brand,
            style,
            movement,
            gender,
            strap,
            minPrice: debouncedMinPrice ? Number(debouncedMinPrice) : null,
            maxPrice: debouncedMaxPrice ? Number(debouncedMaxPrice) : null,
            minDiameter: debouncedMinDiameter ? Number(debouncedMinDiameter) : null,
            maxDiameter: debouncedMaxDiameter ? Number(debouncedMaxDiameter) : null,
            minWaterResistance: minWaterRes !== "all" ? Number(minWaterRes) : null,
            sort,
          }),
    [
      serverMode,
      watches,
      debouncedQ,
      brand,
      style,
      movement,
      gender,
      strap,
      debouncedMinPrice,
      debouncedMaxPrice,
      debouncedMinDiameter,
      debouncedMaxDiameter,
      minWaterRes,
      sort,
    ]
  );

  React.useEffect(() => {
    setPage(1);
  }, [
    debouncedQ,
    brand,
    style,
    movement,
    gender,
    strap,
    debouncedMinPrice,
    debouncedMaxPrice,
    debouncedMinDiameter,
    debouncedMaxDiameter,
    minWaterRes,
    sort,
  ]);

  const totalMatching = serverMode ? serverState.total : filteredLocal.length;
  const totalPages = serverMode
    ? serverState.totalPages
    : Math.max(1, Math.ceil(filteredLocal.length / PAGE_SIZE));
  const paginated = serverMode
    ? serverState.watches
    : filteredLocal.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasSampleRows = paginated.some((w) => w.is_sample);

  const resetAll = () => {
    setQ("");
    setBrand("all");
    setStyle("all");
    setMovement("all");
    setGender("all");
    setStrap("all");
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
        label="Movement (Traditional Only)"
        value={movement}
        onChange={(e) => setMovement(e.target.value as MovementType | "all")}
        options={HOROLOGY_MOVEMENT_OPTIONS}
      />

      <Select
        label="Style & Display"
        value={style}
        onChange={(e) => setStyle(e.target.value as WatchStyleFilter)}
        options={HOROLOGY_STYLE_OPTIONS}
      />

      <Select
        label="Fit / Gender"
        value={gender}
        onChange={(e) => setGender(e.target.value as WatchGenderFilter)}
        options={WATCH_GENDER_OPTIONS}
      />

      <Select
        label="Strap Material"
        value={strap}
        onChange={(e) => setStrap(e.target.value as StrapFilter)}
        options={STRAP_MATERIAL_OPTIONS}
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
      {usingFallback && totalMatching < 30 && (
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
                {serverMode && serverState.loading ? "Updating…" : `${totalMatching} found`}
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
                {totalMatching}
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
              {paginated.map((watch, idx) => (
                <WatchCard
                  key={watch.id}
                  watch={watch}
                  initialFavorited={favSet.has(watch.id)}
                  isSignedIn={isSignedIn}
                  priority={idx < 4}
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
            Show {totalMatching} watches
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
