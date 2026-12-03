import { z } from "zod";

const nullableCategoryScore = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isInteger(n) ? n : Math.round(n);
  })
  .refine(
    (v) => v === null || (Number.isFinite(v) && v >= 0 && v <= 100),
    "Score must be between 0 and 100."
  );

export const specoScoreInputSchema = z.object({
  watch_id: z.string().uuid("Valid watch_id is required."),
  movement_quality: nullableCategoryScore,
  crystal: nullableCategoryScore,
  case_and_material: nullableCategoryScore,
  water_resistance: nullableCategoryScore,
  lume: nullableCategoryScore,
  build_quality: nullableCategoryScore,
  complications: nullableCategoryScore,
  brand_heritage: nullableCategoryScore,
  value_for_money: nullableCategoryScore,
  owner_override_score: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) ? Number(n.toFixed(1)) : Number.NaN;
    })
    .refine(
      (v) => v === null || (!Number.isNaN(v) && v >= 0 && v <= 100),
      "Override score must be between 0 and 100."
    ),
  explanation: z
    .string()
    .trim()
    .max(600)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const specoScoreWeightsSchema = z
  .object({
    movement_quality: z.number().int().min(0).max(100),
    crystal: z.number().int().min(0).max(100),
    case_and_material: z.number().int().min(0).max(100),
    water_resistance: z.number().int().min(0).max(100),
    lume: z.number().int().min(0).max(100),
    build_quality: z.number().int().min(0).max(100),
    complications: z.number().int().min(0).max(100),
    brand_heritage: z.number().int().min(0).max(100),
    value_for_money: z.number().int().min(0).max(100),
  })
  .refine(
    (w) =>
      Object.values(w).reduce((sum, n) => sum + n, 0) === 100,
    "SpecoScore category weights must sum to exactly 100."
  );

export const saveComparisonSchema = z.object({
  title: z.string().trim().max(120).optional(),
  watch_ids: z
    .array(z.string().uuid())
    .min(2, "Select at least 2 watches to save.")
    .max(4, "Compare up to 4 watches at a time."),
});

export const trendingComparisonSchema = z.object({
  title: z.string().trim().min(3, "Title is required.").max(120),
  watch_ids: z
    .array(z.string().uuid())
    .min(2, "Select at least 2 watches.")
    .max(4, "Maximum 4 watches."),
});
