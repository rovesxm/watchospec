"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Heart, Plus } from "lucide-react";
import { Badge } from "@/components/ui";
import { WatchPlaceholder } from "./WatchPlaceholder";
import { useCompareTray } from "@/components/layout/CompareTrayContext";
import { useToast } from "@/components/ui/Toast";
import { formatINR, formatIndianDate } from "@/lib/domain/format";
import type { StarterWatchPreview } from "@/lib/data/sample-preview";

export function WatchPreviewCard({ watch }: { watch: StarterWatchPreview }) {
  const { addItem, removeItem, hasItem } = useCompareTray();
  const { pushToast } = useToast();
  const inCompare = hasItem(watch.slug);

  const handleToggleCompare = () => {
    if (inCompare) {
      removeItem(watch.slug);
      pushToast(`Removed ${watch.name} from compare tray.`, "info");
      return;
    }
    const res = addItem({
      slug: watch.slug,
      brand: watch.brand,
      name: watch.name,
    });
    if (res.added) {
      pushToast(`Added ${watch.brand} ${watch.name} to compare tray.`, "success");
    } else if (res.reason) {
      pushToast(res.reason, "warning");
    }
  };

  return (
    <article className="group flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--accent-color)]">
      <div>
        <div className="relative overflow-hidden rounded-t-[5px] border-b border-[var(--border-hairline)]">
          <WatchPlaceholder label="Image pending" />
          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
            {watch.isSample && <Badge variant="sample">Sample Data</Badge>}
          </div>
          <Link
            href="/favorites"
            aria-label={`Save ${watch.brand} ${watch.name} to favorites`}
            className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-color)] hover:text-[var(--text-primary)]"
          >
            <Heart className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
              {watch.brand}
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              {watch.movementType}
            </span>
          </div>

          <h3 className="font-editorial text-lg leading-snug text-[var(--text-primary)]">
            <Link
              href={`/watches?q=${encodeURIComponent(watch.name)}`}
              className="hover:underline underline-offset-4 decoration-[var(--accent-color)]"
            >
              {watch.name}
            </Link>
          </h3>

          <div className="flex items-baseline justify-between gap-2 pt-1">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                {watch.priceInr !== null
                  ? formatINR(watch.priceInr)
                  : "Not available"}
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {watch.priceAsOf
                  ? `as of ${formatIndianDate(watch.priceAsOf)}`
                  : "Verified INR price pending"}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
                SpecoScore: {watch.specoScore ?? "N/A"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border-hairline)] px-4 py-2.5">
        <span className="text-xs text-[var(--text-secondary)]">
          {watch.category}
        </span>
        <button
          type="button"
          onClick={handleToggleCompare}
          className={`inline-flex items-center gap-1 rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors ${
            inCompare
              ? "border-[var(--brand-deep)] bg-[var(--brand-deep)] text-[var(--brand-deep-foreground)]"
              : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-color)]"
          }`}
        >
          {inCompare ? (
            <>
              <Check className="h-3 w-3" /> In tray
            </>
          ) : (
            <>
              <Plus className="h-3 w-3" /> Compare
            </>
          )}
        </button>
      </div>
    </article>
  );
}
