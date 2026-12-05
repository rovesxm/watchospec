import { z } from "zod";
import { evaluateAccentContrast } from "@/lib/domain/contrast";
import { DEFAULT_THEME_STUDIO } from "@/types/database";

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a valid 6-digit hex code like #A8864A.");

const fontIdSchema = z.enum([
  "playfair_display",
  "cormorant_garamond",
  "cinzel",
  "lora",
  "inter",
  "plus_jakarta_sans",
  "montserrat",
  "space_grotesk",
  "jetbrains_mono",
]);

const mediaGalleryItemSchema = z.object({
  id: z.string().trim().min(1),
  url: z.string().trim().min(1),
  storage_path: z.string().trim().default(""),
  filename: z.string().trim().min(1),
  kind: z.enum(["hero", "wallpaper", "logo", "watch", "general"]).default("general"),
  uploaded_at: z.string().trim(),
});

const optionalExternalUrl = z
  .string()
  .trim()
  .default("")
  .refine(
    (val) => val === "" || /^https?:\/\/.+/.test(val),
    "Must be empty or start with http:// or https://"
  );

const isSafePathOrHttpUrl = (val: string) =>
  val === "" ||
  /^https?:\/\/.+/.test(val) ||
  (val.startsWith("/") && !val.startsWith("//") && !val.includes(".."));

const optionalBannerImage = z
  .string()
  .trim()
  .default("")
  .refine(
    isSafePathOrHttpUrl,
    "Wallpaper must be empty, a local path like /images/..., or start with http:// or https://"
  );

const optionalBannerLink = z
  .string()
  .trim()
  .default("")
  .refine(
    isSafePathOrHttpUrl,
    "Banner link must be empty, an internal path like /deals, or start with http:// or https://"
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
    instagram: optionalExternalUrl,
    youtube: optionalExternalUrl,
    x: optionalExternalUrl,
  }),
  festival_banner_enabled: z.boolean(),
  festival_banner_headline: z.string().trim().max(140).default(""),
  festival_banner_subtext: z.string().trim().max(240).default(""),
  festival_banner_image_url: optionalBannerImage,
  festival_banner_link: optionalBannerLink,
  festival_banner_overlay_opacity: z
    .union([z.number(), z.string()])
    .transform((v) => Math.round(Number(v)))
    .refine(
      (n) => Number.isFinite(n) && n >= 0 && n <= 90,
      "Overlay opacity must be between 0% and 90%."
    )
    .default(65),
  festival_accent_color: z
    .string()
    .trim()
    .refine((hex) => {
      const check = evaluateAccentContrast(hex);
      return check.valid && check.passesUiAA;
    }, "Accent color must be a valid 6-digit hex passing WCAG AA UI contrast (>= 3.0:1) on both light and dark surfaces."),
  amazon_affiliate_tag: z.string().trim().max(64).default(""),
  flipkart_affiliate_tag: z.string().trim().max(64).default(""),
  pro_mode_price_inr: z
    .union([z.number(), z.string()])
    .transform((v) => Math.round(Number(v)))
    .refine(
      (n) => Number.isFinite(n) && n >= 0 && n <= 100000,
      "Pro Mode price must be a non-negative INR integer."
    ),
  pro_mode_free_preview: z.boolean().optional().default(true),
  theme_studio: z
    .object({
      bg_primary: hexColorSchema,
      bg_surface: hexColorSchema,
      header_bg: hexColorSchema,
      accent_primary: hexColorSchema,
      accent_secondary: hexColorSchema,
      button_bg: hexColorSchema,
      badge_bg: hexColorSchema,

      heading_text_color: hexColorSchema,
      body_text_color: hexColorSchema,
      muted_text_color: hexColorSchema,
      banner_title_color: hexColorSchema,
      banner_subtitle_color: hexColorSchema,
      button_text_color: hexColorSchema,
      badge_text_color: hexColorSchema,
      link_hover_color: hexColorSchema,

      hero_banner_url: optionalBannerImage,
      hero_mobile_banner_url: optionalBannerImage,
      page_wallpaper_url: optionalBannerImage,
      logo_url: optionalBannerImage,
      uploaded_media_gallery: z.array(mediaGalleryItemSchema).max(60).default([]),

      heading_font: fontIdSchema,
      banner_font: fontIdSchema,
      body_font: fontIdSchema,
      banner_text_style: z.object({
        size: z.enum(["sm", "md", "lg", "xl"]).default("lg"),
        weight: z.enum(["400", "500", "600", "700"]).default("600"),
        letter_spacing: z.enum(["tight", "normal", "wide", "wider"]).default("normal"),
        italic: z.boolean().default(false),
        uppercase: z.boolean().default(false),
      }),

      banner_badge: z.string().trim().max(48).optional().default(""),
      banner_title: z.string().trim().max(140).default(""),
      banner_subtitle: z.string().trim().max(260).default(""),
      banner_cta_text: z.string().trim().max(60).default("Explore Deals"),
      banner_cta_link: optionalBannerLink,
      overlay_opacity: z
        .union([z.number(), z.string()])
        .transform((v) => Math.round(Number(v)))
        .refine(
          (n) => Number.isFinite(n) && n >= 0 && n <= 85,
          "Overlay opacity must be between 0% and 85%."
        )
        .default(60),
      overlay_color: hexColorSchema.default("#101214"),
      banner_height: z.enum(["compact", "medium", "full"]).default("medium"),
      active_preset: z
        .enum([
          "Classic Horology",
          "Independence Day",
          "Republic Day",
          "Diwali Fest",
          "Year-End Watch Sale",
          "Custom",
        ])
        .default("Classic Horology"),

      dark_bg_primary: hexColorSchema.optional().default(DEFAULT_THEME_STUDIO.dark_bg_primary),
      dark_bg_surface: hexColorSchema.optional().default(DEFAULT_THEME_STUDIO.dark_bg_surface),
      dark_header_bg: hexColorSchema.optional().default(DEFAULT_THEME_STUDIO.dark_header_bg),
      dark_border_color: hexColorSchema.optional().default(DEFAULT_THEME_STUDIO.dark_border_color),
      dark_accent_primary: hexColorSchema
        .optional()
        .default(DEFAULT_THEME_STUDIO.dark_accent_primary),
      dark_heading_text_color: hexColorSchema
        .optional()
        .default(DEFAULT_THEME_STUDIO.dark_heading_text_color),
      dark_body_text_color: hexColorSchema
        .optional()
        .default(DEFAULT_THEME_STUDIO.dark_body_text_color),
      dark_muted_text_color: hexColorSchema
        .optional()
        .default(DEFAULT_THEME_STUDIO.dark_muted_text_color),
      dark_badge_bg: hexColorSchema.optional().default(DEFAULT_THEME_STUDIO.dark_badge_bg),
      dark_badge_text_color: hexColorSchema
        .optional()
        .default(DEFAULT_THEME_STUDIO.dark_badge_text_color),
    })
    .optional()
    .default(() => ({ ...DEFAULT_THEME_STUDIO })),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
