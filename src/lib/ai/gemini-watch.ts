import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  inferCaseMaterialTier,
  inferCrystalTier,
  inferMovementKind,
  parseWaterResistance,
  slugify,
} from "@/lib/domain/catalogue";
import { computeWatchSpecScore } from "@/lib/domain/specoscore";
import {
  getLocalWatchImageBySlug,
  getVerifiedBrandModelWatchImage,
  isVerifiedWatchImageUrl,
} from "@/data/watchImages";
import {
  isSafeWatchImageUrl,
  lookupVerifiedWatchImageUrl,
} from "@/lib/ai/watch-image";
import type { MovementType, WatchWithRelations } from "@/types/database";

const SMARTWATCH_KEYWORDS = [
  "apple watch",
  "iwatch",
  "galaxy watch",
  "pixel watch",
  "garmin",
  "fitbit",
  "amazfit",
  "huawei watch",
  "whoop",
  "oura ring",
  "fire-boltt",
  "fireboltt",
  "noise colorfit",
  "boat wave",
  "boat storm",
  "oneplus watch",
  "oppo watch",
  "xiaomi watch",
  "redmi watch",
  "mi band",
  "suunto",
  "coros",
  "polar ignite",
  "polar vantage",
  "smartwatch",
  "smart watch",
  "wear os",
  "watchos",
  "watch series 9",
  "watch series 10",
  "watch ultra 2",
];

export const HOROLOGY_ONLY_REJECTION =
  "WatchoSpec covers traditional mechanical, automatic, quartz, and solar wristwatches only—smartwatches and fitness wearables are not supported.";

export function isSmartwatchQuery(input: string): string | null {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return null;
  for (const kw of SMARTWATCH_KEYWORDS) {
    if (normalized.includes(kw)) {
      return HOROLOGY_ONLY_REJECTION;
    }
  }
  return null;
}

export function normalizeWatchQueryKey(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, " ");
}

const optionalSpecText = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (typeof v !== "string") return "Not available";
    const t = v.trim();
    return t.length > 0 ? t : "Not available";
  });

const optionalSpecNumber = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === null || v === undefined || v === "") return null;
    const cleaned =
      typeof v === "string"
        ? Number(v.replace(/[^0-9.]/g, ""))
        : v;
    return Number.isFinite(cleaned) && cleaned > 0 ? cleaned : null;
  });

export const liveExtractedWatchSchema = z.object({
  is_smartwatch: z.boolean().default(false),
  brand: z.string().trim().min(1).default("Unknown"),
  model_name: z.string().trim().min(1),
  reference: optionalSpecText,
  approx_inr_price: optionalSpecNumber.transform((n) =>
    n !== null ? Math.round(n) : null
  ),
  movement_type: optionalSpecText,
  calibre: optionalSpecText,
  power_reserve_hours: optionalSpecNumber,
  case_diameter_mm: optionalSpecNumber,
  lug_to_lug_mm: optionalSpecNumber,
  thickness_mm: optionalSpecNumber,
  lug_width_mm: optionalSpecNumber.optional().default(null),
  case_material: optionalSpecText,
  crystal_material: optionalSpecText,
  water_resistance: optionalSpecText,
  strap_material: optionalSpecText,
  image_url: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => {
      if (typeof v !== "string") return null;
      const t = v.trim();
      return isSafeWatchImageUrl(t) ? t : null;
    }),
  spec_score: z.number().min(0).max(100).nullable().optional(),
});

export type LiveExtractedWatchSpecs = z.infer<typeof liveExtractedWatchSchema>;

export function isCompleteLiveSpecs(
  specs: Partial<LiveExtractedWatchSpecs> | null | undefined
): boolean {
  if (!specs) return false;
  const mov = (specs.movement_type ?? "").trim().toLowerCase();
  if (!mov || mov === "not available") return false;
  if (
    typeof specs.case_diameter_mm !== "number" ||
    !Number.isFinite(specs.case_diameter_mm) ||
    specs.case_diameter_mm <= 0
  ) {
    return false;
  }
  const score =
    typeof specs.spec_score === "number" && Number.isFinite(specs.spec_score)
      ? specs.spec_score
      : computeWatchSpecScore(specs);
  return score !== null;
}

export class GeminiNotConfiguredError extends Error {
  constructor() {
    super(
      "GEMINI_API_KEY is not configured in .env.local yet. Add a valid key or select watches from the WatchoSpec catalogue."
    );
    this.name = "GeminiNotConfiguredError";
  }
}

export class SmartwatchRejectedError extends Error {
  constructor() {
    super(HOROLOGY_ONLY_REJECTION);
    this.name = "SmartwatchRejectedError";
  }
}

export function mapMovementType(raw: string): MovementType | null {
  const v = raw.trim().toLowerCase();
  if (!v || v === "not available") return null;
  if (v.includes("spring drive")) return "spring_drive";
  if (v.includes("eco-drive") || v.includes("solar")) return "solar_quartz";
  if (v.includes("automatic") || v.includes("self-winding")) return "automatic";
  if (v.includes("manual") || v.includes("hand-wound") || v.includes("hand wound")) {
    return "manual";
  }
  if (v.includes("digital")) return "digital";
  if (v.includes("quartz")) return "quartz";
  return "other";
}

