import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { liveExtractedWatchSchema, mapMovementType } from "@/lib/ai/gemini-watch";
import {
  inferCaseMaterialTier,
  inferCrystalTier,
  inferMovementKind,
  parseWaterResistance,
  slugify,
} from "@/lib/domain/catalogue";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = liveExtractedWatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid watch payload." },
      { status: 400 }
    );
  }

  const db =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json(
      { error: "Supabase client unavailable." },
      { status: 503 }
    );
  }

  const specs = parsed.data;
  const brandSlug = slugify(specs.brand) || "watchmaker";

  // Find or create Brand row cleanly
  let { data: brand } = await db
    .from("brands")
    .select("id, name, slug")
    .eq("slug", brandSlug)
    .maybeSingle<{ id: string; name: string; slug: string }>();

  if (!brand) {
    const { data: createdBrand, error: brandError } = await db
      .from("brands")
      .insert({
        name: specs.brand,
        slug: brandSlug,
        is_sample: false,
      })
      .select("id, name, slug")
      .single<{ id: string; name: string; slug: string }>();

    if (brandError || !createdBrand) {
      return NextResponse.json(
        { error: brandError?.message ?? "Failed to create brand for import." },
        { status: 500 }
      );
    }
    brand = createdBrand;
  }

  const baseSlug = slugify(`${brand.name}-${specs.model_name}`) || "watch";
  const watchSlug = baseSlug;
  const cleanText = (v: string) =>
    v.trim().toLowerCase() === "not available" ? null : v.trim();

  const movementType = mapMovementType(specs.movement_type);
  const caseMaterial = cleanText(specs.case_material);
  const crystalMaterial = cleanText(specs.crystal_material);
  const waterParsed = parseWaterResistance(cleanText(specs.water_resistance));
  const reference = cleanText(specs.reference);
  const today = new Date().toISOString().slice(0, 10);

  const { data: watch, error } = await db
    .from("watches")
    .insert({
      brand_id: brand.id,
      name: specs.model_name,
      slug: watchSlug,
      model_number: reference,
      reference_number: reference,
      availability: "unknown",
      category: movementType === "digital" ? "digital" : "everyday",
      price_inr: specs.approx_inr_price,
      price_as_of: specs.approx_inr_price !== null ? today : null,
      movement_type: movementType,
      movement_kind: inferMovementKind(movementType),
      movement_manufacturer: brand.name,
      calibre: cleanText(specs.calibre),
      power_reserve_hours: specs.power_reserve_hours,
      power_reserve_display:
        specs.power_reserve_hours !== null
          ? `${specs.power_reserve_hours} hours`
          : null,
      case_diameter_mm: specs.case_diameter_mm,
      case_thickness_mm: specs.thickness_mm,
      lug_to_lug_mm: specs.lug_to_lug_mm,
      case_material: caseMaterial,
      case_material_tier: inferCaseMaterialTier(caseMaterial),
      crystal_material: crystalMaterial,
      crystal_tier: inferCrystalTier(crystalMaterial),
      strap_material: cleanText(specs.strap_material),
      water_resistance_m: waterParsed.meters,
      water_resistance_display:
        waterParsed.display ?? cleanText(specs.water_resistance),
      last_verified_at: today,
      status: "published",
      is_sample: false,
    })
    .select("*")
    .single();

  if (error || !watch) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to import watch to catalogue." },
      { status: 400 }
    );
  }

  revalidatePath("/watches");
  revalidatePath("/owner/watches");
  revalidatePath("/");

  return NextResponse.json({ watch }, { status: 201 });
}
