import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { specoScoreWeightsSchema } from "@/lib/validation/specoscore";
import { computeSpecoScore, extractSpecoScoreInputs } from "@/lib/domain/specoscore";
import type { SpecoScoreRecord } from "@/types/database";

export async function PATCH(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = specoScoreWeightsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid weights." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { error } = await supabase
    .from("site_settings")
    .update({ specoscore_weights: parsed.data })
    .eq("id", 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Recompute existing SpecoScores with new weights
  const { data: existingScores } = await supabase
    .from("specoscores")
    .select("*");

  for (const row of (existingScores as SpecoScoreRecord[] | null) ?? []) {
    const recomputed = computeSpecoScore(
      extractSpecoScoreInputs(row),
      parsed.data,
      row.owner_override_score
    );
    await supabase
      .from("specoscores")
      .update({
        computed_score: recomputed.computedScore,
        is_incomplete: recomputed.isIncomplete,
      })
      .eq("id", row.id);
  }

  return NextResponse.json({ saved: true, weights: parsed.data });
}
