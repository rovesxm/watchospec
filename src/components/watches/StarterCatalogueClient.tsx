"use client";

import * as React from "react";
import { Alert, Badge, EmptyState, Input, Select } from "@/components/ui";
import { WatchPreviewCard } from "./WatchPreviewCard";
import { STARTER_BRANDS, STARTER_WATCH_PREVIEWS } from "@/lib/data/sample-preview";

export function StarterCatalogueClient({
  initialQuery = "",
}: {
  initialQuery?: string;
}) {
  const [query, setQuery] = React.useState(initialQuery);
  const [brandFilter, setBrandFilter] = React.useState("all");
  const [movementFilter, setMovementFilter] = React.useState("all");

  const filtered = STARTER_WATCH_PREVIEWS.filter((w) => {
    const matchesQuery =
      !query.trim() ||
      w.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      w.brand.toLowerCase().includes(query.trim().toLowerCase());
    const matchesBrand =
      brandFilter === "all" ||
      w.brand.toLowerCase() === brandFilter.toLowerCase();
    const matchesMovement =
      movementFilter === "all" ||
      w.movementType.toLowerCase() === movementFilter.toLowerCase();
    return matchesQuery && matchesBrand && matchesMovement;
  });

  return (
    <div className="space-y-6">
      <Alert variant="warning" title="Phase 1 Starter Preview (Sample Data)">
        Full PostgreSQL watch catalogue, owner CRUD, verified specification
        citations, and CSV bulk upload arrive in Phase 2. Sample entries below
        show &ldquo;Not available&rdquo; for unverified prices and specs.
      </Alert>

      <div className="grid grid-cols-1 gap-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:grid-cols-3">
        <Input
          label="Search models"
          placeholder="Search Seiko, Duro, PRX…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          label="Brand"
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          options={[
            { value: "all", label: "All starter brands" },
            ...STARTER_BRANDS.map((b) => ({ value: b.name, label: b.name })),
          ]}
        />
        <Select
          label="Movement"
          value={movementFilter}
          onChange={(e) => setMovementFilter(e.target.value)}
          options={[
            { value: "all", label: "All movements" },
            { value: "Automatic", label: "Automatic" },
            { value: "Manual", label: "Manual" },
            { value: "Quartz", label: "Quartz" },
            { value: "Solar Quartz", label: "Solar Quartz" },
            { value: "Digital", label: "Digital" },
          ]}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span>
          Showing <strong className="text-[var(--text-primary)]">{filtered.length}</strong>{" "}
          of {STARTER_WATCH_PREVIEWS.length} starter previews
        </span>
        <Badge variant="sample">Sample Data</Badge>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching starter previews"
          description="Try clearing your brand or movement filter."
          actionLabel="Reset filters"
          onAction={() => {
            setQuery("");
            setBrandFilter("all");
            setMovementFilter("all");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((watch) => (
            <WatchPreviewCard key={watch.slug} watch={watch} />
          ))}
        </div>
      )}
    </div>
  );
}
