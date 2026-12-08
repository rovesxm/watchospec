export type UserRole = "owner" | "user";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLinks {
  instagram?: string;
  youtube?: string;
  x?: string;
}

export interface SpecoScoreWeights {
  movement_quality: number;
  crystal: number;
  case_and_material: number;
  water_resistance: number;
  lume: number;
  build_quality: number;
  complications: number;
  brand_heritage: number;
  value_for_money: number;
}

export interface ProGuideSettings {
  wrist_span_ratio: number;
  lug_to_lug_max_ratio: number;
  lug_to_lug_min_ratio: number;
  diameter_base_ratio: number;
  pro_mode_free_preview?: boolean;
  daily_poll?: {
    question?: string;
    watch_a_id?: string;
    watch_b_id?: string;
  };
}

export type ThemeStudioFontId =
  | "playfair_display"
  | "cormorant_garamond"
  | "cinzel"
  | "lora"
  | "inter"
  | "plus_jakarta_sans"
  | "montserrat"
  | "space_grotesk"
  | "jetbrains_mono";

export type BannerHeightMode = "compact" | "medium" | "full";

export type ThemePresetName =
  | "Classic Horology"
  | "Independence Day"
  | "Republic Day"
  | "Diwali Fest"
  | "Year-End Watch Sale"
  | "Custom";

export interface ThemeStudioMediaItem {
  id: string;
  url: string;
  storage_path: string;
  filename: string;
  kind: "hero" | "wallpaper" | "logo" | "watch" | "general";
  uploaded_at: string;
}

export interface BannerTextStyle {
  size: "sm" | "md" | "lg" | "xl";
  weight: "400" | "500" | "600" | "700";
  letter_spacing: "tight" | "normal" | "wide" | "wider";
  italic: boolean;
  uppercase: boolean;
}

export interface ThemeStudioSettings {
  // Background & Surface Colors
  bg_primary: string;
  bg_surface: string;
  header_bg: string;
  accent_primary: string;
  accent_secondary: string;
  button_bg: string;
  badge_bg: string;

  // Granular Text Colors
  heading_text_color: string;
  body_text_color: string;
  muted_text_color: string;
  banner_title_color: string;
  banner_subtitle_color: string;
  button_text_color: string;
  badge_text_color: string;
  link_hover_color: string;

  // Custom Uploaded Photos
  hero_banner_url: string;
  hero_mobile_banner_url: string;
  page_wallpaper_url: string;
  logo_url: string;
  uploaded_media_gallery: ThemeStudioMediaItem[];

  // Typography & Fonts
  heading_font: ThemeStudioFontId;
  banner_font: ThemeStudioFontId;
  body_font: ThemeStudioFontId;
  banner_text_style: BannerTextStyle;

  // Hero & Festival Banner Controls
  banner_badge?: string;
  banner_title: string;
  banner_subtitle: string;
  banner_cta_text: string;
  banner_cta_link: string;
  overlay_opacity: number;
  overlay_color: string;
  banner_height: BannerHeightMode;
  active_preset: ThemePresetName;

  // Dark Mode Palette Overrides
  dark_bg_primary: string;
  dark_bg_surface: string;
  dark_header_bg: string;
  dark_border_color: string;
  dark_accent_primary: string;
  dark_heading_text_color: string;
  dark_body_text_color: string;
  dark_muted_text_color: string;
  dark_badge_bg: string;
  dark_badge_text_color: string;
}

export const DEFAULT_THEME_STUDIO: ThemeStudioSettings = {
  bg_primary: "#F6F3EC",
  bg_surface: "#FFFFFF",
  header_bg: "#F6F3EC",
  accent_primary: "#B08D4F",
  accent_secondary: "#14342B",
  button_bg: "#14342B",
  badge_bg: "#EFEAE0",

  heading_text_color: "#1F2A2E",
  body_text_color: "#1F2A2E",
  muted_text_color: "#6B7378",
  banner_title_color: "#F6F3EC",
  banner_subtitle_color: "#D8D3C8",
  button_text_color: "#F6F3EC",
  badge_text_color: "#B08D4F",
  link_hover_color: "#B08D4F",

  hero_banner_url: "/images/festival-wallpaper.svg",
  hero_mobile_banner_url: "",
  page_wallpaper_url: "",
  logo_url: "",
  uploaded_media_gallery: [],

  heading_font: "playfair_display",
  banner_font: "playfair_display",
  body_font: "inter",
  banner_text_style: {
    size: "lg",
    weight: "600",
    letter_spacing: "normal",
    italic: false,
    uppercase: false,
  },

  banner_badge: "",
  banner_title: "Independence Day Horology Edit",
  banner_subtitle:
    "Verified INR prices and curated store links across traditional watchmakers.",
  banner_cta_text: "Explore Deals",
  banner_cta_link: "/deals",
  overlay_opacity: 60,
  overlay_color: "#14342B",
  banner_height: "medium",
  active_preset: "Classic Horology",

  dark_bg_primary: "#101815",
  dark_bg_surface: "#1A2622",
  dark_header_bg: "#101815",
  dark_border_color: "#26332E",
  dark_accent_primary: "#D4B27A",
  dark_heading_text_color: "#EDE8DC",
  dark_body_text_color: "#EDE8DC",
  dark_muted_text_color: "#9BA7A2",
  dark_badge_bg: "#1E2C27",
  dark_badge_text_color: "#D4B27A",
};

