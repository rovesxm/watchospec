/**
 * WCAG AA contrast checking and safe accent color verification
 * (used for Festival Banner accent color overrides and theme checks).
 */

interface RGB {
  r: number;
  g: number;
  b: number;
}

const HEX_PATTERN = /^#?([0-9a-fA-F]{6})$/;

export function normalizeHex(hex: string): string | null {
  const match = HEX_PATTERN.exec(hex.trim());
  if (!match || !match[1]) return null;
  return `#${match[1].toUpperCase()}`;
}

export function hexToRgb(hex: string): RGB | null {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  const intVal = Number.parseInt(normalized.slice(1), 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const r = srgbToLinear(rgb.r);
  const g = srgbToLinear(rgb.g);
  const b = srgbToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number | null {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  if (lumA === null || lumB === null) return null;
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Checks whether a candidate accent color meets WCAG AA contrast (>= 4.5:1)
 * on the light theme ivory surface (#F7F4EE) or dark theme charcoal (#101214).
 */
export function evaluateAccentContrast(hex: string) {
  const normalized = normalizeHex(hex);
  if (!normalized) {
    return { valid: false as const, reason: "Invalid 6-digit hex color." };
  }
  const lightRatio = getContrastRatio(normalized, "#F7F4EE") ?? 0;
  const whiteRatio = getContrastRatio(normalized, "#FFFFFF") ?? 0;
  const darkRatio = getContrastRatio(normalized, "#101214") ?? 0;

  return {
    valid: true as const,
    hex: normalized,
    lightRatio: Number(lightRatio.toFixed(2)),
    whiteRatio: Number(whiteRatio.toFixed(2)),
    darkRatio: Number(darkRatio.toFixed(2)),
    passesLightTextAA: lightRatio >= 4.5 && whiteRatio >= 4.5,
    passesUiAA: lightRatio >= 3.0 && darkRatio >= 3.0,
  };
}

/**
 * Adjusts a valid hex color so its text variant meets >= 4.5:1 against #FFFFFF/#F7F4EE (light)
 * and >= 4.5:1 against #101214 (dark).
 */
export function deriveContrastSafeAccent(hex: string): {
  base: string;
  lightText: string;
  darkText: string;
} | null {
  const rgb = hexToRgb(hex);
  const normalized = normalizeHex(hex);
  if (!rgb || !normalized) return null;

  const toHex = (c: RGB) =>
    `#${[c.r, c.g, c.b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()}`;

  // Darken iteratively for light theme text until >= 4.5:1 on both #FFFFFF and #F7F4EE
  let lightCandidate = normalized;
  for (let step = 0; step <= 20; step++) {
    const factor = 1 - step * 0.045;
    const candidate = toHex({
      r: rgb.r * factor,
      g: rgb.g * factor,
      b: rgb.b * factor,
    });
    const ratioW = getContrastRatio(candidate, "#FFFFFF") ?? 0;
    const ratioIvory = getContrastRatio(candidate, "#F7F4EE") ?? 0;
    if (ratioW >= 4.5 && ratioIvory >= 4.5) {
      lightCandidate = candidate;
      break;
    }
  }

  // Lighten iteratively for dark theme until >= 4.5:1 on #101214 and #171A1D
  let darkCandidate = normalized;
  for (let step = 0; step <= 20; step++) {
    const mix = step * 0.045;
    const candidate = toHex({
      r: rgb.r + (255 - rgb.r) * mix,
      g: rgb.g + (255 - rgb.g) * mix,
      b: rgb.b + (255 - rgb.b) * mix,
    });
    const ratioDark = getContrastRatio(candidate, "#101214") ?? 0;
    const ratioSurface = getContrastRatio(candidate, "#171A1D") ?? 0;
    if (ratioDark >= 4.5 && ratioSurface >= 4.5) {
      darkCandidate = candidate;
      break;
    }
  }

  return {
    base: normalized,
    lightText: lightCandidate,
    darkText: darkCandidate,
  };
}
