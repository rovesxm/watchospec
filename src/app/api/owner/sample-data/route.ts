import { NextResponse } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * One-click removal of all development sample watches & brands (Rule A3).
 */
export async function DELETE() {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { error: watchErr, count: removedWatches } = await supabase
    .from("watches")
    .delete({ count: "exact" })
    .eq("is_sample", true);

  if (watchErr) {
    return NextResponse.json({ error: watchErr.message }, { status: 400 });
  }

  const { error: brandErr, count: removedBrands } = await supabase
    .from("brands")
    .delete({ count: "exact" })
    .eq("is_sample", true);

  if (brandErr) {
    return NextResponse.json({ error: brandErr.message }, { status: 400 });
  }

  return NextResponse.json({
    removedWatches: removedWatches ?? 0,
    removedBrands: removedBrands ?? 0,
  });
}
