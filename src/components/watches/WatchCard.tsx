"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ExternalLink, Heart, Plus } from "lucide-react";
import { Badge } from "@/components/ui";
import { WatchVisualCard } from "./WatchVisualCard";
import { useCompareTray } from "@/components/layout/CompareTrayContext";
import { useStoreTags } from "@/components/layout/StoreTagsContext";
import { useToast } from "@/components/ui/Toast";
import { buildStoreLinks } from "@/lib/domain/affiliates";
import { formatINR } from "@/lib/domain/format";
import type { WatchWithRelations } from "@/types/database";

export function WatchCard({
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
  const { amazonTag, flipkartId } = useStoreTags();
  const { pushToast } = useToast();
  const [favorited, setFavorited] = React.useState(initialFavorited);
  const [favPending, setFavPending] = React.useState(false);

  React.useEffect(() => {
    setFavorited(initialFavorited);
  }, [initialFavorited]);

  const inCompare = hasItem(watch.slug);
  const primaryImage =
    watch.images.find((img) => img.is_primary) ?? watch.images[0] ?? null;
  const storeLinks = buildStoreLinks(watch, { amazonTag, flipkartId });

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

  return (
    <article className="card-cv-auto group flex flex-col justify-between rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-transform transition-opacity duration-150 ease-out hover:[transform:translate3d(0,-2px,0)] hover:will-change-transform hover:border-[var(--accent-color)]">
      <div>
        <div className="relative overflow-hidden rounded-t-[5px] border-b border-[var(--border-hairline)] bg-[var(--watch-stage-bg,#F7F5F0)]">
          <Link href={`/watches/${watch.slug}`} prefetch={true} className="block">
            <WatchVisualCard
              imageUrl={primaryImage?.public_url ?? null}
              slug={watch.slug}
              brand={watch.brand.name}
              model={watch.name}
              category={watch.category}
              movementType={watch.movement_type}
              caseDiameterMm={watch.case_diameter_mm}
              waterResistance={watch.water_resistance_display}
              dialColor={watch.dial_color}
              strapMaterial={watch.strap_material}
              caseMaterial={watch.case_material}
              bezel={watch.bezel}
              aspectClass="aspect-[4/3]"
              priority={priority}
            />
          </Link>

          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1 pointer-events-none">
            {watch.is_sample && <Badge variant="sample">Sample Data</Badge>}
          </div>

          <button
            type="button"
            disabled={favPending}
            onClick={handleToggleFavorite}
            aria-label={
              favorited
                ? `Remove ${watch.brand.name} ${watch.name} from favorites`
                : `Save ${watch.brand.name} ${watch.name} to favorites`
            }
            className={`absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-[4px] border bg-[var(--bg-surface)] transition-opacity duration-150 ease-out hover:opacity-90 ${
              favorited
                ? "border-[var(--status-danger)] text-[var(--status-danger)]"
                : "border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent-color)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favorited ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="space-y-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/brands/${watch.brand.slug}`}
              prefetch={true}
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)] hover:underline underline-offset-4"
            >
              {watch.brand.name}
            </Link>
            <span className="text-[11px] capitalize text-[var(--text-secondary)]">
              {watch.movement_type
                ? watch.movement_type.replace("_", " ")
                : "Not available"}
            </span>
          </div>

          <h3 className="font-editorial text-lg leading-snug text-[var(--text-primary)]">
            <Link
              href={`/watches/${watch.slug}`}
              prefetch={true}
              className="hover:underline underline-offset-4 decoration-[var(--accent-color)]"
            >
              {watch.name}
            </Link>
          </h3>

          <p className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
            {watch.case_diameter_mm ? `${watch.case_diameter_mm} mm` : "Size N/A"}
            {" · "}
            {watch.water_resistance_display ?? "WR N/A"}
            {watch.movement_type ? ` · ${watch.movement_type.replace("_", " ")}` : ""}
          </p>

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="font-mono text-sm font-semibold text-[var(--text-primary)] tabular-nums">
              {watch.price_inr !== null
                ? formatINR(watch.price_inr)
                : "Price N/A"}
            </p>
            <span className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] capitalize">
              {watch.category.replace("_", " ")}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-2 border-t border-[var(--border-hairline)] px-4 py-2.5">
        <div
          className={`grid gap-1.5 ${
            storeLinks.official ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          <a
            href={storeLinks.amazon.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-[4px] border border-[var(--accent-color)]/45 bg-[var(--accent-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-text)] transition-opacity duration-150 ease-out hover:opacity-85"
          >
            Amazon <ExternalLink className="h-2.5 w-2.5" />
          </a>
          <a
            href={storeLinks.flipkart.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition-opacity duration-150 ease-out hover:border-[var(--accent-color)]"
          >
            Flipkart <ExternalLink className="h-2.5 w-2.5" />
          </a>
          {storeLinks.official && (
            <a
              href={storeLinks.official.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-opacity duration-150 ease-out hover:border-[var(--accent-color)] hover:text-[var(--text-primary)]"
            >
              Official <ExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/watches/${watch.slug}`}
            prefetch={true}
            className="text-xs font-medium text-[var(--accent-text)] hover:underline underline-offset-4"
          >
            Specs →
          </Link>
          <button
            type="button"
            onClick={handleToggleCompare}
            className={`inline-flex items-center gap-1 rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-opacity duration-150 ease-out hover:opacity-90 ${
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
      </div>
    </article>
  );
}
