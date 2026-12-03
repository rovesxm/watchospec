import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { specoScoreInputSchema } from "@/lib/validation/specoscore";
import { computeSpecoScore } from "@/lib/domain/specoscore";
import { getSiteSettings } from "@/lib/data/site-settings";

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = specoScoreInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid SpecoScore payload." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { settings } = await getSiteSettings();
  const computed = computeSpecoScore(
    parsed.data,
    settings.specoscore_weights,
    parsed.data.owner_override_score
  );

  const { data, error } = await supabase
    .from("specoscores")
    .upsert(
      {
        watch_id: parsed.data.watch_id,
        movement_quality: parsed.data.movement_quality,
        crystal: parsed.data.crystal,
        case_and_material: parsed.data.case_and_material,
        water_resistance: parsed.data.water_resistance,
        lume: parsed.data.lume,
        build_quality: parsed.data.build_quality,
        complications: parsed.data.complications,
        brand_heritage: parsed.data.brand_heritage,
        value_for_money: parsed.data.value_for_money,
        computed_score: computed.computedScore,
        is_incomplete: computed.isIncomplete,
        owner_override_score: parsed.data.owner_override_score,
        explanation: parsed.data.explanation,
      },
      { onConflict: "watch_id" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ specoscore: data, computed });
}
