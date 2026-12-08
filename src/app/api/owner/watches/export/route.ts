import { NextResponse } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { fetchAllPaginatedRows } from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { exportWatchesToCsv } from "@/lib/domain/csv-watches";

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
      .select("*, brand:brands(name)")
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to)
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const flat = (data ?? []).map((row) => {
    const w = row as Record<string, unknown> & {
      brand?: { name?: string } | null;
      complications?: string[];
    };
    return {
      brand_name: w.brand?.name ?? "",
      name: String(w.name ?? ""),
      slug: String(w.slug ?? ""),
      model_number: (w.model_number as string | null) ?? null,
      reference_number: (w.reference_number as string | null) ?? null,
      collection: (w.collection as string | null) ?? null,
      launch_year: (w.launch_year as number | null) ?? null,
      availability: String(w.availability ?? "unknown"),
      category: String(w.category ?? "everyday"),
      price_inr: (w.price_inr as number | null) ?? null,
      original_price_inr: (w.original_price_inr as number | null) ?? null,
      price_as_of: (w.price_as_of as string | null) ?? null,
      movement_type: (w.movement_type as string | null) ?? null,
      movement_manufacturer: (w.movement_manufacturer as string | null) ?? null,
      calibre: (w.calibre as string | null) ?? null,
      power_reserve_hours: (w.power_reserve_hours as number | null) ?? null,
      power_reserve_display: (w.power_reserve_display as string | null) ?? null,
      case_diameter_mm: (w.case_diameter_mm as number | null) ?? null,
      case_thickness_mm: (w.case_thickness_mm as number | null) ?? null,
      lug_to_lug_mm: (w.lug_to_lug_mm as number | null) ?? null,
      lug_width_mm: (w.lug_width_mm as number | null) ?? null,
      case_material: (w.case_material as string | null) ?? null,
      crystal_material: (w.crystal_material as string | null) ?? null,
      dial_color: (w.dial_color as string | null) ?? null,
      strap_material: (w.strap_material as string | null) ?? null,
      water_resistance_display:
        (w.water_resistance_display as string | null) ?? null,
      lume: (w.lume as string | null) ?? null,
      complications: Array.isArray(w.complications) ? w.complications : [],
      bezel: (w.bezel as string | null) ?? null,
      clasp: (w.clasp as string | null) ?? null,
      weight_g: (w.weight_g as number | null) ?? null,
      warranty_months: (w.warranty_months as number | null) ?? null,
      official_url: (w.official_url as string | null) ?? null,
      last_verified_at: (w.last_verified_at as string | null) ?? null,
      status: String(w.status ?? "draft"),
    };
  });

  const csv = exportWatchesToCsv(flat);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="watchospec-watches.csv"',
    },
  });
}
