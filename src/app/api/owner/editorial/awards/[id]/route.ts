import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const toggleSchema = z.object({
  is_active: z.boolean().optional(),
  badge_label: z.string().trim().min(2).max(60).optional(),
  category: z.string().trim().max(120).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid award update." },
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
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update award." },
      { status: 500 }
    );
  }

  revalidatePath("/owner/editorial");
  revalidatePath("/awards");
  revalidatePath("/watches", "layout");

  return NextResponse.json({ award: data });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const { id } = await context.params;
  const db =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!db) {
    return NextResponse.json(
      { error: "Supabase client unavailable." },
      { status: 503 }
    );
  }

  const { error } = await db.from("editorial_awards").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: error.message ?? "Failed to delete award." },
      { status: 500 }
    );
  }

  revalidatePath("/owner/editorial");
  revalidatePath("/awards");
  revalidatePath("/watches", "layout");

  return NextResponse.json({ deleted: true });
}
