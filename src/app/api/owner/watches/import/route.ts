import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  buildBrandModelKey,
  buildBrandRefKey,
  parseAndValidateWatchCsv,
} from "@/lib/domain/csv-watches";
import { slugify } from "@/lib/domain/catalogue";

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const csvText = typeof body?.csv === "string" ? body.csv : "";
  const dryRun = Boolean(body?.dryRun);

  if (!csvText.trim()) {
    return NextResponse.json(
      { error: "Provide CSV content to import." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const [{ data: existingBrands }, { data: existingWatches }] =
    await Promise.all([
      supabase.from("brands").select("id, name, slug"),
      supabase
        .from("watches")
        .select("slug, model_number, reference_number, brand:brands(name)"),
    ]);

  const slugs = new Set<string>();
  const brandReferenceKeys = new Set<string>();
  const brandModelKeys = new Set<string>();

  for (const w of existingWatches ?? []) {
    const row = w as unknown as {
      slug: string;
      model_number: string | null;
      reference_number: string | null;
      brand: { name: string } | null;
    };
    slugs.add(row.slug);
    if (row.brand?.name && row.reference_number) {
      brandReferenceKeys.add(
        buildBrandRefKey(row.brand.name, row.reference_number)
      );
    }
    if (row.brand?.name && row.model_number) {
      brandModelKeys.add(buildBrandModelKey(row.brand.name, row.model_number));
    }
  }

  const report = parseAndValidateWatchCsv(csvText, {
    slugs,
    brandReferenceKeys,
    brandModelKeys,
  });

  if (dryRun || report.validRows.length === 0) {
    return NextResponse.json({
      dryRun,
      totalRows: report.totalRows,
      validCount: report.validRows.length,
      insertedCount: 0,
      duplicates: report.duplicates,
      errors: report.errors,
    });
  }

  // Resolve or create brands cleanly
  const brandIdBySlug = new Map<string, string>();
  for (const b of existingBrands ?? []) {
    brandIdBySlug.set(b.slug, b.id);
  }

  let insertedCount = 0;
  const runtimeErrors = [...report.errors];

  for (let i = 0; i < report.validRows.length; i++) {
    const row = report.validRows[i]!;
    const bSlug = slugify(row.brand);
    let brandId = brandIdBySlug.get(bSlug);

    if (!brandId) {
      const { data: createdBrand, error: brandErr } = await supabase
        .from("brands")
        .insert({ name: row.brand, slug: bSlug, is_sample: false })
        .select("id")
        .single();
      if (brandErr || !createdBrand) {
        runtimeErrors.push({
          rowNumber: i + 2,
          identifier: `${row.brand} ${row.name}`,
          reason: brandErr?.message ?? "Failed to create brand.",
          kind: "validation_error",
        });
        continue;
      }
      const createdId = String(createdBrand.id);
      brandId = createdId;
      brandIdBySlug.set(bSlug, createdId);
    }

    const { data: insertedWatch, error: watchErr } = await supabase
      .from("watches")
      .insert({
        brand_id: brandId,
        name: row.name,
        slug: row.slug,
        model_number: row.model_number,
        reference_number: row.reference_number,
        collection: row.collection,
        launch_year: row.launch_year,
        availability: row.availability,
        category: row.category,
        price_inr: row.price_inr,
        original_price_inr: row.original_price_inr,
        price_as_of: row.price_as_of,
        movement_type: row.movement_type,
        movement_kind: row.movement_kind,
        movement_manufacturer: row.movement_manufacturer,
        calibre: row.calibre,
        power_reserve_hours: row.power_reserve_hours,
        power_reserve_display: row.power_reserve_display,
        case_diameter_mm: row.case_diameter_mm,
        case_thickness_mm: row.case_thickness_mm,
        lug_to_lug_mm: row.lug_to_lug_mm,
        lug_width_mm: row.lug_width_mm,
        case_material: row.case_material,
        case_material_tier: row.case_material_tier,
        crystal_material: row.crystal_material,
        crystal_tier: row.crystal_tier,
        dial_color: row.dial_color,
        strap_material: row.strap_material,
        water_resistance_m: row.water_resistance_m,
        water_resistance_display: row.water_resistance_display,
        lume: row.lume,
        complications: row.complications,
        bezel: row.bezel,
        clasp: row.clasp,
        weight_g: row.weight_g,
        warranty_months: row.warranty_months,
        official_url: row.official_url,
        last_verified_at: row.verified_date,
        status: row.status,
        is_sample: false,
      })
      .select("id")
      .single();

    if (watchErr || !insertedWatch) {
      runtimeErrors.push({
        rowNumber: i + 2,
        identifier: `${row.brand} ${row.name}`,
        reason: watchErr?.message ?? "Insert failed.",
        kind: "validation_error",
      });
      continue;
    }

    if (row.source_name && row.source_url) {
      await supabase.from("watch_sources").insert({
        watch_id: insertedWatch.id,
        source_name: row.source_name,
        source_url: row.source_url,
        verified_date:
          row.verified_date ?? new Date().toISOString().slice(0, 10),
      });
    }

    insertedCount++;
  }

  return NextResponse.json({
    dryRun: false,
    totalRows: report.totalRows,
    validCount: report.validRows.length,
    insertedCount,
    duplicates: report.duplicates,
    errors: runtimeErrors,
  });
}
