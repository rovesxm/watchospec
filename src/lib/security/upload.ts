/**
 * Server-side upload validation: checks size, allowlisted MIME, and magic bytes.
 */

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_OWNER_MEDIA_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function detectImageSignature(
  bytes: Uint8Array
): "image/jpeg" | "image/png" | "image/webp" | "image/avif" | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }

  // WEBP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const brand = String.fromCharCode(
      bytes[8] ?? 0,
      bytes[9] ?? 0,
      bytes[10] ?? 0,
      bytes[11] ?? 0
    );
    if (brand === "avif" || brand === "avis") {
      return "image/avif";
    }
  }

  return null;
}

export function validateImageBuffer(
  buffer: ArrayBuffer,
  declaredMime: string,
  maxBytes = MAX_IMAGE_UPLOAD_BYTES
): { ok: true; detectedMime: string; extension: string } | { ok: false; error: string } {
  if (buffer.byteLength === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }
  if (buffer.byteLength > maxBytes) {
    return {
      ok: false,
      error: `Image exceeds ${Math.round(maxBytes / (1024 * 1024))} MB limit.`,
    };
  }
  if (!ALLOWED_IMAGE_MIME.has(declaredMime)) {
    return {
      ok: false,
      error: "Only JPEG, PNG, WebP, and AVIF images are permitted.",
    };
  }

  const detected = detectImageSignature(new Uint8Array(buffer.slice(0, 16)));
  if (!detected || detected !== declaredMime) {
    return {
      ok: false,
      error: "File signature does not match the declared image format.",
    };
  }

  const extMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
  };

  return {
    ok: true,
    detectedMime: detected,
    extension: extMap[detected] ?? "jpg",
  };
}