export interface SiteSettings {
  id: number;
  contact_gmail: string;
  footer_tagline: string;
  social_links: SocialLinks;
  festival_banner_enabled: boolean;
  festival_banner_headline: string | null;
  festival_banner_subtext: string | null;
  festival_banner_image_url: string | null;
  festival_banner_link: string | null;
  festival_banner_overlay_opacity: number;
  festival_accent_color: string | null;
  amazon_affiliate_tag: string | null;
  flipkart_affiliate_tag: string | null;
  specoscore_weights: SpecoScoreWeights;
  pro_guide_settings: ProGuideSettings;
  pro_mode_price_inr: number;
  daily_poll_question?: string | null;
  daily_poll_watch_a_id?: string | null;
  daily_poll_watch_b_id?: string | null;
  theme_studio: ThemeStudioSettings;
  updated_at: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  contact_gmail: "somkhandai09@gmail.com",
  footer_tagline: "Know Your Watch. Compare Smarter. Buy Better.",
  social_links: {
    instagram: "",
    youtube: "",
    x: "",
  },
  festival_banner_enabled: false,
  festival_banner_headline: "",
  festival_banner_subtext: "",
  festival_banner_image_url: "",
  festival_banner_link: "",
  festival_banner_overlay_opacity: 65,
  festival_accent_color: "#A8864A",
  amazon_affiliate_tag: "",
  flipkart_affiliate_tag: "",
  specoscore_weights: {
    movement_quality: 18,
    crystal: 10,
    case_and_material: 12,
    water_resistance: 10,
    lume: 7,
    build_quality: 13,
    complications: 8,
    brand_heritage: 8,
    value_for_money: 14,
  },
  pro_guide_settings: {
    wrist_span_ratio: 0.31,
    lug_to_lug_max_ratio: 0.94,
    lug_to_lug_min_ratio: 0.72,
    diameter_base_ratio: 0.235,
    pro_mode_free_preview: true,
  },
  pro_mode_price_inr: 49,
  daily_poll_question: "Which timepiece earns your wrist today?",
  daily_poll_watch_a_id: null,
  daily_poll_watch_b_id: null,
  theme_studio: DEFAULT_THEME_STUDIO,
  updated_at: "2026-12-04T00:00:00.000Z",
};

export type WatchAvailability =
  | "in_stock"
  | "out_of_stock"
  | "discontinued"
  | "upcoming"
  | "unknown";

export type WatchCategory =
  | "dress"
  | "diver"
  | "field"
  | "pilot"
  | "chronograph"
  | "gmt"
  | "everyday"
  | "digital"
  | "smart_hybrid"
  | "other";

export type MovementType =
  | "automatic"
  | "manual"
  | "quartz"
  | "solar_quartz"
  | "spring_drive"
  | "digital"
  | "other";

export type MovementKind = "mechanical" | "quartz" | "other";

export type CaseMaterialTier =
  | "titanium_ceramic"
  | "steel_316l"
  | "brass_alloy_resin"
  | "precious_metal"
  | "other";

export type CrystalTier =
  | "sapphire"
  | "hardlex_mineral"
  | "acrylic"
  | "other";

