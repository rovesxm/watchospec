"use client";

import * as React from "react";
import { Search, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui";
import { WATCH_DIRECTORY, type DirectoryWatchEntry } from "@/data/watchDirectory";
import type { CachedWatchOption } from "@/lib/data/live-cache";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import type { WatchWithRelations } from "@/types/database";

export type WatchComboboxSelection =
  | {
      kind: "catalogue";
      label: string;
      slug: string;
      watch: WatchWithRelations;
    }
  | {
      kind: "cache";
      label: string;
      query: string;
      cached: CachedWatchOption;
    }
  | {
      kind: "directory";
      label: string;
      query: string;
      entry: DirectoryWatchEntry;
    }
  | {
      kind: "ai_custom";
      label: string;
      query: string;
    };

export interface GroupedWatchSuggestions {
  catalogue: WatchComboboxSelection[];
  verifiedCache: WatchComboboxSelection[];
  directory: WatchComboboxSelection[];
}

export function buildWatchSuggestions(params: {
  query: string;
  catalogueWatches: WatchWithRelations[];
  cachedWatches: CachedWatchOption[];
  directory?: DirectoryWatchEntry[];
}): GroupedWatchSuggestions {
  const q = params.query.trim().toLowerCase();
  const dir = params.directory ?? WATCH_DIRECTORY;
  const seenLabels = new Set<string>();

  const matchesQuery = (fields: Array<string | null | undefined>) => {
    if (!q) return true;
    const tokens = q.split(/\s+/).filter(Boolean);
    const haystack = fields.filter(Boolean).join(" ").toLowerCase();
    return tokens.every((t) => haystack.includes(t));
  };

  const catalogue: WatchComboboxSelection[] = [];
  for (const w of params.catalogueWatches) {
    if (
      matchesQuery([
        w.brand.name,
        w.name,
        w.reference_number,
        w.model_number,
        w.category,
      ])
    ) {
      const label = `${w.brand.name} ${w.name}`;
      seenLabels.add(label.toLowerCase());
      catalogue.push({
        kind: "catalogue",
        label,
        slug: w.slug,
        watch: w,
      });
      if (catalogue.length >= (q ? 20 : 10)) break;
    }
  }

  const verifiedCache: WatchComboboxSelection[] = [];
  for (const c of params.cachedWatches) {
    const label = `${c.brand} ${c.modelName}`;
    if (seenLabels.has(label.toLowerCase())) continue;
    if (matchesQuery([c.brand, c.modelName, c.reference, c.querySlug])) {
      seenLabels.add(label.toLowerCase());
      verifiedCache.push({
        kind: "cache",
        label,
        query: c.reference ? `${label} ${c.reference}` : label,
        cached: c,
      });
      if (verifiedCache.length >= 10) break;
    }
  }

  const directory: WatchComboboxSelection[] = [];
  for (const entry of dir) {
    const label = `${entry.brand} ${entry.model_name}`;
    if (seenLabels.has(label.toLowerCase())) continue;
    if (
      matchesQuery([
        entry.brand,
        entry.model_name,
        entry.reference,
        entry.category,
      ])
    ) {
      seenLabels.add(label.toLowerCase());
      directory.push({
        kind: "directory",
        label,
        query: `${entry.brand} ${entry.model_name} ${entry.reference}`.trim(),
        entry,
      });
      if (directory.length >= 20) break;
    }
  }

  return { catalogue, verifiedCache, directory };
}

export function WatchAutocompleteCombobox({
  id,
  label,
  placeholder,
  value,
  selection,
  catalogueWatches,
  cachedWatches,
  onInputChange,
  onSelect,
  onClear,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  selection: WatchComboboxSelection | null;
  catalogueWatches: WatchWithRelations[];
  cachedWatches: CachedWatchOption[];
  onInputChange: (nextText: string) => void;
  onSelect: (choice: WatchComboboxSelection) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [highlightIdx, setHighlightIdx] = React.useState(0);
  const [remoteWatches, setRemoteWatches] = React.useState<WatchWithRelations[]>([]);
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const debouncedValue = useDebouncedValue(value, 250);

  React.useEffect(() => {
    const q = debouncedValue.trim();
    if (!q) {
      setRemoteWatches([]);
      return;
    }

    const controller = new AbortController();
    fetch(`/api/watches/search?q=${encodeURIComponent(q)}&limit=18`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.watches)) {
          setRemoteWatches(data.watches as WatchWithRelations[]);
        }
      })
      .catch(() => {
        // fallback cleanly to local suggestions if offline or aborted
      });

    return () => controller.abort();
  }, [debouncedValue]);

  const combinedCatalogue = React.useMemo(() => {
    if (remoteWatches.length === 0) return catalogueWatches;
    const seen = new Set(remoteWatches.map((w) => w.slug));
    return [
      ...remoteWatches,
      ...catalogueWatches.filter((w) => !seen.has(w.slug)),
    ];
  }, [catalogueWatches, remoteWatches]);

  const grouped = React.useMemo(
    () =>
      buildWatchSuggestions({
        query: debouncedValue,
        catalogueWatches: combinedCatalogue,
        cachedWatches,
      }),
    [debouncedValue, combinedCatalogue, cachedWatches]
  );

  const trimmed = value.trim();
  const flatItems = React.useMemo(() => {
    const items: WatchComboboxSelection[] = [
      ...grouped.catalogue,
      ...grouped.verifiedCache,
      ...grouped.directory,
    ];
    if (trimmed.length >= 2) {
      items.push({
        kind: "ai_custom",
        label: trimmed,
        query: trimmed,
      });
    }
    return items;
  }, [grouped, trimmed]);

  React.useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  React.useEffect(() => {
    setHighlightIdx(0);
  }, [value]);

  const handlePick = (item: WatchComboboxSelection) => {
    onSelect(item);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flatItems.length > 0) {
        setHighlightIdx((i) => (i + 1) % flatItems.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flatItems.length > 0) {
        setHighlightIdx((i) => (i - 1 + flatItems.length) % flatItems.length);
      }
    } else if (e.key === "Enter") {
      if (flatItems.length > 0) {
        e.preventDefault();
        const picked = flatItems[highlightIdx] ?? flatItems[0];
        if (picked) handlePick(picked);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const selectionBadge =
    selection?.kind === "catalogue" ? (
      <Badge variant="success" className="text-[10px]">
        In Catalogue
      </Badge>
    ) : selection?.kind === "cache" ? (
      <Badge variant="info" className="text-[10px]">
        Verified Specs
      </Badge>
    ) : selection?.kind === "directory" ? (
      <Badge variant="brass" className="text-[10px]">
        Quick Lookup
      </Badge>
    ) : selection?.kind === "ai_custom" ? (
      <Badge variant="info" className="text-[10px]">
        AI Lookup
      </Badge>
    ) : null;

  let globalIdx = -1;

  const renderSection = (
    heading: string,
    items: WatchComboboxSelection[],
    badgeLabel: string,
    badgeVariant: "success" | "info" | "brass"
  ) => {
    if (items.length === 0) return null;
    return (
      <div className="py-1">
        <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          {heading}
        </p>
        {items.map((item) => {
          globalIdx += 1;
          const idx = globalIdx;
          const isHighlighted = idx === highlightIdx;
          const subtext =
            item.kind === "catalogue"
              ? item.watch.reference_number || item.watch.category
              : item.kind === "cache"
                ? item.cached.reference || "Cached live specifications"
                : item.kind === "directory"
                  ? `${item.entry.reference} · ${item.entry.category}`
                  : "";

          return (
            <button
              key={`${item.kind}-${item.label}-${idx}`}
              type="button"
              role="option"
              aria-selected={isHighlighted}
              onMouseDown={(e) => {
                e.preventDefault();
                handlePick(item);
              }}
              onMouseEnter={() => setHighlightIdx(idx)}
              className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors ${
                isHighlighted
                  ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/60"
              }`}
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{item.label}</p>
                {subtext && (
                  <p className="truncate text-[10px] text-[var(--text-secondary)]">
                    {subtext}
                  </p>
                )}
              </div>
              <Badge variant={badgeVariant} className="shrink-0 text-[10px]">
                {badgeLabel}
              </Badge>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div ref={wrapperRef} className="relative space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
        {selectionBadge}
      </div>

      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-secondary)]" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-autocomplete="list"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onInputChange(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-primary)] py-2 pl-9 pr-8 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[#A8864A] focus:outline-none"
        />
        {value && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onMouseDown={(e) => {
              e.preventDefault();
              onClear();
              setOpen(true);
            }}
            className="absolute right-2 rounded-[4px] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          className="absolute left-0 right-0 top-full z-40 mt-1 flex max-h-80 flex-col overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          <div className="min-h-0 flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
            {renderSection(
              "In Catalogue",
              grouped.catalogue,
              "In Catalogue",
              "success"
            )}
            {renderSection(
              "Verified Specs (Cached)",
              grouped.verifiedCache,
              "Verified Specs",
              "info"
            )}
            {renderSection(
              "Watch Directory (Alba–Zodiac)",
              grouped.directory,
              "Quick Lookup",
              "brass"
            )}

            {flatItems.length === 0 && (
              <p className="px-3 py-3 text-xs text-[var(--text-secondary)]">
                Type at least 2 characters to search or trigger AI Lookup.
              </p>
            )}
          </div>

          {trimmed.length >= 2 && (() => {
            globalIdx += 1;
            const aiIdx = globalIdx;
            const isHighlighted = aiIdx === highlightIdx;
            return (
              <div className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1.5">
                <button
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handlePick({
                      kind: "ai_custom",
                      label: trimmed,
                      query: trimmed,
                    });
                  }}
                  onMouseEnter={() => setHighlightIdx(aiIdx)}
                  className={`flex w-full items-center justify-between gap-2 rounded-[4px] px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    isHighlighted
                      ? "bg-[#A8864A]/15 text-[var(--text-primary)]"
                      : "text-[var(--text-primary)] hover:bg-[#A8864A]/10"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#A8864A]" />
                    <span className="truncate">
                      Compare &quot;{trimmed}&quot; via AI Lookup
                    </span>
                  </span>
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#A8864A]">
                    Gemini
                  </span>
                </button>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
