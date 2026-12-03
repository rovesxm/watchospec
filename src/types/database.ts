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
  festival_banner_image_url: string | null;
  festival_banner_link: string | null;
  festival_accent_color: string | null;
  specoscore_weights: SpecoScoreWeights;
  pro_guide_settings: ProGuideSettings;
  updated_at: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  contact_gmail: "Somkhandai09@gmail.com",
  footer_tagline: "Know Your Watch. Compare Smarter. Buy Better.",
  social_links: {
    instagram: "",
    youtube: "",
    x: "",
  },
  festival_banner_enabled: false,
  festival_banner_headline: "",
  festival_banner_image_url: "",
  festival_banner_link: "",
  festival_accent_color: "#A8864A",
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
  updated_at: "2026-12-04T00:00:00.000Z",
};
