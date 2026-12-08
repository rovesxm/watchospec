"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, Trash2 } from "lucide-react";
import { Button, Input, Modal } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { WatchVisualCard } from "@/components/watches/WatchVisualCard";

export function OwnerPhotoManagerButton({
  watchId,
  watchSlug,
  watchName,
  brandName,
  referenceNumber,
  currentImage,
  compact = false,
}: {
  watchId: string;
  watchSlug: string;
  watchName: string;
  brandName: string;
  referenceNumber?: string | null;
  currentImage?: { id: string; public_url: string } | null;
  compact?: boolean;
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [urlInput, setUrlInput] = React.useState(currentImage?.public_url ?? "");
  const [sourceInput, setSourceInput] = React.useState("Owner Studio Verified");
  const [saving, setSaving] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setUrlInput(currentImage?.public_url ?? "");
    }
  }, [open, currentImage?.public_url]);

  const previewUrl = urlInput.trim() || currentImage?.public_url || null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/owner/watches/images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          watch_id: watchId,
          public_url: urlInput.trim(),
          alt_text: `${brandName} ${watchName}`,
          image_source: sourceInput.trim() || "Owner Studio Verified",
          license_note: "Verified front-facing wristwatch photo",
          is_primary: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to update watch photo.", "danger");
        return;
      }
      pushToast("Verified watch photo updated.", "success");
      setOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    try {
      const res = await fetch("/api/owner/watches/images", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          currentImage?.id ? { id: currentImage.id } : { watch_id: watchId }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to remove watch photo.", "danger");
        return;
      }
      pushToast("Photo removed. Studio placeholder active.", "info");
      setUrlInput("");
      setOpen(false);
      router.refresh();
    } finally {
      setRemoving(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          compact
            ? "inline-flex h-8 items-center gap-1 rounded-[4px] border border-black/10 px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)] dark:border-white/15"
            : "inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)] dark:border-white/15"
        }
      >
        <Camera className="h-3.5 w-3.5" strokeWidth={1.5} />
        {compact ? "Photo" : "Edit Photo"}
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Photo Manager — ${brandName} ${watchName}`}
        description="Paste a verified https:// product photo URL or remove the current photo to show the official typographic studio frame."
      >
        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div className="mx-auto w-56 overflow-hidden rounded-xl border border-black/10 bg-[#F7F6F2]">
            <WatchVisualCard
              imageUrl={previewUrl}
              slug={watchSlug}
              brand={brandName}
              model={watchName}
              referenceNumber={referenceNumber}
              aspectClass="aspect-[4/3]"
              paddingClass="p-3"
              sizes="224px"
            />
          </div>

          <Input
            label="Verified Photo URL (https://... or /watches/...)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/watch-front-cutout.png"
            required
          />

          <Input
            label="Source Attribution"
            value={sourceInput}
            onChange={(e) => setSourceInput(e.target.value)}
            placeholder="Owner Studio Verified"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
            {currentImage ? (
              <Button
                type="button"
                variant="danger"
                size="sm"
                loading={removing}
                onClick={handleRemove}
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove Photo
              </Button>
            ) : (
              <span className="text-[11px] text-[var(--text-secondary)]">
                Currently showing studio placeholder
              </span>
            )}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" loading={saving}>
                <Check className="h-3.5 w-3.5" /> Save &amp; Verify
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
