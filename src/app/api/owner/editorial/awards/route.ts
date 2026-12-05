import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { editorialAwardSchema } from "@/lib/validation/editorial";

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = editorialAwardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid award data." },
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

  const { data, error } = await db
    .from("editorial_awards")
    .insert({
      watch_id: parsed.data.watch_id,
      badge_label: parsed.data.badge_label,
      category: parsed.data.category || parsed.data.badge_label,
      is_active: parsed.data.is_active,
    })
    .select("*, watch:watches(id, name, slug, brand:brands(name))")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create editorial award." },
      { status: 500 }
    );
  }

  revalidatePath("/owner/editorial");
  revalidatePath("/awards");
  revalidatePath("/watches", "layout");

  return NextResponse.json({ award: data }, { status: 201 });
}
