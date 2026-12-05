import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { verifyOwnerServerSide } from "@/lib/auth/guards";
import {
  getSiteSettings,
  writeLocalSettingsFile,
} from "@/lib/data/site-settings";
import { isSupabaseConfigured } from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  MAX_OWNER_MEDIA_UPLOAD_BYTES,
  validateImageBuffer,
} from "@/lib/security/upload";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { safeRevalidateTag } from "@/lib/supabase/public-read";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ThemeStudioMediaItem } from "@/types/database";

const MEDIA_BUCKET = "watchospec-media";

function sanitizeFilename(name: string): string {
  const base = name.replace(/\.[^.]+$/, "");
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || "upload";
}

function isPasscodeAuthorized(request: NextRequest): boolean {
  const configured = process.env.OWNER_PASSCODE?.trim();
  if (!configured) return false;
  const headerCode = request.headers.get("x-owner-passcode")?.trim();
  if (!headerCode) return false;

  const ip = getClientIp(request);
  const rate = checkRateLimit(`owner-passcode:${ip}`, 10, 60_000);
  if (!rate.allowed) return false;

  const a = Buffer.from(headerCode, "utf8");
  const b = Buffer.from(configured, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function authorizeOwnerMediaRequest(request: NextRequest) {
  const sessionAuth = await verifyOwnerServerSide();
  if (sessionAuth.ok) return { ok: true as const };
  if (isPasscodeAuthorized(request)) return { ok: true as const };
  return sessionAuth;
}

export async function GET(request: NextRequest) {
  const auth = await authorizeOwnerMediaRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const { settings } = await getSiteSettings();
  const gallery = new Map<string, ThemeStudioMediaItem>();

  for (const item of settings.theme_studio.uploaded_media_gallery) {
    gallery.set(item.url, item);
  }

  try {
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (fs.existsSync(uploadsDir)) {
      const files = fs
        .readdirSync(uploadsDir)
        .filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
      for (const file of files) {
        const url = `/uploads/${file}`;
        if (!gallery.has(url)) {
          gallery.set(url, {
            id: `local-${file}`,
            url,
            storage_path: url,
            filename: file,
            kind: "general",
            uploaded_at: new Date().toISOString(),
          });
        }
      }
    }
  } catch {
    // Ignore read-only / non-existent filesystem on serverless runtimes
  }

  return NextResponse.json({
    items: Array.from(gallery.values()).slice(0, 60),
  });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeOwnerMediaRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.reason }, { status: auth.status });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { error: "Multipart form upload is required." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Image file is required." },
      { status: 400 }
    );
  }

  const rawKind = String(formData.get("kind") ?? "general").trim();
  const kind: ThemeStudioMediaItem["kind"] =
    rawKind === "hero" ||
    rawKind === "wallpaper" ||
    rawKind === "logo" ||
    rawKind === "watch"
      ? rawKind
      : "general";

  const arrayBuffer = await file.arrayBuffer();
  const validation = validateImageBuffer(
    arrayBuffer,
    file.type,
    MAX_OWNER_MEDIA_UPLOAD_BYTES
  );
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  if (validation.extension === "avif") {
    return NextResponse.json(
      { error: "Please upload JPG, JPEG, PNG, or WebP images." },
      { status: 400 }
    );
  }

  const timestamp = Date.now();
  const cleanName = sanitizeFilename(file.name);
  const storedFileName = `${timestamp}-${cleanName}.${validation.extension}`;
  const storagePath = `${kind}/${storedFileName}`;

  let localBackupUrl: string | null = null;
  try {
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(
      path.join(uploadsDir, storedFileName),
      Buffer.from(arrayBuffer)
    );
    localBackupUrl = `/uploads/${storedFileName}`;
  } catch {
    // Vercel serverless runtime has immutable deployment root; continue with Supabase Storage
  }

  let cloudUrl: string | null = null;
  let cloudWarning: string | null = null;

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabaseClient();
    const client = admin ?? (await createServerSupabaseClient());

    if (client) {
      let { error: uploadErr } = await client.storage
        .from(MEDIA_BUCKET)
        .upload(storagePath, arrayBuffer, {
          contentType: validation.detectedMime,
          upsert: false,
        });

      // Automatically create bucket with admin client if migration 0011 wasn't run yet
      if (uploadErr && admin && /bucket/i.test(uploadErr.message)) {
        await admin.storage.createBucket(MEDIA_BUCKET, {
          public: true,
          fileSizeLimit: MAX_OWNER_MEDIA_UPLOAD_BYTES,
          allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
        });
        const retry = await client.storage
          .from(MEDIA_BUCKET)
          .upload(storagePath, arrayBuffer, {
            contentType: validation.detectedMime,
            upsert: false,
          });
        uploadErr = retry.error;
      }

      if (!uploadErr) {
        const {
          data: { publicUrl },
        } = client.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);
        cloudUrl = publicUrl;
      } else {
        cloudWarning = uploadErr.message;
      }
    }
  }

  const resolvedUrl = cloudUrl ?? localBackupUrl;
  if (!resolvedUrl) {
    return NextResponse.json(
      {
        error:
          cloudWarning ??
          "Could not save uploaded image to cloud storage or local disk.",
      },
      { status: 500 }
    );
  }

  const mediaItem: ThemeStudioMediaItem = {
    id: crypto.randomUUID(),
    url: resolvedUrl,
    storage_path: cloudUrl ? storagePath : resolvedUrl,
    filename: file.name,
    kind,
    uploaded_at: new Date().toISOString(),
  };

  // Persist into gallery inside local backup cleanly
  try {
    const { settings } = await getSiteSettings();
    const updatedGallery = [
      mediaItem,
      ...settings.theme_studio.uploaded_media_gallery.filter(
        (m) => m.url !== mediaItem.url
      ),
    ].slice(0, 60);
    writeLocalSettingsFile({
      ...settings,
      theme_studio: {
        ...settings.theme_studio,
        uploaded_media_gallery: updatedGallery,
      },
    });
    safeRevalidateTag("site-settings");
    revalidatePath("/", "layout");
  } catch {
    // non-fatal
  }

  return NextResponse.json(
    {
      ok: true,
      url: resolvedUrl,
      cloudUrl,
      localUrl: localBackupUrl,
      storagePath,
      mediaItem,
      warning: cloudUrl
        ? null
        : cloudWarning ??
          "Saved locally under /public/uploads/. Run 0011_visual_theme_studio.sql to sync bucket watchospec-media for Vercel deployments.",
    },
    { status: 201 }
  );
}
