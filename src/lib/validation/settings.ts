import { z } from "zod";
import { evaluateAccentContrast } from "@/lib/domain/contrast";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/.test(val),
    "Must be empty or start with http:// or https://"
  );

export const siteSettingsSchema = z.object({
  contact_gmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid contact Gmail address."),
  footer_tagline: z
    .string()
    .trim()
    .min(4, "Tagline is too short.")
    .max(160, "Tagline must be 160 characters or fewer."),
  social_links: z.object({
    instagram: optionalUrl,
    youtube: optionalUrl,
    x: optionalUrl,
  }),
  festival_banner_enabled: z.boolean(),
  festival_banner_headline: z.string().trim().max(140).default(""),
  festival_banner_link: optionalUrl,
  festival_accent_color: z
    .string()
    .trim()
    .refine((hex) => {
      const check = evaluateAccentContrast(hex);
      return check.valid && check.passesUiAA;
    }, "Accent color must be a valid 6-digit hex passing WCAG AA UI contrast (>= 3.0:1) on both light and dark surfaces."),
  pro_mode_price_inr: z
    .union([z.number(), z.string()])
    .transform((v) => Math.round(Number(v)))
    .refine(
      (n) => Number.isFinite(n) && n >= 0 && n <= 100000,
      "Pro Mode price must be a non-negative INR integer."
    ),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
