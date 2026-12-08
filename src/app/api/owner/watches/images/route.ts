import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import { invalidateCatalogueMemoryCache } from "@/lib/data/catalogue";
import { safeRevalidateTag } from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { validateImageBuffer } from "@/lib/security/upload";
import {
  watchImageMetaSchema,
  watchImageUrlSchema,
} from "@/lib/validation/catalogue";

async function insertWatchImageWithVerify(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>,
  row: {
    watch_id: string;
    storage_path: string;
    public_url: string;
    alt_text: string;
    image_source: string;
    license_note: string;
    is_primary: boolean;
  }
) {
  const withVerified = await supabase
    .from("watch_images")
    .insert({ ...row, is_verified: true })
    .select("*")
    .single();

  if (
    withVerified.error &&
    withVerified.error.message.toLowerCase().includes("is_verified")
  ) {
    return await supabase
      .from("watch_images")
      .insert(row)
      .select("*")
      .single();
  }
  return withVerified;
}

export async function POST(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();

  // 1-Click Verified Image URL assignment (used by Watch Detail & Owner Panel)
  if (contentType.includes("application/json")) {
    const rawBody = await request.json().catch(() => null);
    const parsed = watchImageUrlSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid image URL payload." },
        { status: 400 }
      );
    }

    if (parsed.data.is_primary) {
      await supabase
        .from("watch_images")
        .update({ is_primary: false })
        .eq("watch_id", parsed.data.watch_id);
    }

    const { data: imageRecord, error: dbErr } = await insertWatchImageWithVerify(
      supabase,
      {
        watch_id: parsed.data.watch_id,
        storage_path: parsed.data.public_url,
        public_url: parsed.data.public_url,
        alt_text: parsed.data.alt_text ?? "Owner verified watch photograph",
        image_source: parsed.data.image_source ?? "Owner Verified Studio URL",
        license_note:
          parsed.data.license_note ?? "Verified front-facing wristwatch photo",
        is_primary: parsed.data.is_primary,
      }
    );

    if (dbErr) {
      return NextResponse.json({ error: dbErr.message }, { status: 400 });
    }

    invalidateCatalogueMemoryCache();
    safeRevalidateTag("watches");
    return NextResponse.json({ image: imageRecord }, { status: 201 });
  }

  // Multipart device file upload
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

  const { data: imageRecord, error: dbErr } = await insertWatchImageWithVerify(
    supabase,
    {
      watch_id: meta.data.watch_id,
      storage_path: storagePath,
      public_url: publicUrl,
      alt_text: meta.data.alt_text,
      image_source: meta.data.image_source,
      license_note: meta.data.license_note,
      is_primary: meta.data.is_primary,
    }
  );

  if (dbErr) {
    await supabase.storage.from("watch-images").remove([storagePath]);
    return NextResponse.json({ error: dbErr.message }, { status: 400 });
  }

  invalidateCatalogueMemoryCache();
  safeRevalidateTag("watches");
  return NextResponse.json({ image: imageRecord }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const auth = await verifyOwnerServerSide();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const imageId = typeof body?.id === "string" ? body.id : "";
  const watchId = typeof body?.watch_id === "string" ? body.watch_id : "";
  if (!imageId && !watchId) {
    return NextResponse.json(
      { error: "Image id or watch_id required." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  if (imageId) {
    const { data: existing } = await supabase
      .from("watch_images")
      .select("storage_path")
      .eq("id", imageId)
      .maybeSingle<{ storage_path: string }>();

    if (
      existing?.storage_path &&
      !existing.storage_path.startsWith("http") &&
      !existing.storage_path.startsWith("/")
    ) {
      await supabase.storage.from("watch-images").remove([existing.storage_path]);
    }

    const { error } = await supabase
      .from("watch_images")
      .delete()
      .eq("id", imageId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  } else if (watchId) {
    const { data: rows } = await supabase
      .from("watch_images")
      .select("id, storage_path")
      .eq("watch_id", watchId);

    const bucketPaths = (rows ?? [])
      .map((r: { storage_path: string }) => r.storage_path)
      .filter(
        (p: string) => p && !p.startsWith("http") && !p.startsWith("/")
      );

    if (bucketPaths.length > 0) {
      await supabase.storage.from("watch-images").remove(bucketPaths);
    }

    const { error } = await supabase
      .from("watch_images")
      .delete()
      .eq("watch_id", watchId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  invalidateCatalogueMemoryCache();
  safeRevalidateTag("watches");
  return NextResponse.json({ deleted: true });
}
