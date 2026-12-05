"use client";

import * as React from "react";
import { Upload, X } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import type { ThemeStudioMediaItem } from "@/types/database";

export function MediaUploadControl({
  label,
  value,
  onChange,
  onUploadedItem,
  kind,
  placeholder,
  helperText,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onUploadedItem?: (item: ThemeStudioMediaItem) => void;
  kind: ThemeStudioMediaItem["kind"];
  placeholder?: string;
  helperText?: string;
}) {
  const { pushToast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [localPreview, setLocalPreview] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objUrl = URL.createObjectURL(file);
    setLocalPreview(objUrl);
    setUploading(true);

    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("kind", kind);

      const res = await fetch("/api/owner/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Upload failed.", "danger");
        setLocalPreview(null);
        return;
      }

      onChange(data.url as string);
      if (data.mediaItem && onUploadedItem) {
        onUploadedItem(data.mediaItem as ThemeStudioMediaItem);
      }
      if (data.warning) {
        pushToast(data.warning, "warning");
      } else {
        pushToast("Photo uploaded permanently to WatchoSpec media storage.", "success");
      }
      setLocalPreview(null);
    } catch {
      pushToast("Network error while uploading image.", "danger");
      setLocalPreview(null);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const previewSrc = localPreview || value.trim();

  return (
    <div className="space-y-2.5 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/35 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            {label}
          </p>
          {helperText && (
            <p className="text-[11px] text-[var(--text-secondary)]">
              {helperText}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Photo from Device
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange("")}
              title="Clear image"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "/uploads/... or https://..."}
      />

      {previewSrc && (
        <div className="relative h-24 w-full overflow-hidden rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewSrc}
            alt={`${label} preview`}
            className="h-full w-full object-contain p-1.5"
          />
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-medium text-white">
              Uploading…
            </div>
          )}
        </div>
      )}
    </div>
  );
}
