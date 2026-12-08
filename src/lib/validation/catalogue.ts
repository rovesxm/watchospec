import { z } from "zod";
import type {
  CaseMaterialTier,
  CrystalTier,
  MovementKind,
} from "@/types/database";

const optionalTrimmed = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (typeof v !== "string") return null;
    const trimmed = v.trim();
    return trimmed.length > 0 ? trimmed : null;
  });

const optionalUrl = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (typeof v !== "string") return null;
    const trimmed = v.trim();
    return trimmed.length > 0 ? trimmed : null;
  })
  .refine(
    (v) => v === null || /^https?:\/\/.+/.test(v),
    "URL must start with http:// or https://"
  );

const optionalDate = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (typeof v !== "string") return null;
    const trimmed = v.trim();
    return trimmed.length > 0 ? trimmed : null;
  })
  .refine(
    (v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v),
    "Date must use YYYY-MM-DD format"
  );

const optionalPositiveNumber = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === null || v === undefined) return null;
    if (typeof v === "string" && v.trim() === "") return null;
    const n = typeof v === "number" ? v : Number(String(v).trim());
    return Number.isFinite(n) ? n : Number.NaN;
  })
  .refine((v) => v === null || (!Number.isNaN(v) && v > 0), {
    message: "Must be a positive number",
  });

const optionalNonNegativeInt = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === null || v === undefined) return null;
    if (typeof v === "string" && v.trim() === "") return null;
    const n = typeof v === "number" ? v : Number(String(v).trim());
    return Number.isFinite(n) ? Math.round(n) : Number.NaN;
  })
  .refine((v) => v === null || (!Number.isNaN(v) && v >= 0), {
    message: "Must be a non-negative integer",
  });

export const AVAILABILITY_VALUES = [
  "in_stock",
  "out_of_stock",
  "discontinued",
  "upcoming",
  "unknown",
] as const;

export const CATEGORY_VALUES = [
  "dress",
  "diver",
  "field",
  "pilot",
  "chronograph",
  "gmt",
  "everyday",
  "digital",
  "smart_hybrid",
  "other",
] as const;

export const MOVEMENT_VALUES = [
  "automatic",
  "manual",
  "quartz",
  "solar_quartz",
  "spring_drive",
  "digital",
  "other",
] as const;

export const STATUS_VALUES = ["draft", "published", "archived"] as const;

export const brandSchema = z.object({
  name: z.string().trim().min(1, "Brand name is required.").max(80),
  slug: optionalTrimmed,
  country: optionalTrimmed,
  founding_year: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined) return null;
      if (typeof v === "string" && v.trim() === "") return null;
      const n = Number(v);
      return Number.isInteger(n) ? n : Number.NaN;
    })
    .refine(
      (v) => v === null || (!Number.isNaN(v) && v >= 1700 && v <= 2100),
      "Founding year must be between 1700 and 2100."
    ),
  official_url: optionalUrl,
  story: optionalTrimmed,
  logo_source: optionalTrimmed,
  logo_license_note: optionalTrimmed,
  is_featured: z.boolean().default(false),
});

export const watchInputSchema = z.object({
  brand_id: z.string().uuid("Select a valid brand."),
  name: z.string().trim().min(2, "Watch name is required.").max(140),
  slug: optionalTrimmed,
  model_number: optionalTrimmed,
  reference_number: optionalTrimmed,
  collection: optionalTrimmed,
  launch_year: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined) return null;
      if (typeof v === "string" && v.trim() === "") return null;
      const n = Number(v);
      return Number.isInteger(n) ? n : Number.NaN;
    })
    .refine(
      (v) => v === null || (!Number.isNaN(v) && v >= 1900 && v <= 2100),
      "Launch year must be between 1900 and 2100."
    ),
  availability: z.enum(AVAILABILITY_VALUES).default("unknown"),
  category: z.enum(CATEGORY_VALUES).default("everyday"),
  price_inr: optionalNonNegativeInt,
  original_price_inr: optionalNonNegativeInt,
  price_as_of: optionalDate,
  movement_type: z
    .union([z.enum(MOVEMENT_VALUES), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v && v.length > 0 ? v : null)),
  movement_manufacturer: optionalTrimmed,
  calibre: optionalTrimmed,
  power_reserve_hours: optionalPositiveNumber,
  power_reserve_display: optionalTrimmed,
  case_diameter_mm: optionalPositiveNumber,
  case_thickness_mm: optionalPositiveNumber,
  lug_to_lug_mm: optionalPositiveNumber,
  lug_width_mm: optionalPositiveNumber,
  case_material: optionalTrimmed,
  crystal_material: optionalTrimmed,
  dial_color: optionalTrimmed,
  strap_material: optionalTrimmed,
  water_resistance_input: optionalTrimmed,
  lume: optionalTrimmed,
  complications: z
    .union([z.array(z.string().trim()), z.null(), z.undefined()])
    .transform((v) => (v ?? []).filter((item) => item.length > 0)),
  bezel: optionalTrimmed,
  clasp: optionalTrimmed,
  weight_g: optionalPositiveNumber,
  warranty_months: optionalNonNegativeInt,
  official_url: optionalUrl,
  amazon_asin: optionalTrimmed,
  amazon_url: optionalUrl,
  flipkart_url: optionalUrl,
  last_verified_at: optionalDate,
  status: z.enum(STATUS_VALUES).default("draft"),
  source_name: optionalTrimmed,
  source_url: optionalUrl,
  verified_date: optionalDate,
});