export type WatchStatus = "draft" | "published" | "archived";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  country: string | null;
  founding_year: number | null;
  logo_url: string | null;
  logo_source: string | null;
  logo_license_note: string | null;
  story: string | null;
  official_url: string | null;
  is_featured: boolean;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface Watch {
  id: string;
  brand_id: string;
  name: string;
  slug: string;
  model_number: string | null;
  reference_number: string | null;
  collection: string | null;
  launch_year: number | null;
  availability: WatchAvailability;
  category: WatchCategory;
  price_inr: number | null;
  original_price_inr: number | null;
  price_as_of: string | null;
  movement_type: MovementType | null;
  movement_kind: MovementKind;
  movement_manufacturer: string | null;
  calibre: string | null;
  power_reserve_hours: number | null;
  power_reserve_display: string | null;
  case_diameter_mm: number | null;
  case_thickness_mm: number | null;
  lug_to_lug_mm: number | null;
  lug_width_mm: number | null;
  case_material: string | null;
  case_material_tier: CaseMaterialTier | null;
  crystal_material: string | null;
  crystal_tier: CrystalTier | null;
  dial_color: string | null;
  strap_material: string | null;
  water_resistance_m: number | null;
  water_resistance_display: string | null;
  lume: string | null;
  complications: string[];
  bezel: string | null;
  clasp: string | null;
  weight_g: number | null;
  warranty_months: number | null;
  official_url: string | null;
  amazon_asin?: string | null;
  amazon_url?: string | null;
  flipkart_url?: string | null;
  last_verified_at: string | null;
  popularity_score: number;
  status: WatchStatus;
  gender?: "men" | "women" | "unisex" | null;
  watch_styles?: string[] | null;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface WatchImage {
  id: string;
  watch_id: string;
  storage_path: string;
  public_url: string;
  alt_text: string;
  image_source: string;
  license_note: string;
  sort_order: number;
  is_primary: boolean;
  is_verified?: boolean;
  created_at: string;
}

export interface WatchSpecification {
  id: string;
  watch_id: string;
  spec_group: "movement" | "dimensions" | "materials" | "performance" | "other";
  spec_key: string;
  spec_label: string;
  spec_value: string;
  source_name: string;
  source_url: string | null;
  verified_date: string;
  created_at: string;
  updated_at: string;
}

export interface WatchSource {
  id: string;
  watch_id: string;
  source_name: string;
  source_url: string;
  verified_date: string;
  notes: string | null;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  watch_id: string;
  created_at: string;
}

export interface SpecoScoreRecord {
  id: string;
  watch_id: string;
  movement_quality: number | null;
  crystal: number | null;
  case_and_material: number | null;
  water_resistance: number | null;
  lume: number | null;
  build_quality: number | null;
  complications: number | null;
  brand_heritage: number | null;
  value_for_money: number | null;
  computed_score: number | null;
  is_incomplete: boolean;
  owner_override_score: number | null;
  explanation: string | null;
  methodology_version: string;
  created_at: string;
  updated_at: string;
}

export interface SavedComparison {
  id: string;
  user_id: string | null;
  title: string | null;
  share_slug: string;
  watch_ids: string[];
  is_trending: boolean;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export type AffiliateRetailer =
  | "amazon_in"
  | "flipkart"
  | "brand_store"
  | "authorized_retailer";

export interface AffiliateProduct {
  id: string;
  watch_id: string;
  retailer: AffiliateRetailer;
  product_title: string | null;
  direct_product_url: string | null;
  affiliate_url: string;
  affiliate_tag_applied: string | null;
  price_inr: number | null;
  original_price_inr: number | null;
  price_as_of: string | null;
  availability: WatchAvailability;
  is_deal: boolean;
  is_featured: boolean;
  click_count: number;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface AffiliateProductWithWatch extends AffiliateProduct {
  watch: WatchWithRelations;
}

export interface WatchWithRelations extends Watch {
  brand: Brand;
  images: WatchImage[];
  sources: WatchSource[];
  specifications: WatchSpecification[];
  specoscore?: SpecoScoreRecord | null;
}

export interface EditorialAward {
  id: string;
  watch_id: string;
  badge_label: string;
  category?: string | null;
  award_year?: number | null;
  short_note?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface EditorialAwardWithWatch extends EditorialAward {
  watch: WatchWithRelations;
}

export interface WatchReview {
  id: string;
  watch_id: string;
  user_id: string;
  reviewer_name?: string | null;
  rating: number;
  title: string | null;
  body: string;
  comment?: string;
  status?: string;
  is_hidden?: boolean;
  created_at: string;
  updated_at?: string;
}

export interface WatchReviewWithWatch extends WatchReview {
  watch?: {
    id: string;
    name: string;
    slug: string;
    brand?: { name: string } | null;
  } | null;
}

export interface DailyWatchVote {
  id: string;
  poll_date: string;
  watch_id: string;
  user_id: string | null;
  created_at: string;
}

export interface DailyPollOption {
  watch: WatchWithRelations;
  votes: number;
  percent: number;
}

export interface DailyPollData {
  pollDate: string;
  question: string;
  options: DailyPollOption[];
  totalVotes: number;
  votedWatchId: string | null;
  source: "supabase" | "fallback";
}
