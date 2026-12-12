import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { invalidateCatalogueMemoryCache } from "@/lib/data/catalogue";
import {
  fetchAllPaginatedRows,
  safeRevalidateTag,
} from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { watchInputSchema } from "@/lib/validation/catalogue";
import {
  inferCaseMaterialTier,
  inferCrystalTier,
  inferMovementKind,
  parseWaterResistance,
  slugify,
} from "@/lib/domain/catalogue";

export async function GET() {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { data, error } = await fetchAllPaginatedRows((from, to) =>
    supabase
      .from("watches")
      .select("*, brand:brands(id, name, slug)")
      .order("updated_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, to)
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ watches: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = watchInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid watch data." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { data: brand } = await supabase
    .from("brands")
    .select("name")
    .eq("id", parsed.data.brand_id)
    .maybeSingle<{ name: string }>();

  if (!brand) {
    return NextResponse.json({ error: "Selected brand does not exist." }, { status: 400 });
  }

  const slug = slugify(
    parsed.data.slug || `${brand.name}-${parsed.data.name}`
  );
  const waterRes = parseWaterResistance(parsed.data.water_resistance_input);

  const payload = {
    brand_id: parsed.data.brand_id,
    name: parsed.data.name,
    slug,
    model_number: parsed.data.model_number,
    reference_number: parsed.data.reference_number,
    collection: parsed.data.collection,
    launch_year: parsed.data.launch_year,
    availability: parsed.data.availability,
    category: parsed.data.category,
    price_inr: parsed.data.price_inr,
    original_price_inr: parsed.data.original_price_inr,
    price_as_of: parsed.data.price_as_of,
    movement_type: parsed.data.movement_type,
    movement_kind: inferMovementKind(parsed.data.movement_type),
    movement_manufacturer: parsed.data.movement_manufacturer,
    calibre: parsed.data.calibre,
    power_reserve_hours: parsed.data.power_reserve_hours,
    power_reserve_display: parsed.data.power_reserve_display,
    case_diameter_mm: parsed.data.case_diameter_mm,
    case_thickness_mm: parsed.data.case_thickness_mm,
    lug_to_lug_mm: parsed.data.lug_to_lug_mm,
    lug_width_mm: parsed.data.lug_width_mm,
    case_material: parsed.data.case_material,
    case_material_tier: inferCaseMaterialTier(parsed.data.case_material),
    crystal_material: parsed.data.crystal_material,
    crystal_tier: inferCrystalTier(parsed.data.crystal_material),
    dial_color: parsed.data.dial_color,
    strap_material: parsed.data.strap_material,
    water_resistance_m: waterRes.meters,
    water_resistance_display: waterRes.display,
    lume: parsed.data.lume,
    complications: parsed.data.complications,
    bezel: parsed.data.bezel,
    clasp: parsed.data.clasp,
    weight_g: parsed.data.weight_g,
    warranty_months: parsed.data.warranty_months,
    official_url: parsed.data.official_url,
    amazon_asin: parsed.data.amazon_asin,
    amazon_url: parsed.data.amazon_url,
    flipkart_url: parsed.data.flipkart_url,
    last_verified_at: parsed.data.last_verified_at,
    status: parsed.data.status,
    is_sample: false,
  };

  let { data: watch, error } = await supabase
    .from("watches")
    .insert(payload)
    .select("*")
    .single();

  if (
    error &&
    /amazon_asin|amazon_url|flipkart_url/i.test(error.message ?? "")
  ) {
    const {
      amazon_asin: _asin,
      amazon_url: _a,
      flipkart_url: _f,
      ...legacyPayload
    } = payload;
    void _asin;
    void _a;
    void _f;
    const retry = await supabase
      .from("watches")
      .insert(legacyPayload)
      .select("*")
      .single();
    watch = retry.data;
    error = retry.error;
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (parsed.data.source_name && parsed.data.source_url) {
    await supabase.from("watch_sources").insert({
      watch_id: watch.id,
      source_name: parsed.data.source_name,
      source_url: parsed.data.source_url,
      verified_date:
        parsed.data.verified_date ??
        parsed.data.last_verified_at ??
        new Date().toISOString().slice(0, 10),
    });
  }

  invalidateCatalogueMemoryCache();
  safeRevalidateTag("watches");
  return NextResponse.json({ watch }, { status: 201 });
}
