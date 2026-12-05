"use client";

import * as React from "react";
import { Check, Sparkles, Trash2 } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import {
  formatListingLocation,
  formatProvenanceSummary,
  type MarketplaceListing,
} from "@/data/marketplaceListings";
import { formatINR } from "@/lib/domain/format";

export function OwnerMarketplaceClient({
  initialListings,
}: {
  initialListings: MarketplaceListing[];
}) {
  const { pushToast } = useToast();
  const [listings, setListings] = React.useState(initialListings);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const updateItem = async (
    id: string,
    patch: {
      moderation_status?: "approved" | "rejected";
      availability_status?: "available" | "sold" | "rented";
      is_boosted?: boolean;
    }
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/owner/marketplace/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Update failed.", "danger");
        return;
      }
      setListings((prev) =>
        prev.map((item) => (item.id === id ? (data.listing as MarketplaceListing) : item))
      );
      pushToast("Moderation change saved.", "success");
    } finally {
      setBusyId(null);
    }
  };

  const removeItem = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/owner/marketplace/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        pushToast("Could not remove listing.", "danger");
        return;
      }
      setListings((prev) => prev.filter((item) => item.id !== id));
      pushToast("Listing removed.", "info");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {listings.map((item) => (
        <Card
          key={item.id}
          variant="surface"
          className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant={
                  item.moderation_status === "approved"
                    ? "success"
                    : item.moderation_status === "rejected"
                    ? "danger"
                    : "warning"
                }
                className="capitalize"
              >
                {item.moderation_status}
              </Badge>
              {item.is_boosted && <Badge variant="promoted">Promoted</Badge>}
              <Badge variant="default" className="capitalize">
                {item.availability_status}
              </Badge>
              <Badge variant="info">{formatListingLocation(item)}</Badge>
              {item.pan_india_shipping && (
                <Badge variant="success">Insured Pan-India</Badge>
              )}
              <Badge variant="brass">{formatProvenanceSummary(item)}</Badge>
            </div>
            <p className="font-editorial text-lg text-[var(--text-primary)]">
              {item.brand} {item.model_name}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Seller: {item.seller_name} · Condition: {item.condition_grade}
              {item.sale_price_inr ? ` · Sale ${formatINR(item.sale_price_inr)}` : ""}
              {item.rent_daily_inr ? ` · Rent ${formatINR(item.rent_daily_inr)}/day` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {item.moderation_status !== "approved" && (
              <Button
                size="sm"
                variant="primary"
                loading={busyId === item.id}
                onClick={() => updateItem(item.id, { moderation_status: "approved" })}
              >
                <Check className="h-3.5 w-3.5" /> Approve
              </Button>
            )}
            <Button
              size="sm"
              variant="secondary"
              loading={busyId === item.id}
              onClick={() => updateItem(item.id, { is_boosted: !item.is_boosted })}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {item.is_boosted ? "Unfeature" : "Boost"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                updateItem(item.id, {
                  availability_status:
                    item.availability_status === "sold" ? "available" : "sold",
                })
              }
            >
              {item.availability_status === "sold" ? "Re-list Available" : "Mark Sold"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => updateItem(item.id, { availability_status: "rented" })}
            >
              Mark Rented
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => removeItem(item.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
