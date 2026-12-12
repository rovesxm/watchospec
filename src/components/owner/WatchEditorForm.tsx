"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Trash2, Upload } from "lucide-react";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Input,
  Select,
} from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { buildAmazonIndiaUrl } from "@/lib/store-links";
import {
  AVAILABILITY_VALUES,
  CATEGORY_VALUES,
  MOVEMENT_VALUES,
  STATUS_VALUES,
} from "@/lib/validation/catalogue";
import type { Brand, WatchWithRelations } from "@/types/database";

export function WatchEditorForm({
  brands,
  existing,
}: {
  brands: Brand[];
  existing?: WatchWithRelations | null;
}) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [brandId, setBrandId] = React.useState(
    existing?.brand_id ?? brands[0]?.id ?? ""
  );
  const [name, setName] = React.useState(existing?.name ?? "");
  const [modelNumber, setModelNumber] = React.useState(
    existing?.model_number ?? ""
  );
  const [referenceNumber, setReferenceNumber] = React.useState(
    existing?.reference_number ?? ""
  );
  const [collection, setCollection] = React.useState(
    existing?.collection ?? ""
  );
  const [category, setCategory] = React.useState(
    existing?.category ?? "everyday"
  );
  const [availability, setAvailability] = React.useState(
    existing?.availability ?? "unknown"
  );
  const [status, setStatus] = React.useState(existing?.status ?? "draft");
  const [priceInr, setPriceInr] = React.useState(
    existing?.price_inr !== null && existing?.price_inr !== undefined
      ? String(existing.price_inr)
      : ""
  );
  const [priceAsOf, setPriceAsOf] = React.useState(existing?.price_as_of ?? "");
  const [movementType, setMovementType] = React.useState(
    existing?.movement_type ?? ""
  );
  const [calibre, setCalibre] = React.useState(existing?.calibre ?? "");
  const [powerReserveHours, setPowerReserveHours] = React.useState(
    existing?.power_reserve_hours !== null &&
      existing?.power_reserve_hours !== undefined
      ? String(existing.power_reserve_hours)
      : ""
  );
  const [caseDiameter, setCaseDiameter] = React.useState(
    existing?.case_diameter_mm !== null &&
      existing?.case_diameter_mm !== undefined
      ? String(existing.case_diameter_mm)
      : ""
  );
  const [caseThickness, setCaseThickness] = React.useState(
    existing?.case_thickness_mm !== null &&
      existing?.case_thickness_mm !== undefined
      ? String(existing.case_thickness_mm)
      : ""
  );
  const [lugToLug, setLugToLug] = React.useState(
    existing?.lug_to_lug_mm !== null && existing?.lug_to_lug_mm !== undefined
      ? String(existing.lug_to_lug_mm)
      : ""
  );
  const [lugWidth, setLugWidth] = React.useState(
    existing?.lug_width_mm !== null && existing?.lug_width_mm !== undefined
      ? String(existing.lug_width_mm)
      : ""
  );
  const [caseMaterial, setCaseMaterial] = React.useState(
    existing?.case_material ?? ""
  );
  const [crystalMaterial, setCrystalMaterial] = React.useState(
    existing?.crystal_material ?? ""
  );
  const [dialColor, setDialColor] = React.useState(existing?.dial_color ?? "");
  const [strapMaterial, setStrapMaterial] = React.useState(
    existing?.strap_material ?? ""
  );
  const [waterRes, setWaterRes] = React.useState(
    existing?.water_resistance_display ?? ""
  );
  const [warrantyMonths, setWarrantyMonths] = React.useState(
    existing?.warranty_months !== null &&
      existing?.warranty_months !== undefined
      ? String(existing.warranty_months)
      : ""
  );
  const [officialUrl, setOfficialUrl] = React.useState(
    existing?.official_url ?? ""
  );
  const [amazonAsin, setAmazonAsin] = React.useState(
    existing?.amazon_asin ?? ""
  );
  const [amazonUrl, setAmazonUrl] = React.useState(
    existing?.amazon_url ?? ""
  );
  const [flipkartUrl, setFlipkartUrl] = React.useState(
    existing?.flipkart_url ?? ""
  );
  const [sourceName, setSourceName] = React.useState("");
  const [sourceUrl, setSourceUrl] = React.useState("");
  const [verifiedDate, setVerifiedDate] = React.useState(
    existing?.last_verified_at ?? ""
  );
  const [saving, setSaving] = React.useState(false);

  // Image upload fields
  const watchFileInputRef = React.useRef<HTMLInputElement>(null);
  const [imgFile, setImgFile] = React.useState<File | null>(null);
  const [imgPreviewUrl, setImgPreviewUrl] = React.useState<string | null>(null);
  const [imgAlt, setImgAlt] = React.useState("");
  const [imgSource, setImgSource] = React.useState("Owner Studio Upload");
  const [imgLicense, setImgLicense] = React.useState("Authorized brand / studio photo");
  const [uploadingImg, setUploadingImg] = React.useState(false);
  const [photoUrlInput, setPhotoUrlInput] = React.useState("");
  const [savingPhotoUrl, setSavingPhotoUrl] = React.useState(false);

  React.useEffect(() => {
    return () => {
      if (imgPreviewUrl) URL.revokeObjectURL(imgPreviewUrl);
    };
  }, [imgPreviewUrl]);

  const blankToNull = (value: string) => {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = existing
        ? `/api/owner/watches/${existing.id}`
        : "/api/owner/watches";
      const res = await fetch(endpoint, {
        method: existing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand_id: brandId,
          name: name.trim(),
          model_number: blankToNull(modelNumber),
          reference_number: blankToNull(referenceNumber),
          collection: blankToNull(collection),
          category,
          availability,
          status,
          price_inr: blankToNull(priceInr),
          price_as_of: blankToNull(priceAsOf),
          movement_type: blankToNull(movementType),
          calibre: blankToNull(calibre),
          power_reserve_hours: blankToNull(powerReserveHours),
          case_diameter_mm: blankToNull(caseDiameter),
          case_thickness_mm: blankToNull(caseThickness),
          lug_to_lug_mm: blankToNull(lugToLug),
          lug_width_mm: blankToNull(lugWidth),
          case_material: blankToNull(caseMaterial),
          crystal_material: blankToNull(crystalMaterial),
          dial_color: blankToNull(dialColor),
          strap_material: blankToNull(strapMaterial),
          water_resistance_input: blankToNull(waterRes),
          warranty_months: blankToNull(warrantyMonths),
          official_url: blankToNull(officialUrl),
          amazon_asin: blankToNull(amazonAsin),
          amazon_url: blankToNull(amazonUrl),
          flipkart_url: blankToNull(flipkartUrl),
          last_verified_at: blankToNull(verifiedDate),
          source_name: blankToNull(sourceName),
          source_url: blankToNull(sourceUrl),
          verified_date: blankToNull(verifiedDate),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Could not save watch.", "danger");
        return;
      }
      pushToast(existing ? "Watch updated." : "Watch created.", "success");
      router.push(`/owner/watches/${data.watch.id}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!existing || !imgFile) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.set("file", imgFile);
      fd.set("watch_id", existing.id);
      fd.set("alt_text", imgAlt || `${existing.brand.name} ${existing.name}`);
      fd.set("image_source", imgSource);
      fd.set("license_note", imgLicense);
      fd.set("is_primary", existing.images.length === 0 ? "true" : "false");

      const res = await fetch("/api/owner/watches/images", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Upload failed.", "danger");
        return;
      }
      pushToast("Watch image uploaded.", "success");
      setImgFile(null);
      setImgPreviewUrl(null);
      setImgAlt("");
      setImgSource("Owner Studio Upload");
      setImgLicense("Authorized brand / studio photo");
      router.refresh();
    } finally {
      setUploadingImg(false);
    }
  };

  const handleDeleteImage = async (id: string) => {
    const res = await fetch("/api/owner/watches/images", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      pushToast("Image removed.", "info");
      router.refresh();
    }
  };

  const handleSavePhotoUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!existing || !photoUrlInput.trim()) return;
    setSavingPhotoUrl(true);
    try {
      const res = await fetch("/api/owner/watches/images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          watch_id: existing.id,
          public_url: photoUrlInput.trim(),
          alt_text: imgAlt || `${existing.brand.name} ${existing.name}`,
          image_source: imgSource || "Owner Verified Studio URL",
          license_note: imgLicense || "Verified front-facing studio product photo",
          is_primary: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to save image URL.", "danger");
        return;
      }
      pushToast("Verified watch photo URL saved.", "success");
      setPhotoUrlInput("");
      router.refresh();
    } finally {
      setSavingPhotoUrl(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
            {existing ? `Edit ${existing.name}` : "Add New Watch"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Leave unverified fields blank—WatchoSpec displays &ldquo;Not
            available&rdquo; automatically.
          </p>
        </div>
        <ButtonLink href="/owner/watches" variant="secondary" size="sm">
          Back to Watches
        </ButtonLink>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card variant="surface" className="p-6 space-y-4">
          <h2 className="font-editorial text-lg">Identity &amp; Status</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Brand"
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              options={brands.map((b) => ({ value: b.id, label: b.name }))}
            />
            <Input
              label="Watch Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Model Number"
              value={modelNumber}
              onChange={(e) => setModelNumber(e.target.value)}
            />
            <Input
              label="Reference Number"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
            />
            <Input
              label="Collection"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              options={CATEGORY_VALUES.map((c) => ({
                value: c,
                label: c.replace("_", " "),
              }))}
            />
            <Select
              label="Availability"
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value as typeof availability)
              }
              options={AVAILABILITY_VALUES.map((a) => ({
                value: a,
                label: a.replace("_", " "),
              }))}
            />
            <Select
              label="Publish Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              options={STATUS_VALUES.map((s) => ({ value: s, label: s }))}
            />
          </div>
        </Card>

        <Card variant="surface" className="p-6 space-y-4">
          <h2 className="font-editorial text-lg">INR Pricing &amp; Movement</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Price (INR)"
              type="number"
              min={0}
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
            />
            <Input
              label="Price As Of (YYYY-MM-DD)"
              type="date"
              value={priceAsOf}
              onChange={(e) => setPriceAsOf(e.target.value)}
            />
            <Select
              label="Movement Type"
              value={movementType}
              onChange={(e) => setMovementType(e.target.value)}
              options={[
                { value: "", label: "Not available" },
                ...MOVEMENT_VALUES.map((m) => ({
                  value: m,
                  label: m.replace("_", " "),
                })),
              ]}
            />
            <Input
              label="Calibre"
              value={calibre}
              onChange={(e) => setCalibre(e.target.value)}
            />
            <Input
              label="Power Reserve / Battery (Hours)"
              type="number"
              step="0.5"
              value={powerReserveHours}
              onChange={(e) => setPowerReserveHours(e.target.value)}
            />
            <Input
              label="Warranty (Months)"
              type="number"
              min={0}
              value={warrantyMonths}
              onChange={(e) => setWarrantyMonths(e.target.value)}
            />
          </div>
        </Card>

        <Card variant="surface" className="p-6 space-y-4">
          <h2 className="font-editorial text-lg">Dimensions &amp; Materials</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Case Diameter (mm)"
              type="number"
              step="0.1"
              value={caseDiameter}
              onChange={(e) => setCaseDiameter(e.target.value)}
            />
            <Input
              label="Thickness (mm)"
              type="number"
              step="0.1"
              value={caseThickness}
              onChange={(e) => setCaseThickness(e.target.value)}
            />
            <Input
              label="Lug-to-Lug (mm)"
              type="number"
              step="0.1"
              value={lugToLug}
              onChange={(e) => setLugToLug(e.target.value)}
            />
            <Input
              label="Lug Width (mm)"
              type="number"
              step="0.5"
              value={lugWidth}
              onChange={(e) => setLugWidth(e.target.value)}
            />
            <Input
              label="Case Material"
              value={caseMaterial}
              onChange={(e) => setCaseMaterial(e.target.value)}
              placeholder="316L Stainless Steel / Titanium"
            />
            <Input
              label="Crystal Material"
              value={crystalMaterial}
              onChange={(e) => setCrystalMaterial(e.target.value)}
              placeholder="Sapphire / Hardlex / Mineral / Acrylic"
            />
            <Input
              label="Dial Color"
              value={dialColor}
              onChange={(e) => setDialColor(e.target.value)}
            />
            <Input
              label="Strap / Bracelet"
              value={strapMaterial}
              onChange={(e) => setStrapMaterial(e.target.value)}
            />
            <Input
              label="Water Resistance (e.g. 10 ATM or 100 m)"
              value={waterRes}
              onChange={(e) => setWaterRes(e.target.value)}
            />
          </div>
        </Card>

        <Card variant="surface" className="p-6 space-y-4">
          <h2 className="font-editorial text-lg">Source Citation &amp; Verification</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Official Brand Page URL"
              value={officialUrl}
              onChange={(e) => setOfficialUrl(e.target.value)}
            />
            <Input
              label="Last Verified Date"
              type="date"
              value={verifiedDate}
              onChange={(e) => setVerifiedDate(e.target.value)}
            />
            <Input
              label="Amazon India ASIN (optional)"
              value={amazonAsin}
              onChange={(e) => setAmazonAsin(e.target.value)}
              placeholder="B0BG5Q74GZ"
            />
            <Input
              label="Amazon India URL (optional)"
              value={amazonUrl}
              onChange={(e) => setAmazonUrl(e.target.value)}
              placeholder="https://www.amazon.in/dp/..."
            />
            <div className="sm:col-span-2 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-3 py-2 text-[11px] text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">
                Resolved Amazon.in Link:{" "}
              </span>
              <span className="font-mono break-all">
                {
                  buildAmazonIndiaUrl({
                    amazonUrl: amazonUrl.trim() || null,
                    amazonAsin: amazonAsin.trim() || null,
                    query: `${name || "Watch"} ${referenceNumber || ""}`.trim(),
                  }).href
                }
              </span>
            </div>
            <Input
              label="Flipkart URL (optional)"
              value={flipkartUrl}
              onChange={(e) => setFlipkartUrl(e.target.value)}
              placeholder="https://www.flipkart.com/..."
            />
            <Input
              label="Attach Source Name (optional)"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="Seiko India Spec Sheet"
            />
            <Input
              label="Attach Source URL (optional)"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
        </Card>

        <Button type="submit" variant="primary" loading={saving}>
          {existing ? "Save Changes" : "Create Watch"}
        </Button>
      </form>

      {existing && (
        <Card variant="surface" className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg">
              Licensed Watch Photography ({existing.images.length})
            </h2>
            <Badge variant="default">Max 5 MB · JPEG/PNG/WebP/AVIF</Badge>
          </div>

          {existing.images.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {existing.images.map((img) => (
                <div
                  key={img.id}
                  className="rounded-[5px] border border-[var(--border-hairline)] p-2 space-y-2"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-black/10 bg-[#F7F6F2]">
                    <Image
                      src={img.public_url}
                      alt={img.alt_text}
                      fill
                      sizes="180px"
                      className="object-contain p-2 mix-blend-multiply"
                    />
                  </div>
                  <p className="truncate text-[11px] text-[var(--text-secondary)]">
                    {img.image_source}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteImage(img.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleImageUpload}
            className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-4 sm:grid-cols-2"
          >
            <div className="sm:col-span-2 space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={watchFileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const selected = e.target.files?.[0] ?? null;
                    setImgFile(selected);
                    if (imgPreviewUrl) URL.revokeObjectURL(imgPreviewUrl);
                    setImgPreviewUrl(selected ? URL.createObjectURL(selected) : null);
                  }}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => watchFileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload Photo from Device
                </Button>
                <span className="text-xs text-[var(--text-secondary)]">
                  {imgFile ? imgFile.name : "Select JPG, PNG, or WebP from File Explorer"}
                </span>
              </div>
              {imgPreviewUrl && (
                <div className="h-28 w-28 overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[#F7F5F0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgPreviewUrl}
                    alt="Selected watch upload preview"
                    className="h-full w-full object-contain p-1.5"
                  />
                </div>
              )}
            </div>
            <Input
              label="Image Source"
              value={imgSource}
              onChange={(e) => setImgSource(e.target.value)}
              placeholder="Brand Press Kit / Owner Studio"
              required
            />
            <Input
              label="License / Permission Note"
              value={imgLicense}
              onChange={(e) => setImgLicense(e.target.value)}
              placeholder="Used with brand press permission"
              required
            />
            <Input
              label="Alt Text"
              value={imgAlt}
              onChange={(e) => setImgAlt(e.target.value)}
              placeholder={`${existing.brand.name} ${existing.name} dial view`}
            />
            <div className="flex items-end">
              <Button
                type="submit"
                variant="secondary"
                loading={uploadingImg}
                disabled={!imgFile}
              >
                <Upload className="h-4 w-4" /> Upload Image
              </Button>
            </div>
          </form>

          <form
            onSubmit={handleSavePhotoUrl}
            className="flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <Input
                label="Or Paste Verified Photo URL (https://... or /watches/...)"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                placeholder="https://example.com/watch-front-cutout.png"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              loading={savingPhotoUrl}
              disabled={!photoUrlInput.trim()}
            >
              Save &amp; Verify URL
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
