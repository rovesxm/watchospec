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
}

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
  },
  pro_mode_price_inr: 49,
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
  last_verified_at: string | null;
  popularity_score: number;
  status: WatchStatus;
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
