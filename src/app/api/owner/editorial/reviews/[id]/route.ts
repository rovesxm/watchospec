import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const moderateSchema = z.object({
  status: z.enum(["approved", "rejected", "pending", "hidden"]),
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
  const parsed = moderateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid review status." },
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
    .from("watch_reviews")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("id, status")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update review status." },
      { status: 500 }
    );
  }

  revalidatePath("/owner/editorial");
  revalidatePath("/reviews");
  revalidatePath("/watches", "layout");

  return NextResponse.json({ review: data });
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

  const { error } = await db.from("watch_reviews").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: error.message ?? "Failed to delete review." },
      { status: 500 }
    );
  }

  revalidatePath("/owner/editorial");
  revalidatePath("/reviews");
  revalidatePath("/watches", "layout");

  return NextResponse.json({ deleted: true });
}
