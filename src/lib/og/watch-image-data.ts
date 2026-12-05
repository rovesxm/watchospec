import fs from "node:fs";
import path from "node:path";

/**
 * Converts a local `/watches/...` image or safe HTTPS watch image into a
 * base64 data URI supported cleanly by next/og (JPEG/PNG).
 * WebP assets are transcoded to PNG via sharp so Satori renders every watch crisp.
 */
export async function resolveWatchImageForOg(
  imageUrl?: string | null
): Promise<string | null> {
  if (!imageUrl) return null;

  try {
    let buffer: Buffer | null = null;
    let ext = "";

    if (imageUrl.startsWith("/")) {
      const cleanRel = imageUrl.replace(/^\/+/, "").replace(/\.\./g, "");
      const filePath = path.join(process.cwd(), "public", cleanRel);
      if (fs.existsSync(filePath)) {
        buffer = fs.readFileSync(filePath);
        ext = path.extname(filePath).toLowerCase();
      }
    } else if (/^https:\/\//i.test(imageUrl)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      try {
        const res = await fetch(imageUrl, {
          signal: controller.signal,
          headers: { "User-Agent": "WatchoSpec-OG/1.0" },
        });
        if (res.ok) {
          const arr = await res.arrayBuffer();
          if (arr.byteLength > 100 && arr.byteLength <= 4_000_000) {
            buffer = Buffer.from(arr);
            const ct = res.headers.get("content-type")?.toLowerCase() ?? "";
            if (ct.includes("png")) ext = ".png";
            else if (ct.includes("webp")) ext = ".webp";
            else ext = ".jpg";
          }
        }
      } finally {
        clearTimeout(timer);
      }
    }

    if (!buffer || buffer.byteLength === 0) return null;

    if (ext === ".png") {
      return `data:image/png;base64,${buffer.toString("base64")}`;
    }

    if (ext === ".jpg" || ext === ".jpeg") {
      return `data:image/jpeg;base64,${buffer.toString("base64")}`;
    }

    // WebP or other formats: transcode cleanly via sharp for @vercel/og Satori
    const sharp = (await import("sharp")).default;
    const pngBuffer = await sharp(buffer)
      .resize(420, 420, {
        fit: "contain",
        background: { r: 29, g: 36, b: 34, alpha: 1 },
      })
      .png({ compressionLevel: 8 })
      .toBuffer();

    return `data:image/png;base64,${pngBuffer.toString("base64")}`;
  } catch {
    return null;
  }
}