function cleanOptionalText(val: string | null | undefined): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === "not available") return null;
  return trimmed;
}

export function extractedSpecsToWatchWithRelations(
  specs: LiveExtractedWatchSpecs,
  idOverride?: string
): WatchWithRelations {
  const now = new Date().toISOString();
  const slug = slugify(`${specs.brand}-${specs.model_name}`) || "live-watch";
  const movementType = mapMovementType(specs.movement_type);
  const caseMaterial = cleanOptionalText(specs.case_material);
  const crystalMaterial = cleanOptionalText(specs.crystal_material);
  const waterRaw = cleanOptionalText(specs.water_resistance);
  const waterParsed = parseWaterResistance(waterRaw);
  const strapMaterial = cleanOptionalText(specs.strap_material);
  const reference = cleanOptionalText(specs.reference);
  const calibre = cleanOptionalText(specs.calibre);
  const verifiedCandidate =
    specs.image_url &&
    isVerifiedWatchImageUrl(specs.image_url, specs.brand)
      ? specs.image_url
      : null;
  const resolvedImageUrl =
    getLocalWatchImageBySlug(slug) ??
    getVerifiedBrandModelWatchImage(slug, specs.brand, specs.model_name) ??
    verifiedCandidate;

  return {
    id: idOverride ?? `live:${slug}`,
    brand_id: `live-brand:${slugify(specs.brand)}`,
    name: specs.model_name,
    slug,
    model_number: reference,
    reference_number: reference,
    collection: null,
    launch_year: null,
    availability: "unknown",
    category: movementType === "digital" ? "digital" : "everyday",
    price_inr: specs.approx_inr_price,
    original_price_inr: null,
    price_as_of: specs.approx_inr_price !== null ? now.slice(0, 10) : null,
    movement_type: movementType,
    movement_kind: inferMovementKind(movementType),
    movement_manufacturer: specs.brand,
    calibre,
    power_reserve_hours: specs.power_reserve_hours,
    power_reserve_display:
      specs.power_reserve_hours !== null
        ? `${specs.power_reserve_hours} hours`
        : null,
    case_diameter_mm: specs.case_diameter_mm,
    case_thickness_mm: specs.thickness_mm,
    lug_to_lug_mm: specs.lug_to_lug_mm,
    lug_width_mm: specs.lug_width_mm ?? null,
    case_material: caseMaterial,
    case_material_tier: inferCaseMaterialTier(caseMaterial),
    crystal_material: crystalMaterial,
    crystal_tier: inferCrystalTier(crystalMaterial),
    dial_color: null,
    strap_material: strapMaterial,
    water_resistance_m: waterParsed.meters,
    water_resistance_display: waterParsed.display ?? waterRaw,
    lume: null,
    complications: [],
    bezel: null,
    clasp: null,
    weight_g: null,
    warranty_months: null,
    official_url: null,
    last_verified_at: now.slice(0, 10),
    popularity_score: 50,
    status: "published",
    gender: "unisex",
    watch_styles: [],
    is_sample: false,
    created_at: now,
    updated_at: now,
    brand: {
      id: `live-brand:${slugify(specs.brand)}`,
      name: specs.brand,
      slug: slugify(specs.brand) || "watchmaker",
      country: null,
      founding_year: null,
      logo_url: null,
      logo_source: null,
      logo_license_note: null,
      story: null,
      official_url: null,
      is_featured: false,
      is_sample: false,
      created_at: now,
      updated_at: now,
    },
    images: resolvedImageUrl
      ? [
          {
            id: `${idOverride ?? `live:${slug}`}-img`,
            watch_id: idOverride ?? `live:${slug}`,
            storage_path: resolvedImageUrl,
            public_url: resolvedImageUrl,
            alt_text: `${specs.brand} ${specs.model_name} wristwatch`,
            image_source: "WatchoSpec Verified Catalogue",
            license_note: "Verified horology product image",
            sort_order: 0,
            is_primary: true,
            created_at: now,
          },
        ]
      : [],
    sources: [],
    specifications: [],
    specoscore: null,
  };
}

const unavailableModelsByKey = new Set<string>();
const searchDisabledByKey = new Set<string>();

function isModelNotFoundError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("404") ||
    msg.includes("NOT_FOUND") ||
    msg.includes("no longer available")
  );
}

