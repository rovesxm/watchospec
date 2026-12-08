"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  DataTable,
  Input,
  Modal,
  Select,
} from "@/components/ui";
import { useToast } from "@/components/ui/Toast";
import { OwnerPhotoManagerButton } from "@/components/watches/OwnerPhotoManagerButton";
import { formatINR } from "@/lib/domain/format";

interface OwnerWatchRow {
  id: string;
  name: string;
  slug: string;
  reference_number: string | null;
  price_inr: number | null;
  status: string;
  is_sample: boolean;
  brand: { name: string } | null;
  images?: Array<{ id: string; public_url: string; is_primary: boolean }>;
}

interface ImportReportResponse {
  dryRun: boolean;
  totalRows: number;
  validCount: number;
  insertedCount: number;
  duplicates: Array<{
    rowNumber: number;
    identifier: string;
    reason: string;
    kind: string;
  }>;
  errors: Array<{
    rowNumber: number;
    identifier: string;
    reason: string;
  }>;
}

export function OwnerWatchesClient({
  watches,
}: {
  watches: OwnerWatchRow[];
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [csvOpen, setCsvOpen] = React.useState(false);
  const [csvText, setCsvText] = React.useState("");
  const [importing, setImporting] = React.useState(false);
  const [report, setReport] = React.useState<ImportReportResponse | null>(null);
  const [removingSamples, setRemovingSamples] = React.useState(false);

  const sampleCount = watches.filter((w) => w.is_sample).length;

  const filtered = watches.filter((w) => {
    const matchesSearch =
      !search.trim() ||
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      (w.brand?.name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (w.reference_number ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || w.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
    setReport(null);
  };

  const runCsvImport = async (dryRun: boolean) => {
    setImporting(true);
    try {
      const res = await fetch("/api/owner/watches/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: csvText, dryRun }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "CSV import failed.", "danger");
        return;
      }
      setReport(data as ImportReportResponse);
      if (!dryRun && data.insertedCount > 0) {
        pushToast(`Imported ${data.insertedCount} watch(es).`, "success");
        router.refresh();
      }
    } finally {
      setImporting(false);
    }
  };

  const handleRemoveSamples = async () => {
    setRemovingSamples(true);
    try {
      const res = await fetch("/api/owner/sample-data", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        pushToast(data.error ?? "Failed to remove sample data.", "danger");
        return;
      }
      pushToast(
        `Removed ${data.removedWatches} sample watches and ${data.removedBrands} sample brands.`,
        "success"
      );
      router.refresh();
    } finally {
      setRemovingSamples(false);
    }
  };

  const handleDeleteWatch = async (id: string, name: string) => {
    const res = await fetch(`/api/owner/watches/${id}`, { method: "DELETE" });
    if (!res.ok) {
      pushToast("Failed to delete watch.", "danger");
      return;
    }
    pushToast(`Deleted ${name}.`, "info");
    router.refresh();
  };

  const rows = filtered.map((w) => [
    <div key={w.id} className="space-y-0.5">
      <div className="flex items-center gap-2">
        <span className="font-medium">{w.name}</span>
        {w.is_sample && <Badge variant="sample">Sample</Badge>}
      </div>
      <p className="text-[11px] text-[var(--text-secondary)]">
        {w.brand?.name ?? "Unknown"} · {w.reference_number ?? "No ref"}
      </p>
    </div>,
    w.price_inr !== null ? formatINR(w.price_inr) : "Not available",
    <Badge
      key={`${w.id}-status`}
      variant={
        w.status === "published"
          ? "success"
          : w.status === "archived"
          ? "default"
          : "warning"
      }
    >
      {w.status}
    </Badge>,
    <div key={`${w.id}-actions`} className="flex items-center gap-1.5">
      <OwnerPhotoManagerButton
        compact
        watchId={w.id}
        watchSlug={w.slug}
        watchName={w.name}
        brandName={w.brand?.name ?? "Watchmaker"}
        referenceNumber={w.reference_number}
        currentImage={
          w.images?.find((img) => img.is_primary) ?? w.images?.[0] ?? null
        }
      />
      <Link
        href={`/owner/watches/${w.id}`}
        className="inline-flex h-8 items-center gap-1 rounded-[4px] px-2.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
      >
        <Pencil className="h-3.5 w-3.5" /> Edit
      </Link>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDeleteWatch(w.id, w.name)}
      >
        <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
      </Button>
    </div>,
  ]);

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl text-[var(--text-primary)]">
            Watches &amp; CSV ({watches.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Add, edit, archive watches, manage source citations, or bulk import
            via CSV with duplicate detection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sampleCount > 0 && (
            <Button
              variant="danger"
              size="sm"
              loading={removingSamples}
              onClick={handleRemoveSamples}
            >
              Remove Sample Data ({sampleCount})
            </Button>
          )}
          <a
            href="/api/owner/watches/export"
            download="watchospec-watches.csv"
            className="inline-flex h-8 items-center gap-1.5 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium hover:border-[var(--accent-color)]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setReport(null);
              setCsvOpen(true);
            }}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> Bulk CSV Import
          </Button>
          <ButtonLink href="/owner/watches/new" variant="primary" size="sm">
            <Plus className="h-3.5 w-3.5" /> Add Watch
          </ButtonLink>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            label="Filter watches"
            placeholder="Search by watch name, brand, or reference…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          label="Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </div>

      <DataTable
        headers={["Watch", "Price (INR)", "Status", "Actions"]}
        rows={rows}
      />

      <Modal
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        title="Bulk CSV Watch Upload"
        description="Validate rows and flag duplicates against the database and within your file before importing."
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium">
              Upload CSV file or paste CSV rows
            </label>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="block w-full text-xs text-[var(--text-secondary)]"
            />
          </div>

          <textarea
            rows={7}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="brand,name,reference_number,category,movement_type,price_inr,water_resistance,status"
            className="w-full rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-3 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-color)] focus:outline-none"
          />

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              loading={importing}
              disabled={!csvText.trim()}
              onClick={() => runCsvImport(true)}
            >
              Validate &amp; Check Duplicates (Dry Run)
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={importing}
              disabled={!csvText.trim()}
              onClick={() => runCsvImport(false)}
            >
              Import Valid Rows
            </Button>
          </div>

          {report && (
            <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4 text-xs">
              <Alert variant={report.errors.length + report.duplicates.length > 0 ? "warning" : "success"}>
                Total rows: {report.totalRows} · Valid: {report.validCount} ·
                Duplicates flagged: {report.duplicates.length} · Errors:{" "}
                {report.errors.length}
                {!report.dryRun && ` · Inserted: ${report.insertedCount}`}
              </Alert>

              {report.duplicates.length > 0 && (
                <div className="space-y-1">
                  <p className="font-semibold text-[var(--status-warning)]">
                    Flagged Duplicates:
                  </p>
                  <ul className="max-h-32 overflow-y-auto space-y-1">
                    {report.duplicates.map((d, idx) => (
                      <li key={idx}>
                        Row {d.rowNumber} ({d.identifier}): {d.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {report.errors.length > 0 && (
                <div className="space-y-1">
                  <p className="font-semibold text-[var(--status-danger)]">
                    Validation Errors:
                  </p>
                  <ul className="max-h-32 overflow-y-auto space-y-1">
                    {report.errors.map((err, idx) => (
                      <li key={idx}>
                        Row {err.rowNumber} ({err.identifier}): {err.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
