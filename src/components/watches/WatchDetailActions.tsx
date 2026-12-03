"use client";

import * as React from "react";
import { Check, Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { useCompareTray } from "@/components/layout/CompareTrayContext";
import { useToast } from "@/components/ui/Toast";

export function WatchDetailActions({
  watchId,
  slug,
  brandName,
  watchName,
  initialFavorited,
  isSignedIn,
}: {
  watchId: string;
  slug: string;
  brandName: string;
  watchName: string;
  initialFavorited: boolean;
  isSignedIn: boolean;
}) {
  const { addItem, removeItem, hasItem } = useCompareTray();
  const { pushToast } = useToast();
  const [favorited, setFavorited] = React.useState(initialFavorited);
  const [loadingFav, setLoadingFav] = React.useState(false);

  const inCompare = hasItem(slug);

  const toggleCompare = () => {
    if (inCompare) {
      removeItem(slug);
      pushToast(`Removed ${watchName} from compare tray.`, "info");
      return;
    }
    const res = addItem({ slug, brand: brandName, name: watchName });
    if (res.added) {
      pushToast(`Added ${brandName} ${watchName} to compare tray.`, "success");
    } else if (res.reason) {
      pushToast(res.reason, "warning");
    }
  };

  const toggleFavorite = async () => {
    if (!isSignedIn) {
      pushToast("Sign in to save watches to your favorites.", "info");
      return;
    }
    setLoadingFav(true);
    try {
      const res = await fetch("/api/favorites", {
        method: favorited ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ watch_id: watchId }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Unable to update favorite.", "danger");
        return;
      }
      setFavorited(!favorited);
      pushToast(
        !favorited ? "Saved to favorites." : "Removed from favorites.",
        "success"
      );
    } finally {
      setLoadingFav(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant={inCompare ? "ink" : "primary"}
        onClick={toggleCompare}
      >
        {inCompare ? (
          <>
            <Check className="h-4 w-4" /> Added to Compare Tray
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" /> Add to Compare
          </>
        )}
      </Button>

      <Button
        variant="secondary"
        onClick={toggleFavorite}
        loading={loadingFav}
      >
        <Heart className={`h-4 w-4 ${favorited ? "fill-current text-[var(--status-danger)]" : ""}`} />
        {favorited ? "Saved in Favorites" : "Save to Favorites"}
      </Button>
    </div>
  );
}
