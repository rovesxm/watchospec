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
  priority = false,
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
    <article className="card-cv-auto group flex flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-[#FFFFFF] transition-[transform,border-color,box-shadow] duration-200 ease-out dark:border-white/10 dark:bg-[#1A2622] lg:hover:-translate-y-0.5 hover:border-[var(--accent-gold)]">
      <div>
        {/* 4:3 High-Contrast Studio Image Stage with Top-Right Frosted 36px Heart */}
        <div className="relative aspect-[4/3] overflow-hidden border-b border-black/10 bg-[#FFFFFF] dark:border-white/10 dark:bg-[#1A2622]">
          <Link href={`/watches/${watch.slug}`} prefetch={true} className="block h-full w-full">
            <WatchVisualCard
              imageUrl={primaryImage?.public_url ?? null}
              slug={watch.slug}
              brand={watch.brand.name}
              model={watch.name}
              referenceNumber={watch.reference_number ?? watch.model_number}
              category={watch.category}
              movementType={watch.movement_type}
              aspectClass="aspect-[4/3]"
              priority={priority}
            />
          </Link>

          <button
            type="button"
            disabled={favPending}
            onClick={handleToggleFavorite}
            aria-pressed={favorited}
            aria-label={
              favorited
                ? `Remove ${watch.brand.name} ${watch.name} from favorites`
                : `Save ${watch.brand.name} ${watch.name} to favorites`
            }
            className={`absolute right-2.5 top-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-colors duration-200 ${
              favorited
                ? "border-[var(--accent-gold)] bg-white/90 text-[var(--accent-gold)] dark:bg-black/50"
                : "border-black/10 bg-white/80 text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold)] dark:border-white/15 dark:bg-black/40"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${favorited ? "fill-current" : ""}`}
              strokeWidth={1.5}
            />
          </button>
        </div>

        {/* Clean Structured Body */}
        <div className="flex flex-col gap-2 p-4">
          <p className="truncate text-[11px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
            {watch.brand.name}
          </p>

          <h3 className="truncate font-sans text-[15px] font-semibold leading-snug text-[var(--text-primary)]">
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

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="font-sans text-base font-bold text-[var(--text-primary)] tabular-nums">
              {watch.price_inr !== null
                ? formatINR(watch.price_inr)
                : "Price N/A"}
            </p>
            {scoreValue !== null && (
              <span className="font-mono inline-flex items-center rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold)]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-gold)] tabular-nums">
                SpecoScore {Math.round(scoreValue)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stacked on Mobile, Side-by-Side from sm+ Footer Actions */}
      <div className="grid grid-cols-1 gap-2 border-t border-black/10 p-3 dark:border-white/10 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleToggleCompare}
          className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors duration-200 ${
            inCompare
              ? "border-[var(--accent-gold)] bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]"
              : "border-black/15 bg-transparent text-[var(--text-primary)] hover:border-[var(--accent-gold)] hover:bg-[var(--bg-subtle)] dark:border-white/15"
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
          className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-[var(--accent-gold)] px-3 text-xs font-semibold text-[#121A17] transition-opacity duration-200 hover:opacity-90"
        >
          View Specs
        </Link>
      </div>
    </article>
  );
}

export const WatchCard = React.memo(WatchCardComponent);
