import { z } from "zod";
import { csvToObjects, stringifyCsv } from "./csv";
import {
  inferCaseMaterialTier,
  inferCrystalTier,
  inferMovementKind,
  parseWaterResistance,
  slugify,
} from "./catalogue";
import { watchCsvRowSchema, type WatchCsvNormalized } from "@/lib/validation/catalogue";

export const WATCH_CSV_HEADERS = [
  "brand",
  "name",
  "slug",
  "model_number",
  "reference_number",
  "collection",
  "launch_year",
  "availability",
  "category",
  "price_inr",
  "original_price_inr",
  "price_as_of",
  "movement_type",
  "movement_manufacturer",
  "calibre",
  "power_reserve_hours",
  "power_reserve_display",
  "case_diameter_mm",
  "case_thickness_mm",
  "lug_to_lug_mm",
  "lug_width_mm",
  "case_material",
  "crystal_material",
  "dial_color",
  "strap_material",
  "water_resistance",
  "lume",
  "complications",
  "bezel",
  "clasp",
  "weight_g",
  "warranty_months",
  "official_url",
  "source_name",
  "source_url",
  "verified_date",
  "status",
] as const;

export interface ExistingWatchKeys {
  slugs: Set<string>;
  brandReferenceKeys: Set<string>;
  brandModelKeys: Set<string>;
}

export interface CsvImportIssue {
  rowNumber: number;
  identifier: string;
  reason: string;
  kind: "validation_error" | "duplicate_in_db" | "duplicate_in_csv";
}

export interface CsvImportReport {
  totalRows: number;
  validRows: WatchCsvNormalized[];
  duplicates: CsvImportIssue[];
  errors: CsvImportIssue[];
}

export function buildBrandRefKey(brandName: string, ref: string): string {
  return `${slugify(brandName)}::${ref.trim().toLowerCase()}`;
}

export function buildBrandModelKey(brandName: string, model: string): string {
  return `${slugify(brandName)}::${model.trim().toLowerCase()}`;
}

/**
 * Parses, validates, and detects intra-CSV + existing-DB duplicates for bulk watch upload.
 */
export function parseAndValidateWatchCsv(
  csvText: string,
  existing: ExistingWatchKeys
): CsvImportReport {
  const { headers, rows } = csvToObjects(csvText);

  if (headers.length === 0 || rows.length === 0) {
    return {
      totalRows: 0,
      validRows: [],
      duplicates: [],
      errors: [
        {
          rowNumber: 1,
          identifier: "file",
          reason: "CSV file is empty or missing data rows.",
          kind: "validation_error",
        },
      ],
    };
  }

  const validRows: WatchCsvNormalized[] = [];
  const duplicates: CsvImportIssue[] = [];
  const errors: CsvImportIssue[] = [];

  const seenSlugs = new Set<string>();
  const seenBrandRefs = new Set<string>();
  const seenBrandModels = new Set<string>();

  for (const { rowNumber, data } of rows) {
    const parsed = watchCsvRowSchema.safeParse(data);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      errors.push({
        rowNumber,
        identifier: `${data.brand ?? ""} ${data.name ?? ""}`.trim() || `Row ${rowNumber}`,
        reason: firstIssue
          ? `${firstIssue.path.join(".")}: ${firstIssue.message}`
          : "Invalid row fields",
        kind: "validation_error",
      });
      continue;
    }

    const row = parsed.data;
    const computedSlug = row.slug
      ? slugify(row.slug)
      : slugify(`${row.brand}-${row.name}`);

    const identifier = `${row.brand} ${row.name}${
      row.reference_number ? ` (${row.reference_number})` : ""
    }`;

    // Check DB and intra-CSV duplicate by slug
    if (existing.slugs.has(computedSlug)) {
      duplicates.push({
        rowNumber,
        identifier,
        reason: `Watch slug "${computedSlug}" already exists in the catalogue.`,
        kind: "duplicate_in_db",
      });
      continue;
    }
    if (seenSlugs.has(computedSlug)) {
      duplicates.push({
        rowNumber,
        identifier,
        reason: `Duplicate slug "${computedSlug}" within this CSV file.`,
        kind: "duplicate_in_csv",
      });
      continue;
    }

    // Check DB and intra-CSV duplicate by brand + reference_number
    if (row.reference_number) {
      const refKey = buildBrandRefKey(row.brand, row.reference_number);
      if (existing.brandReferenceKeys.has(refKey)) {
        duplicates.push({
          rowNumber,
          identifier,
          reason: `Reference "${row.reference_number}" for ${row.brand} already exists in the catalogue.`,
          kind: "duplicate_in_db",
        });
        continue;
      }
      if (seenBrandRefs.has(refKey)) {
        duplicates.push({
          rowNumber,
          identifier,
          reason: `Duplicate reference "${row.reference_number}" for ${row.brand} within this CSV file.`,
          kind: "duplicate_in_csv",
        });
        continue;
      }
      seenBrandRefs.add(refKey);
    }

    // Check DB and intra-CSV duplicate by brand + model_number
    if (row.model_number) {
      const modelKey = buildBrandModelKey(row.brand, row.model_number);
      if (existing.brandModelKeys.has(modelKey)) {
        duplicates.push({
          rowNumber,
          identifier,
          reason: `Model "${row.model_number}" for ${row.brand} already exists in the catalogue.`,
          kind: "duplicate_in_db",
        });
        continue;
      }
      if (seenBrandModels.has(modelKey)) {
        duplicates.push({
          rowNumber,
          identifier,
          reason: `Duplicate model "${row.model_number}" for ${row.brand} within this CSV file.`,
          kind: "duplicate_in_csv",
        });
        continue;
      }
      seenBrandModels.add(modelKey);
    }

    seenSlugs.add(computedSlug);

    const waterRes = parseWaterResistance(row.water_resistance);
    const movementType = row.movement_type ?? null;

    validRows.push({
      ...row,
      slug: computedSlug,
      movement_kind: inferMovementKind(movementType),
      case_material_tier: inferCaseMaterialTier(row.case_material),
      crystal_tier: inferCrystalTier(row.crystal_material),
      water_resistance_m: waterRes.meters,
      water_resistance_display: waterRes.display,
      complications: row.complications
        ? row.complications
            .split(";")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    });
  }

  return {
    totalRows: rows.length,
    validRows,
    duplicates,
    errors,
  };
}

