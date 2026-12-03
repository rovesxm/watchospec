"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  DataTable,
  Input,
  Modal,
  Select,
} from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import {
  computeDiscountPercent,
  formatRetailerLabel,
  resolveOutboundAffiliateUrl,
} from "@/lib/domain/affiliates";
import { formatAvailability } from "@/lib/domain/catalogue";
import { formatINR, formatIndianDate } from "@/lib/domain/format";
import { AVAILABILITY_VALUES } from "@/lib/validation/catalogue";
import { RETAILER_VALUES } from "@/lib/validation/affiliates";
import type { AffiliateRetailer, WatchAvailability } from "@/types/database";

interface WatchOption {
  id: string;
  name: string;
  brandName: string;
}

interface OwnerAffiliateRow {
  id: string;
  watch_id: string;
  retailer: AffiliateRetailer;
  product_title: string | null;
  direct_product_url: string | null;
  affiliate_url: string;
  affiliate_tag_applied: string | null;
  price_inr: number | null;
  original_price_inr: number | null;
  price_as_of: string | null;
  availability: WatchAvailability;
  is_deal: boolean;
  is_featured: boolean;
  click_count: number;
  is_sample: boolean;
  watch: { id: string; name: string; brand: { name: string } | null } | null;
}

export function OwnerAffiliatesClient({
  products,
  watches,
  defaultAmazonTag,
  defaultFlipkartTag,
}: {
  products: OwnerAffiliateRow[];
  watches: WatchOption[];
  defaultAmazonTag: string;
  defaultFlipkartTag: string;
}) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<OwnerAffiliateRow | null>(null);

  const [watchId, setWatchId] = React.useState(watches[0]?.id ?? "");
  const [retailer, setRetailer] = React.useState<AffiliateRetailer>("amazon_in");
  const [productTitle, setProductTitle] = React.useState("");
  const [directProductUrl, setDirectProductUrl] = React.useState("");
  const [affiliateUrl, setAffiliateUrl] = React.useState("");
  const [affiliateTag, setAffiliateTag] = React.useState(defaultAmazonTag);
  const [priceInr, setPriceInr] = React.useState("");
  const [originalPriceInr, setOriginalPriceInr] = React.useState("");
  const [priceAsOf, setPriceAsOf] = React.useState(
    new Date().toISOString().slice(0, 10)
  );
  const [availability, setAvailability] =
    React.useState<WatchAvailability>("in_stock");
  const [isDeal, setIsDeal] = React.useState(true);
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const openCreate = () => {
    setEditing(null);
    setWatchId(watches[0]?.id ?? "");
    setRetailer("amazon_in");
    setProductTitle("");
    setDirectProductUrl("");
    setAffiliateUrl("");
    setAffiliateTag(defaultAmazonTag);
    setPriceInr("");
    setOriginalPriceInr("");
    setPriceAsOf(new Date().toISOString().slice(0, 10));
    setAvailability("in_stock");
    setIsDeal(true);
    setIsFeatured(false);
    setModalOpen(true);
  };

  const openEdit = (item: OwnerAffiliateRow) => {
    setEditing(item);
    setWatchId(item.watch_id);
    setRetailer(item.retailer);
    setProductTitle(item.product_title ?? "");
    setDirectProductUrl(item.direct_product_url ?? "");
    setAffiliateUrl(item.affiliate_url);
    setAffiliateTag(
      item.affiliate_tag_applied ??
        (item.retailer === "amazon_in"
          ? defaultAmazonTag
          : item.retailer === "flipkart"
          ? defaultFlipkartTag
          : "")
    );
    setPriceInr(item.price_inr !== null ? String(item.price_inr) : "");
    setOriginalPriceInr(
      item.original_price_inr !== null ? String(item.original_price_inr) : ""
    );
    setPriceAsOf(item.price_as_of ?? "");
    setAvailability(item.availability);
    setIsDeal(item.is_deal);
    setIsFeatured(item.is_featured);
    setModalOpen(true);
  };

  let previewResolved: { url: string; isDirect: boolean } | null = null;
  try {
    if (directProductUrl.trim() || affiliateUrl.trim()) {
      previewResolved = resolveOutboundAffiliateUrl({
        direct_product_url: directProductUrl,
        affiliate_url: affiliateUrl || directProductUrl,
        retailer,
        affiliate_tag_applied: affiliateTag,
      });
    }
  } catch {
    previewResolved = null;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = editing
        ? `/api/owner/affiliates/${editing.id}`
        : "/api/owner/affiliates";
      const res = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          watch_id: watchId,
          retailer,
          product_title: productTitle,
          direct_product_url: directProductUrl || null,
          affiliate_url: affiliateUrl,
          affiliate_tag_applied: affiliateTag,
          price_inr: priceInr || null,
          original_price_inr: originalPriceInr || null,
          price_as_of: priceAsOf || null,
          availability,
          is_deal: isDeal,
          is_featured: isFeatured,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Could not save affiliate link.", "danger");
        return;
      }
      pushToast(
        editing ? "Affiliate link updated." : "Affiliate product created.",
        "success"
      );
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/owner/affiliates/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      pushToast("Affiliate link deleted.", "info");
      router.refresh();
    }
  };

  const rows = products.map((p) => {
    const disc = computeDiscountPercent(p.price_inr, p.original_price_inr);
    return [
      <div key={p.id} className="space-y-0.5">
        <div className="flex items-center gap-2">
          <span className="font-medium">
            {p.watch?.brand?.name} {p.watch?.name}
          </span>
          {p.is_sample && <Badge variant="sample">Sample</Badge>}
        </div>
        <p className="text-[11px] text-[var(--text-secondary)]">
          {p.product_title || "Default title"}
        </p>
      </div>,
      <Badge key={`${p.id}-ret`} variant="brass">
        {formatRetailerLabel(p.retailer)}
      </Badge>,
      <div key={`${p.id}-price`} className="text-xs">
        <p className="font-semibold tabular-nums">
          {p.price_inr !== null ? formatINR(p.price_inr) : "Not available"}
          {disc !== null && (
            <span className="ml-1.5 text-[var(--status-success)]">
              ({disc}% off)
            </span>
          )}
        </p>
        <p className="text-[10px] text-[var(--text-secondary)]">
          {p.price_as_of ? `as of ${formatIndianDate(p.price_as_of)}` : "No date"}
        </p>
      </div>,
      <div key={`${p.id}-flags`} className="flex flex-wrap gap-1">
        <Badge variant={p.direct_product_url ? "success" : "default"}>
          {p.direct_product_url ? "Direct URL" : "Search Fallback"}
        </Badge>
        {p.is_deal && <Badge variant="success">Deal</Badge>}
        {p.is_featured && <Badge variant="deep">Featured</Badge>}
        <Badge variant="default">{formatAvailability(p.availability)}</Badge>
      </div>,
      <span key={`${p.id}-clicks`} className="tabular-nums font-medium">
        {p.click_count}
      </span>,
      <div key={`${p.id}-actions`} className="flex items-center gap-1.5">
        <a
          href={p.direct_product_url || p.affiliate_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open retailer link"
          className="rounded-[4px] p-1.5 hover:bg-[var(--bg-subtle)]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <Button variant="ghost" size="sm" onClick={() => openEdit(p)}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}>
          <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
        </Button>
      </div>,
    ];
  });

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
            Affiliates &amp; Deals ({products.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Manage Amazon India (?tag=) and Flipkart (?affid=) affiliate links,
            INR prices, and deal flags without duplicates.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          disabled={watches.length === 0}
          onClick={openCreate}
        >
          <Plus className="h-4 w-4" /> Add Affiliate Link
        </Button>
      </div>

      {watches.length === 0 && (
        <Alert variant="info">
          Add watches in Watches &amp; CSV before linking affiliate URLs.
        </Alert>
      )}

      <DataTable
        headers={[
          "Watch",
          "Retailer",
          "INR Price",
          "Flags & Stock",
          "Clicks",
          "Actions",
        ]}
        rows={rows}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Replace / Edit Affiliate Link" : "Add Affiliate Link"}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="Watch"
              value={watchId}
              disabled={Boolean(editing)}
              onChange={(e) => setWatchId(e.target.value)}
              options={watches.map((w) => ({
                value: w.id,
                label: `${w.brandName} ${w.name}`,
              }))}
            />
            <Select
              label="Retailer"
              value={retailer}
              disabled={Boolean(editing)}
              onChange={(e) => {
                const next = e.target.value as AffiliateRetailer;
                setRetailer(next);
                if (next === "amazon_in") setAffiliateTag(defaultAmazonTag);
                else if (next === "flipkart")
                  setAffiliateTag(defaultFlipkartTag);
                else setAffiliateTag("");
              }}
              options={RETAILER_VALUES.map((r) => ({
                value: r,
                label: formatRetailerLabel(r),
              }))}
            />
          </div>

          <Input
            label="Direct Single-Product URL (preferred, e.g. Amazon /dp/... or Flipkart /p/...)"
            value={directProductUrl}
            onChange={(e) => setDirectProductUrl(e.target.value)}
            placeholder="https://www.amazon.in/dp/B0..."
          />

          <Input
            label="Fallback Retailer Search URL (used only when no direct URL is set)"
            value={affiliateUrl}
            onChange={(e) => setAffiliateUrl(e.target.value)}
            placeholder="https://www.amazon.in/s?k=..."
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label={
                retailer === "amazon_in"
                  ? "Amazon Associate Tag (?tag=)"
                  : retailer === "flipkart"
                  ? "Flipkart Affiliate ID (?affid=)"
                  : "Tracking Tag (optional)"
              }
              value={affiliateTag}
              onChange={(e) => setAffiliateTag(e.target.value)}
            />
            <Input
              label="Custom Listing Title (optional)"
              value={productTitle}
              onChange={(e) => setProductTitle(e.target.value)}
            />
          </div>

          {previewResolved && (
            <p className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-[11px] break-all text-[var(--text-secondary)]">
              Active outbound URL (
              <strong>
                {previewResolved.isDirect
                  ? "Direct Product Listing"
                  : "Search Fallback"}
              </strong>
              ): <code>{previewResolved.url}</code>
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="Current Price (₹ INR)"
              type="number"
              min={0}
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
            />
            <Input
              label="Original Retail (₹ INR)"
              type="number"
              min={0}
              value={originalPriceInr}
              onChange={(e) => setOriginalPriceInr(e.target.value)}
            />
            <Input
              label="Price As Of"
              type="date"
              value={priceAsOf}
              onChange={(e) => setPriceAsOf(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end">
            <Select
              label="Availability"
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as WatchAvailability)
              }
              options={AVAILABILITY_VALUES.map((a) => ({
                value: a,
                label: formatAvailability(a),
              }))}
            />
            <label className="flex h-10 items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={isDeal}
                onChange={(e) => setIsDeal(e.target.checked)}
                className="h-4 w-4 accent-[var(--brand-deep)]"
              />
              Flag as Deal
            </label>
            <label className="flex h-10 items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[var(--brand-deep)]"
              />
              Featured on /deals
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Affiliate Link
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
