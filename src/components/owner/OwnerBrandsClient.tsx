"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  Modal,
} from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import type { Brand } from "@/types/database";

export function OwnerBrandsClient({ brands }: { brands: Brand[] }) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Brand | null>(null);
  const [name, setName] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [foundingYear, setFoundingYear] = React.useState("");
  const [officialUrl, setOfficialUrl] = React.useState("");
  const [story, setStory] = React.useState("");
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCountry("");
    setFoundingYear("");
    setOfficialUrl("");
    setStory("");
    setIsFeatured(false);
    setModalOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setName(brand.name);
    setCountry(brand.country ?? "");
    setFoundingYear(brand.founding_year ? String(brand.founding_year) : "");
    setOfficialUrl(brand.official_url ?? "");
    setStory(brand.story ?? "");
    setIsFeatured(brand.is_featured);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = editing
        ? `/api/owner/brands/${editing.id}`
        : "/api/owner/brands";
      const res = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          country,
          founding_year: foundingYear || null,
          official_url: officialUrl,
          story,
          is_featured: isFeatured,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to save brand.", "danger");
        return;
      }
      pushToast(editing ? "Brand updated." : "Brand created.", "success");
      setModalOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (brand: Brand) => {
    const res = await fetch(`/api/owner/brands/${brand.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast(data.error ?? "Could not delete brand (watches may reference it).", "danger");
      return;
    }
    pushToast(`Deleted ${brand.name}.`, "info");
    router.refresh();
  };

  const rows = brands.map((b) => [
    <div key={b.id} className="flex items-center gap-2">
      <span className="font-medium">{b.name}</span>
      {b.is_sample && <Badge variant="sample">Sample</Badge>}
    </div>,
    b.country ?? "Not available",
    b.founding_year ?? "Not available",
    b.is_featured ? (
      <Badge variant="success">Featured</Badge>
    ) : (
      <Badge variant="default">Standard</Badge>
    ),
    <div key={`${b.id}-actions`} className="flex items-center gap-1.5">
      <Button variant="ghost" size="sm" onClick={() => openEdit(b)}>
        <Pencil className="h-3.5 w-3.5" /> Edit
      </Button>
      <Button variant="ghost" size="sm" onClick={() => handleDelete(b)}>
        <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
      </Button>
    </div>,
  ]);

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
            Brands ({brands.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Manage watch manufacturers, countries, founding years, and stories.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Brand
        </Button>
      </div>

      {brands.length === 0 ? (
        <Card variant="surface" className="p-8 text-center text-sm text-[var(--text-secondary)]">
          No brands in the database yet. Click &ldquo;Add Brand&rdquo; to create one.
        </Card>
      ) : (
        <DataTable
          headers={["Brand", "Country", "Founded", "Featured", "Actions"]}
          rows={rows}
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add New Brand"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Brand Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Japan / India / Switzerland"
            />
            <Input
              label="Founding Year"
              type="number"
              value={foundingYear}
              onChange={(e) => setFoundingYear(e.target.value)}
              placeholder="1946"
            />
          </div>
          <Input
            label="Official URL"
            value={officialUrl}
            onChange={(e) => setOfficialUrl(e.target.value)}
            placeholder="https://..."
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-primary)]">
              Brand Story (Verified / Editorial)
            </label>
            <textarea
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-color)] focus:outline-none"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-deep)]"
            />
            Show in Featured Brands on Homepage
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Brand
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