export function exportWatchesToCsv(
  watches: Array<{
    brand_name: string;
    name: string;
    slug: string;
    model_number: string | null;
    reference_number: string | null;
    collection: string | null;
    launch_year: number | null;
    availability: string;
    category: string;
    price_inr: number | null;
    original_price_inr: number | null;
    price_as_of: string | null;
    movement_type: string | null;
    movement_manufacturer: string | null;
    calibre: string | null;
    power_reserve_hours: number | null;
    power_reserve_display: string | null;
    case_diameter_mm: number | null;
    case_thickness_mm: number | null;
    lug_to_lug_mm: number | null;
    lug_width_mm: number | null;
    case_material: string | null;
    crystal_material: string | null;
    dial_color: string | null;
    strap_material: string | null;
    water_resistance_display: string | null;
    lume: string | null;
    complications: string[];
    bezel: string | null;
    clasp: string | null;
    weight_g: number | null;
    warranty_months: number | null;
    official_url: string | null;
    last_verified_at: string | null;
    status: string;
  }>
): string {
  return stringifyCsv(
    [...WATCH_CSV_HEADERS],
    watches.map((w) => ({
      brand: w.brand_name,
      name: w.name,
      slug: w.slug,
      model_number: w.model_number,
      reference_number: w.reference_number,
      collection: w.collection,
      launch_year: w.launch_year,
      availability: w.availability,
      category: w.category,
      price_inr: w.price_inr,
      original_price_inr: w.original_price_inr,
      price_as_of: w.price_as_of,
      movement_type: w.movement_type,
      movement_manufacturer: w.movement_manufacturer,
      calibre: w.calibre,
      power_reserve_hours: w.power_reserve_hours,
      power_reserve_display: w.power_reserve_display,
      case_diameter_mm: w.case_diameter_mm,
      case_thickness_mm: w.case_thickness_mm,
      lug_to_lug_mm: w.lug_to_lug_mm,
      lug_width_mm: w.lug_width_mm,
      case_material: w.case_material,
      crystal_material: w.crystal_material,
      dial_color: w.dial_color,
      strap_material: w.strap_material,
      water_resistance: w.water_resistance_display,
      lume: w.lume,
      complications: w.complications,
      bezel: w.bezel,
      clasp: w.clasp,
      weight_g: w.weight_g,
      warranty_months: w.warranty_months,
      official_url: w.official_url,
      source_name: "",
      source_url: w.official_url,
      verified_date: w.last_verified_at,
      status: w.status,
    }))
  );
}

// Keep unused z import check clean if needed
export type { z };
