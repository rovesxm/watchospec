import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { validateImageBuffer } from "@/lib/security/upload";
import { watchImageMetaSchema } from "@/lib/validation/catalogue";

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Multipart form required." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  const meta = watchImageMetaSchema.safeParse({
    watch_id: formData.get("watch_id"),
    alt_text: formData.get("alt_text"),
    image_source: formData.get("image_source"),
    license_note: formData.get("license_note"),
    is_primary: formData.get("is_primary") === "true",
  });

  if (!meta.success) {
    return NextResponse.json(
      { error: meta.error.issues[0]?.message ?? "Invalid image metadata." },
      { status: 400 }
    );
  }

  const buffer = await file.arrayBuffer();
  const check = validateImageBuffer(buffer, file.type);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const storagePath = `watches/${meta.data.watch_id}/${Date.now()}-${crypto.randomUUID()}.${check.extension}`;

  const { error: uploadErr } = await supabase.storage
    .from("watch-images")
    .upload(storagePath, buffer, {
      contentType: check.detectedMime,
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 400 });
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("watch-images").getPublicUrl(storagePath);

  if (meta.data.is_primary) {
    await supabase
      .from("watch_images")
      .update({ is_primary: false })
      .eq("watch_id", meta.data.watch_id);
  }

  const { data: imageRecord, error: dbErr } = await supabase
    .from("watch_images")
    .insert({
      watch_id: meta.data.watch_id,
      storage_path: storagePath,
      public_url: publicUrl,
      alt_text: meta.data.alt_text,
      image_source: meta.data.image_source,
      license_note: meta.data.license_note,
      is_primary: meta.data.is_primary,
    })
    .select("*")
    .single();

  if (dbErr) {
    await supabase.storage.from("watch-images").remove([storagePath]);
    return NextResponse.json({ error: dbErr.message }, { status: 400 });
  }

  return NextResponse.json({ image: imageRecord }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const imageId = typeof body?.id === "string" ? body.id : "";
  if (!imageId) {
    return NextResponse.json({ error: "Image id required." }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { data: existing } = await supabase
    .from("watch_images")
    .select("storage_path")
    .eq("id", imageId)
    .maybeSingle<{ storage_path: string }>();

  if (existing?.storage_path) {
    await supabase.storage.from("watch-images").remove([existing.storage_path]);
  }

  const { error } = await supabase
    .from("watch_images")
    .delete()
    .eq("id", imageId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
