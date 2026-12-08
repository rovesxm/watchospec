"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Heart, Plus } from "lucide-react";
import { WatchVisualCard } from "./WatchVisualCard";
import { useCompareTray } from "@/components/layout/CompareTrayContext";
import { useToast } from "@/components/ui/Toast";
import { formatINR } from "@/lib/domain/format";
import type { WatchWithRelations } from "@/types/database";

function WatchCardComponent({
  watch,
  initialFavorited = false,
  isSignedIn = false,
}: {
  watch: WatchWithRelations;
  initialFavorited?: boolean;
  isSignedIn?: boolean;
  priority?: boolean;
}) {
  const { addItem, removeItem, hasItem } = useCompareTray();
  const { pushToast } = useToast();
  const [favorited, setFavorited] = React.useState(initialFavorited);
  const [favPending, setFavPending] = React.useState(false);

  React.useEffect(() => {
    setFavorited(initialFavorited);
  }, [initialFavorited]);

  const inCompare = hasItem(watch.slug);
  const primaryImage =
    watch.images.find((img) => img.is_primary) ?? watch.images[0] ?? null;

  const scoreValue =
    watch.specoscore?.owner_override_score ??
    watch.specoscore?.computed_score ??
    null;

  const handleToggleCompare = () => {
    if (inCompare) {
      removeItem(watch.slug);
      pushToast(`Removed ${watch.name} from compare tray.`, "info");
      return;
    }
    const res = addItem({
      slug: watch.slug,
      brand: watch.brand.name,
      name: watch.name,
    });
    if (res.added) {
      pushToast(
        `Added ${watch.brand.name} ${watch.name} to compare tray.`,
        "success"
      );
    } else if (res.reason) {
      pushToast(res.reason, "warning");
    }
  };

  const handleToggleFavorite = async () => {
    if (!isSignedIn) {
      pushToast("Sign in to save watches to your favorites.", "info");
      return;
    }
    setFavPending(true);
    try {
      const res = await fetch("/api/favorites", {
        method: favorited ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ watch_id: watch.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Could not update favorite.", "danger");
        return;
      }
      setFavorited(!favorited);
      pushToast(
        !favorited ? "Saved to favorites." : "Removed from favorites.",
        "success"
      );
    } finally {
      setFavPending(false);
    }
  };

  const movementLabel = watch.movement_type
    ? watch.movement_type.replace("_", " ")
    : "Watch";

  return (
    <article className="card-cv-auto group flex flex-col justify-between overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[0_2px_10px_rgba(31,42,46,0.04)] transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--accent-gold)] hover:shadow-md dark:shadow-[0_4px_16px_rgba(16,24,21,0.35)]">
      <div>
        {/* Square studio image stage with subtle favorite icon only */}
        <div className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[#EFEAE0]/60 dark:bg-[#1E2C27]">
          <Link href={`/watches/${watch.slug}`} prefetch={true} className="block">
            <WatchVisualCard
              imageUrl={primaryImage?.public_url ?? null}
              slug={watch.slug}
              brand={watch.brand.name}
              model={watch.name}
              referenceNumber={watch.reference_number ?? watch.model_number}
              category={watch.category}
              movementType={watch.movement_type}
              aspectClass="aspect-square"
            />
          </Link>

          <button
            type="button"
            disabled={favPending}
            onClick={handleToggleFavorite}
            aria-label={
              favorited
                ? `Remove ${watch.brand.name} ${watch.name} from favorites`
                : `Save ${watch.brand.name} ${watch.name} to favorites`
            }
            className={`absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border bg-[var(--bg-surface)]/90 transition-colors duration-150 ${
              favorited
                ? "border-[var(--status-danger)] text-[var(--status-danger)]"
                : "border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${favorited ? "fill-current" : ""}`}
              strokeWidth={1.5}
            />
          </button>
        </div>

        {/* Minimal Structured Body */}
        <div className="space-y-1.5 p-4">
          <p className="truncate text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            {watch.brand.name}
          </p>

          <h3 className="truncate text-[15px] font-semibold leading-snug text-[var(--text-primary)]">
            <Link
              href={`/watches/${watch.slug}`}
              prefetch={true}
              className="hover:underline underline-offset-4"
            >
              {watch.name}
            </Link>
          </h3>

          <p className="font-mono truncate text-xs text-[var(--text-secondary)] tabular-nums capitalize">
            {watch.case_diameter_mm ? `${watch.case_diameter_mm} mm` : "Size N/A"}
            {" · "}
            {watch.water_resistance_m ? `${watch.water_resistance_m} m` : "WR N/A"}
            {" · "}
            {movementLabel}
          </p>

          <div className="flex items-center justify-between gap-2 pt-1.5">
            <p className="font-mono text-[15px] font-bold text-[var(--text-primary)] tabular-nums">
              {watch.price_inr !== null
                ? formatINR(watch.price_inr)
                : "Price N/A"}
            </p>
            {scoreValue !== null && (
              <span className="font-mono inline-flex items-center rounded-[6px] border border-[var(--accent-gold)]/40 bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] tabular-nums">
                SpecoScore {Math.round(scoreValue)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2 Clean Footer Actions: Compare (outline) + View Specs (solid primary green) */}
      <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] p-3">
        <button
          type="button"
          onClick={handleToggleCompare}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-[8px] border px-2.5 text-xs font-medium transition-colors duration-150 ${
            inCompare
              ? "border-[var(--accent-gold)] bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]"
              : "border-[var(--border-hairline)] bg-transparent text-[var(--text-primary)] hover:border-[var(--accent-gold)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          {inCompare ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} /> In Tray
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5 text-[var(--accent-gold)]" strokeWidth={1.5} /> Compare
            </>
          )}
        </button>

        <Link
          href={`/watches/${watch.slug}`}
          prefetch={true}
          className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[var(--brand-deep)] px-2.5 text-xs font-semibold text-[var(--brand-deep-foreground)] transition-colors duration-150 hover:bg-[var(--brand-deep-hover)]"
        >
          View Specs
        </Link>
      </div>
    </article>
  );
}

export const WatchCard = React.memo(WatchCardComponent);
