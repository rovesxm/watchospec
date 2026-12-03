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
  contact_gmail: z.string().trim().email("Enter a valid contact Gmail address."),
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
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
