import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import {
  deleteMemoryListing,
  updateMemoryListing,
} from "@/lib/data/marketplace";
import { isSupabaseConfigured } from "@/lib/env";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { safeRevalidateTag } from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const moderationPatchSchema = z.object({
  moderation_status: z.enum(["pending", "approved", "rejected"]).optional(),
  availability_status: z
    .enum(["available", "reserved", "sold", "rented"])
    .optional(),
  is_boosted: z.boolean().optional(),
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
  const parsed = moderationPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid moderation update." },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    const db =
      createAdminSupabaseClient() ?? (await createServerSupabaseClient());
    if (db) {
      const { data, error } = await db
        .from("marketplace_listings")
        .update({
          ...parsed.data,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("*")
        .maybeSingle();

      if (!error && data) {
        safeRevalidateTag("marketplace");
        return NextResponse.json({ listing: data });
      }
    }
  }

  const updated = updateMemoryListing(id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }

  return NextResponse.json({ listing: updated });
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

  if (isSupabaseConfigured()) {
    const db =
      createAdminSupabaseClient() ?? (await createServerSupabaseClient());
    if (db) {
      const { error } = await db
        .from("marketplace_listings")
        .delete()
        .eq("id", id);
      if (!error) {
        safeRevalidateTag("marketplace");
        return NextResponse.json({ deleted: true });
      }
    }
  }

  const deleted = deleteMemoryListing(id);
  if (!deleted) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
