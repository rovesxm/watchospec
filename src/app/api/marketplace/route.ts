import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  checkMarketplaceAuthenticity,
  INDIAN_REGIONS,
  inferRegionFromCity,
  LISTING_CONDITION_GRADES,
  maskSerialNumber,
  type MarketplaceListing,
} from "@/data/marketplaceListings";
import { getCurrentUserContext } from "@/lib/auth/guards";
import { isSafeWatchImageUrl } from "@/lib/ai/watch-image";
import {
  addMemoryListing,
  getMarketplaceListings,
} from "@/lib/data/marketplace";
import { isSupabaseConfigured } from "@/lib/env";
import {
  checkRateLimit,
  createRateLimitHeaders,
  getClientIp,
} from "@/lib/security/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { safeRevalidateTag } from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const optionalPositiveInt = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = typeof v === "string" ? Number(v.replace(/[^0-9.]/g, "")) : v;
    return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
  });

const optionalPositiveFloat = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = typeof v === "string" ? Number(v.replace(/[^0-9.]/g, "")) : v;
    return Number.isFinite(n) && n > 0 ? Number(n.toFixed(1)) : null;
  });

const marketplaceCreateSchema = z.object({
  seller_name: z.string().trim().min(2).max(80).default("Verified Collector"),
  brand: z.string().trim().min(2, "Brand is required.").max(60),
  model_name: z.string().trim().min(2, "Model name is required.").max(100),
  reference_number: z
    .string()
    .trim()
    .max(60)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  listing_mode: z.enum(["sell", "rent", "both"]),
  sale_price_inr: optionalPositiveInt,
  rent_daily_inr: optionalPositiveInt,
  rent_weekly_inr: optionalPositiveInt,
  security_deposit_inr: optionalPositiveInt,
  state_ut: z.enum(INDIAN_REGIONS).optional(),
  city: z.string().trim().max(80).optional().nullable(),
  pan_india_shipping: z.boolean().optional().default(false),
  condition_grade: z.enum(LISTING_CONDITION_GRADES),
  has_bill: z.boolean().default(false),
  has_box: z.boolean().default(false),
  has_papers: z.boolean().default(false),
  serial_number_verified: z.boolean().default(false),
  serial_input: z.string().trim().max(40).optional().nullable(),
  description: z
    .string()
    .trim()
    .min(10, "Add a brief condition & provenance note (min 10 chars).")
    .max(800),
  image_url: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => {
      if (!v) return null;
      return isSafeWatchImageUrl(v) ? v : null;
    }),
  movement_type: z
    .string()
    .trim()
    .max(40)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  case_diameter_mm: optionalPositiveFloat,
  request_boost: z.boolean().optional().default(false),
  attest_genuine: z.literal(true, {
    message:
      "You must attest this is an authentic, non-replica traditional wristwatch.",
  }),
});

export async function GET() {
  const { listings, source } = await getMarketplaceListings();
  return NextResponse.json({ listings, source });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = 20;
  const rate = checkRateLimit(`marketplace:${ip}`, limit, 60_000);
  const rateHeaders = createRateLimitHeaders(rate, limit);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many marketplace listing submissions (limit: 20/min per IP). Please wait a minute and try again.",
        retryAfterSeconds: rate.retryAfterSeconds,
      },
      { status: 429, headers: rateHeaders }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = marketplaceCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid listing details." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const authErr = checkMarketplaceAuthenticity(
    data.brand,
    data.model_name,
    data.description
  );
  if (authErr) {
    return NextResponse.json({ error: authErr }, { status: 400 });
  }

  if (
    (data.listing_mode === "sell" || data.listing_mode === "both") &&
    data.sale_price_inr === null
  ) {
    return NextResponse.json(
      { error: "Enter an asking price in INR for Sell listings." },
      { status: 400 }
    );
  }

  if (
    (data.listing_mode === "rent" || data.listing_mode === "both") &&
    data.rent_daily_inr === null &&
    data.rent_weekly_inr === null
  ) {
    return NextResponse.json(
      { error: "Enter a daily or weekly rental rate in INR." },
      { status: 400 }
    );
  }

  const resolvedStateUt =
    data.state_ut ?? inferRegionFromCity(data.city ?? "Delhi NCR");
  const resolvedCity =
    data.city && data.city.trim().length > 0
      ? data.city.trim()
      : resolvedStateUt;

  const authUser = await getCurrentUserContext();
  const maskedSerial = data.serial_number_verified
    ? maskSerialNumber(data.serial_input) ?? "VERIFIED"
    : null;

  const now = new Date().toISOString();
  const recordPayload = {
    user_id: authUser?.userId ?? null,
    seller_name: data.seller_name,
    brand: data.brand,
    model_name: data.model_name,
    reference_number: data.reference_number,
    listing_mode: data.listing_mode,
    sale_price_inr: data.sale_price_inr,
    rent_daily_inr: data.rent_daily_inr,
    rent_weekly_inr: data.rent_weekly_inr,
    security_deposit_inr: data.security_deposit_inr,
    state_ut: resolvedStateUt,
    city: resolvedCity,
    pan_india_shipping: data.pan_india_shipping,
    condition_grade: data.condition_grade,
    has_bill: data.has_bill,
    has_box: data.has_box,
    has_papers: data.has_papers,
    serial_number_verified: data.serial_number_verified,
    masked_serial: maskedSerial,
    description: data.description,
    image_url: data.image_url,
    movement_type: data.movement_type,
    case_diameter_mm: data.case_diameter_mm,
    availability_status: "available" as const,
    moderation_status: "approved" as const,
    is_boosted: Boolean(authUser?.profile.role === "owner" && data.request_boost),
    is_demo: false,
  };

  if (isSupabaseConfigured()) {
    const db =
      createAdminSupabaseClient() ?? (await createServerSupabaseClient());
    if (db) {
      const { data: inserted, error } = await db
        .from("marketplace_listings")
        .insert(recordPayload)
        .select("*")
        .single();

      if (!error && inserted) {
        safeRevalidateTag("marketplace");
        return NextResponse.json(
          { listing: inserted as MarketplaceListing, persisted: "supabase" },
          { status: 201 }
        );
      }
      if (error) {
        console.warn(
          "[/api/marketplace] Supabase insert skipped (using memory fallback):",
          error.message
        );
      }
    }
  }

  const memoryRecord: MarketplaceListing = {
    id: `local-${crypto.randomUUID()}`,
    ...recordPayload,
    created_at: now,
    updated_at: now,
  };
  addMemoryListing(memoryRecord);

  return NextResponse.json(
    { listing: memoryRecord, persisted: "fallback" },
    { status: 201 }
  );
}
