import { z } from "zod";
import { AVAILABILITY_VALUES } from "./catalogue";

export const RETAILER_VALUES = [
  "amazon_in",
  "flipkart",
  "brand_store",
  "authorized_retailer",
] as const;

const optionalInt = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n) : Number.NaN;
  })
  .refine(
    (v) => v === null || (!Number.isNaN(v) && v >= 0),
    "Price must be a non-negative INR integer."
  );

const optionalDate = z
  .string()
  .trim()
  .optional()
  .refine(
    (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v),
    "Date must use YYYY-MM-DD format."
  )
  .transform((v) => (v && v.length > 0 ? v : null));

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine(
    (u) => !u || /^https?:\/\/.+/.test(u),
    "Direct product URL must start with http:// or https://"
  )
  .transform((u) => (u && u.length > 0 ? u : null));

export const affiliateProductSchema = z
  .object({
    watch_id: z.string().uuid("Select a valid watch."),
    retailer: z.enum(RETAILER_VALUES),
    product_title: z
      .string()
      .trim()
      .max(160)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    direct_product_url: optionalHttpUrl,
    affiliate_url: z
      .string()
      .trim()
      .optional()
      .default("")
      .refine(
        (u) => u === "" || /^https?:\/\/.+/.test(u),
        "Fallback search URL must start with http:// or https://"
      ),
    affiliate_tag_applied: z
      .string()
      .trim()
      .max(80)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    price_inr: optionalInt,
    original_price_inr: optionalInt,
    price_as_of: optionalDate,
    availability: z.enum(AVAILABILITY_VALUES).default("unknown"),
    is_deal: z.boolean().default(false),
    is_featured: z.boolean().default(false),
  })
  .refine(
    (data) => Boolean(data.direct_product_url || data.affiliate_url),
    {
      message:
        "Provide either a direct product URL or a fallback retailer search URL.",
      path: ["direct_product_url"],
    }
  );