export async function extractWatchSpecsWithGemini(watchQuery: string): Promise<{
  specs: LiveExtractedWatchSpecs;
  modelUsed: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "PASTE_YOUR_KEY_HERE") {
    throw new GeminiNotConfiguredError();
  }

  const ai = new GoogleGenAI({ apiKey });
  const keyTag = apiKey.slice(0, 12);
  const prompt = [
    "You are WatchoSpec's expert horological specification extractor for traditional wristwatches.",
    `Target watch query: "${watchQuery}"`,
    "Extract accurate official manufacturer AND well-documented collector/enthusiast specifications in JSON.",
    "Rules:",
    "1. WatchoSpec covers traditional wristwatches only (mechanical, automatic, hand-wound, quartz, solar, digital tool watches like G-Shock). If the query refers to a smartwatch or fitness tracker (Apple Watch, Galaxy Watch, Garmin, Pixel Watch, Fitbit, Amazfit, Wear OS, etc.), set is_smartwatch: true.",
    "2. Include well-documented enthusiast and collector dimensions whenever known (for example — HMT Janata: 35mm case diameter, 42mm lug-to-lug, 9.5mm thickness, 18mm lug width, acrylic crystal, 30m water resistance, HMT 0231 hand-wound movement; Argos Apollo 3: 39mm case diameter, 46mm lug-to-lug, 10.5mm thickness, sapphire crystal, 50m water resistance, automatic movement; Indian microbrands like DWC Everest/Vayu/Havelock and Titan Edge; global Casio/G-Shock/Seiko/Citizen/Orient/Tissot models).",
    '3. Only output "Not available" (for string fields) or null (for numeric fields) if a specification is genuinely unknown or undocumented across manufacturer and collector sources.',
    "4. Express water_resistance clearly with meters (e.g. '30 m', '50 m', '100 m', '200 m') and crystal_material explicitly (e.g. 'Sapphire Crystal', 'Hardlex Crystal', 'Mineral Glass', 'Acrylic').",
    "5. Return ONLY valid JSON with these exact keys (no markdown fences):",
    "{",
    '  "is_smartwatch": boolean,',
    '  "brand": string,',
    '  "model_name": string,',
    '  "reference": string,',
    '  "approx_inr_price": number | null,',
    '  "movement_type": string,',
    '  "calibre": string,',
    '  "power_reserve_hours": number | null,',
    '  "case_diameter_mm": number | null,',
    '  "lug_to_lug_mm": number | null,',
    '  "thickness_mm": number | null,',
    '  "lug_width_mm": number | null,',
    '  "case_material": string,',
    '  "crystal_material": string,',
    '  "water_resistance": string,',
    '  "strap_material": string',
    "}",
  ].join("\n");

  const modelConfigs: Array<{
    model: string;
    thinkingConfig?: { thinkingBudget: number };
  }> = [
    { model: "gemini-2.5-flash", thinkingConfig: { thinkingBudget: 0 } },
    { model: "gemini-4-hydrogen", thinkingConfig: { thinkingBudget: 0 } },
    { model: "gemini-3.5-flash-lite" },
  ];

  let lastError: unknown = null;

  for (const entry of modelConfigs) {
    const modelCacheId = `${keyTag}:${entry.model}`;
    if (unavailableModelsByKey.has(modelCacheId)) {
      continue;
    }

    const baseConfig = {
      ...(entry.thinkingConfig ? { thinkingConfig: entry.thinkingConfig } : {}),
      responseMimeType: "application/json",
      temperature: 0.1,
    };

    try {
      let response;
      const allowSearch = !searchDisabledByKey.has(keyTag);

      if (allowSearch) {
        try {
          response = await ai.models.generateContent({
            model: entry.model,
            contents: prompt,
            config: {
              ...baseConfig,
              tools: [{ googleSearch: {} }],
              abortSignal: AbortSignal.timeout(5000),
            },
          });
        } catch (searchErr) {
          if (isModelNotFoundError(searchErr)) {
            throw searchErr;
          }
          const searchMsg =
            searchErr instanceof Error ? searchErr.message : String(searchErr);
          console.warn(
            `[WatchoSpec Gemini] Search grounding failed on ${entry.model}, retrying immediately without googleSearch:`,
            searchMsg
          );
          searchDisabledByKey.add(keyTag);
          response = await ai.models.generateContent({
            model: entry.model,
            contents: prompt,
            config: baseConfig,
          });
        }
      } else {
        response = await ai.models.generateContent({
          model: entry.model,
          contents: prompt,
          config: baseConfig,
        });
      }

      const text = response.text?.trim() ?? "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const rawJson = jsonMatch ? jsonMatch[0] : text;
      const parsedJson = JSON.parse(rawJson);
      const validated = liveExtractedWatchSchema.parse(parsedJson);

      if (validated.is_smartwatch) {
        throw new SmartwatchRejectedError();
      }

      const [computedScore, verifiedImageUrl] = await Promise.all([
        Promise.resolve(computeWatchSpecScore(validated)),
        lookupVerifiedWatchImageUrl(
          validated.brand,
          validated.model_name,
          validated.reference,
          validated.image_url
        ),
      ]);

      return {
        specs: {
          ...validated,
          image_url: verifiedImageUrl,
          spec_score: computedScore,
        },
        modelUsed: entry.model,
      };
    } catch (err) {
      if (err instanceof SmartwatchRejectedError) {
        throw err;
      }
      if (isModelNotFoundError(err)) {
        unavailableModelsByKey.add(modelCacheId);
      }
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error(
        `[WatchoSpec Gemini] Error on model ${entry.model} for "${watchQuery}":`,
        errMsg
      );
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to extract watch specifications from Gemini.");
}