export const watchCsvRowSchema = z.object({
  brand: z.string().trim().min(1, "Brand is required."),
  name: z.string().trim().min(2, "Watch name is required.").max(140),
  slug: optionalTrimmed,
  model_number: optionalTrimmed,
  reference_number: optionalTrimmed,
  collection: optionalTrimmed,
  launch_year: z
    .union([z.string(), z.undefined()])
    .transform((v) => {
      if (!v || v.trim() === "") return null;
      const n = Number(v);
      return Number.isInteger(n) ? n : Number.NaN;
    })
    .refine(
      (v) => v === null || (!Number.isNaN(v) && v >= 1900 && v <= 2100),
      "Invalid launch_year"
    ),
  availability: z
    .string()
    .trim()
    .optional()
    .transform((v) =>
      v && AVAILABILITY_VALUES.includes(v as (typeof AVAILABILITY_VALUES)[number])
        ? (v as (typeof AVAILABILITY_VALUES)[number])
        : "unknown"
    ),
  category: z
    .string()
    .trim()
    .optional()
    .transform((v) =>
      v && CATEGORY_VALUES.includes(v as (typeof CATEGORY_VALUES)[number])
        ? (v as (typeof CATEGORY_VALUES)[number])
        : "everyday"
    ),
  price_inr: optionalNonNegativeInt,
  original_price_inr: optionalNonNegativeInt,
  price_as_of: optionalDate,
  movement_type: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) =>
        !v || MOVEMENT_VALUES.includes(v as (typeof MOVEMENT_VALUES)[number]),
      "Invalid movement_type"
    )
    .transform((v) =>
      v ? (v as (typeof MOVEMENT_VALUES)[number]) : null
    ),
  movement_manufacturer: optionalTrimmed,
  calibre: optionalTrimmed,
  power_reserve_hours: optionalPositiveNumber,
  power_reserve_display: optionalTrimmed,
  case_diameter_mm: optionalPositiveNumber,
  case_thickness_mm: optionalPositiveNumber,
  lug_to_lug_mm: optionalPositiveNumber,
  lug_width_mm: optionalPositiveNumber,
  case_material: optionalTrimmed,
  crystal_material: optionalTrimmed,
  dial_color: optionalTrimmed,
  strap_material: optionalTrimmed,
  water_resistance: optionalTrimmed,
  lume: optionalTrimmed,
  complications: optionalTrimmed,
  bezel: optionalTrimmed,
  clasp: optionalTrimmed,
  weight_g: optionalPositiveNumber,
  warranty_months: optionalNonNegativeInt,
  official_url: optionalUrl,
  amazon_asin: optionalTrimmed,
  amazon_url: optionalUrl,
  flipkart_url: optionalUrl,
  source_name: optionalTrimmed,
  source_url: optionalUrl,
  verified_date: optionalDate,
  status: z
    .string()
    .trim()
    .optional()
    .transform((v) =>
      v && STATUS_VALUES.includes(v as (typeof STATUS_VALUES)[number])
        ? (v as (typeof STATUS_VALUES)[number])
        : "draft"
    ),
});

export type WatchCsvParsed = z.infer<typeof watchCsvRowSchema>;

export interface WatchCsvNormalized
  extends Omit<WatchCsvParsed, "complications"> {
  slug: string;
  movement_kind: MovementKind;
  case_material_tier: CaseMaterialTier | null;
  crystal_tier: CrystalTier | null;
  water_resistance_m: number | null;
  water_resistance_display: string | null;
  complications: string[];
}

export const watchImageMetaSchema = z.object({
  watch_id: z.string().uuid(),
  alt_text: z.string().trim().min(2, "Alt text is required.").max(160),
  image_source: z.string().trim().min(2, "Image source is required.").max(120),
  license_note: z
    .string()
    .trim()
    .min(2, "License / permission note is required.")
    .max(200),
  is_primary: z.boolean().default(false),
});

export const watchImageUrlSchema = z.object({
  watch_id: z.string().uuid("Valid watch_id required."),
  public_url: z
    .string()
    .trim()
    .min(2, "Image URL is required.")
    .max(600, "Image URL is too long.")
    .refine(
      (v) =>
        /^https:\/\/.+/.test(v) ||
        (/^\/watches\/[a-z0-9/_-]+\.(webp|jpg|jpeg|png)$/i.test(v) &&
          !v.includes("..")),
      "Provide a valid https:// URL or /watches/... path."
    ),
  alt_text: z.string().trim().min(2).max(160).optional(),
  image_source: z.string().trim().min(2).max(120).optional(),
  license_note: z.string().trim().min(2).max(200).optional(),
  is_primary: z.boolean().default(true),
});

export const favoriteSchema = z.object({
  watch_id: z.string().uuid("Valid watch_id required."),
});
