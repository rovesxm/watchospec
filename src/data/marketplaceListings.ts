import { isSmartwatchQuery } from "@/lib/ai/gemini-watch";

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export const INDIAN_UNION_TERRITORIES = [
  "Andaman & Nicobar Islands",
  "Chandigarh",
  "Dadra & Nagar Haveli and Daman & Diu",
  "Delhi NCR",
  "Jammu & Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

export const INDIAN_REGIONS = [
  ...INDIAN_STATES,
  ...INDIAN_UNION_TERRITORIES,
] as const;

export type IndianState = (typeof INDIAN_STATES)[number];
export type IndianUnionTerritory = (typeof INDIAN_UNION_TERRITORIES)[number];
export type IndianRegion = (typeof INDIAN_REGIONS)[number];

export const INDIAN_MARKETPLACE_CITIES = [
  "Gurugram",
  "Delhi NCR",
  "Mumbai",
  "Bengaluru",
  "Kolkata",
  "Pune",
  "Hyderabad",
  "Chennai",
] as const;

export const LISTING_CONDITION_GRADES = [
  "Mint",
  "Near Mint",
  "Good",
  "Vintage Patina",
] as const;

export type ListingConditionGrade = (typeof LISTING_CONDITION_GRADES)[number];

export type ListingMode = "sell" | "rent" | "both";
export type MarketplaceAvailability = "available" | "reserved" | "sold" | "rented";
export type MarketplaceModerationStatus = "pending" | "approved" | "rejected";

export interface MarketplaceListing {
  id: string;
  user_id: string | null;
  seller_name: string;
  brand: string;
  model_name: string;
  reference_number: string | null;
  listing_mode: ListingMode;
  sale_price_inr: number | null;
  rent_daily_inr: number | null;
  rent_weekly_inr: number | null;
  security_deposit_inr: number | null;
  state_ut: IndianRegion;
  city: string;
  pan_india_shipping: boolean;
  condition_grade: ListingConditionGrade;
  has_bill: boolean;
  has_box: boolean;
  has_papers: boolean;
  serial_number_verified: boolean;
  masked_serial: string | null;
  description: string;
  image_url: string | null;
  movement_type: string | null;
  case_diameter_mm: number | null;
  availability_status: MarketplaceAvailability;
  moderation_status: MarketplaceModerationStatus;
  is_boosted: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

const CITY_TO_REGION_MAP: Record<string, IndianRegion> = {
  mumbai: "Maharashtra",
  pune: "Maharashtra",
  nagpur: "Maharashtra",
  nashik: "Maharashtra",
  bengaluru: "Karnataka",
  bangalore: "Karnataka",
  mysuru: "Karnataka",
  delhi: "Delhi NCR",
  "new delhi": "Delhi NCR",
  "delhi ncr": "Delhi NCR",
  noida: "Uttar Pradesh",
  lucknow: "Uttar Pradesh",
  gurugram: "Haryana",
  gurgaon: "Haryana",
  faridabad: "Haryana",
  hyderabad: "Telangana",
  kolkata: "West Bengal",
  chennai: "Tamil Nadu",
  coimbatore: "Tamil Nadu",
  ahmedabad: "Gujarat",
  surat: "Gujarat",
  jaipur: "Rajasthan",
  kochi: "Kerala",
  thiruvananthapuram: "Kerala",
  chandigarh: "Chandigarh",
  panaji: "Goa",
  guwahati: "Assam",
  bhubaneswar: "Odisha",
  patna: "Bihar",
  indore: "Madhya Pradesh",
  bhopal: "Madhya Pradesh",
  dehradun: "Uttarakhand",
  srinagar: "Jammu & Kashmir",
  jammu: "Jammu & Kashmir",
  leh: "Ladakh",
  puducherry: "Puducherry",
};

export function inferRegionFromCity(city: string | null | undefined): IndianRegion {
  const norm = (city ?? "").trim().toLowerCase();
  if (!norm) return "Delhi NCR";

  const exactRegion = INDIAN_REGIONS.find((r) => r.toLowerCase() === norm);
  if (exactRegion) return exactRegion;

  for (const [key, region] of Object.entries(CITY_TO_REGION_MAP)) {
    if (norm.includes(key)) return region;
  }

  return "Delhi NCR";
}

export function formatListingLocation(listing: {
  city?: string | null;
  state_ut: IndianRegion;
}): string {
  const c = (listing.city ?? "").trim();
  if (!c || c.toLowerCase() === listing.state_ut.toLowerCase()) {
    return listing.state_ut;
  }
  return `${c}, ${listing.state_ut}`;
}

const COUNTERFEIT_KEYWORDS = [
  "replica",
  "first copy",
  "1st copy",
  "aaa copy",
  "superclone",
  "super clone",
  "fake",
  "counterfeit",
  "knockoff",
  "knock-off",
  "master copy",
];

export function checkMarketplaceAuthenticity(
  brand: string,
  modelName: string,
  description: string
): string | null {
  const combined = `${brand} ${modelName} ${description}`.trim();
  const smartwatchErr = isSmartwatchQuery(combined);
  if (smartwatchErr) return smartwatchErr;

  const lower = combined.toLowerCase();
  for (const kw of COUNTERFEIT_KEYWORDS) {
    if (lower.includes(kw)) {
      return "WatchoSpec prohibits replica, first-copy, knockoff, or counterfeit watches. Only genuine authentic wristwatches may be listed.";
    }
  }
  return null;
}

export function maskSerialNumber(serial: string | null | undefined): string | null {
  if (!serial) return null;
  const trimmed = serial.trim().toUpperCase();
  if (!trimmed) return null;
  if (trimmed.length <= 4) {
    return `****${trimmed.slice(-2)}`;
  }
  const suffix = trimmed.slice(-3);
  const prefix = trimmed.length >= 7 ? trimmed.slice(0, 2) : "";
  return `${prefix}****${suffix}`;
}

export function formatProvenanceSummary(listing: {
  has_bill: boolean;
  has_box: boolean;
  has_papers: boolean;
}): string {
  const parts: string[] = [];
  if (listing.has_bill) parts.push("Bill");
  if (listing.has_box) parts.push("Box");
  if (listing.has_papers) parts.push("Papers");
  if (parts.length === 0) return "Watch Only";
  return parts.join(" + ");
}

const ISO_NOW = "2026-12-04T10:00:00.000Z";

export const DEMO_MARKETPLACE_LISTINGS: MarketplaceListing[] = [
  {
    id: "00000000-0000-4000-8000-000000003001",
    user_id: null,
    seller_name: "Aarav Mehta · Collector",
    brand: "Tissot",
    model_name: "PRX Powermatic 80 (40mm Ice/Navy)",
    reference_number: "T137.407.11.041.00",
    listing_mode: "both",
    sale_price_inr: 49500,
    rent_daily_inr: 1200,
    rent_weekly_inr: 6500,
    security_deposit_inr: 15000,
    state_ut: "Maharashtra",
    city: "Mumbai",
    pan_india_shipping: true,
    condition_grade: "Mint",
    has_bill: true,
    has_box: true,
    has_papers: true,
    serial_number_verified: true,
    masked_serial: "TS****49A",
    description:
      "Purchased from Ethos Boutique Mumbai. Full set with extra bracelet links, stamped warranty card, and zero bezel dings. Available for wedding/event weekend rentals or outright purchase.",
    image_url: "/watches/tissot-prx-powermatic-80.webp",
    movement_type: "Automatic",
    case_diameter_mm: 40,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: true,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003002",
    user_id: null,
    seller_name: "Rohan Kapoor · Verified Seller",
    brand: "Seiko",
    model_name: "Presage Cocktail Time Blue Moon",
    reference_number: "SRPB41J1",
    listing_mode: "rent",
    sale_price_inr: null,
    rent_daily_inr: 750,
    rent_weekly_inr: 4200,
    security_deposit_inr: 10000,
    state_ut: "Karnataka",
    city: "Bengaluru",
    pan_india_shipping: false,
    condition_grade: "Near Mint",
    has_bill: true,
    has_box: true,
    has_papers: true,
    serial_number_verified: true,
    masked_serial: "4R****182",
    description:
      "Japanese-made Presage dress piece kept exclusively in a watch winder. Available for Bengaluru corporate shoots, formal receptions, and weekend wear.",
    image_url: "/watches/seiko-presage-cocktail-srpb41.webp",
    movement_type: "Automatic",
    case_diameter_mm: 40.5,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: false,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003003",
    user_id: null,
    seller_name: "Vikramaditya Joshi",
    brand: "HMT",
    model_name: "Janata Devanagari Vintage Hand-Wound",
    reference_number: "Janata 0231",
    listing_mode: "sell",
    sale_price_inr: 4200,
    rent_daily_inr: null,
    rent_weekly_inr: null,
    security_deposit_inr: null,
    state_ut: "Delhi NCR",
    city: "New Delhi",
    pan_india_shipping: true,
    condition_grade: "Vintage Patina",
    has_bill: false,
    has_box: false,
    has_papers: false,
    serial_number_verified: true,
    masked_serial: "HM****031",
    description:
      "Authentic Chinar/Bengaluru caseback stamped HMT 0231 movement serviced in Nov 2026 (+8s/day). Honest warm dial patina on an 18mm tan calf leather strap.",
    image_url: "/watches/hmt-janata-mechanical.jpg",
    movement_type: "Manual",
    case_diameter_mm: 35,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: false,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003004",
    user_id: null,
    seller_name: "Siddharth Verma",
    brand: "Citizen",
    model_name: "Tsuyosa Automatic Tiffany / Ice Blue",
    reference_number: "NJ0150-81L",
    listing_mode: "sell",
    sale_price_inr: 26500,
    rent_daily_inr: null,
    rent_weekly_inr: null,
    security_deposit_inr: null,
    state_ut: "Haryana",
    city: "Gurugram",
    pan_india_shipping: true,
    condition_grade: "Mint",
    has_bill: true,
    has_box: true,
    has_papers: true,
    serial_number_verified: true,
    masked_serial: "CT****810",
    description:
      "Unpolished integrated stainless steel bracelet with sapphire crystal intact. Purchased from Citizen Boutique Ambience Mall Gurugram.",
    image_url: "/watches/citizen-tsuyosa-nj0150.webp",
    movement_type: "Automatic",
    case_diameter_mm: 40,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: true,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003005",
    user_id: null,
    seller_name: "Ananya Kulkarni",
    brand: "Orient",
    model_name: "Bambino Version 2 Cream Dial",
    reference_number: "FAC00009N0",
    listing_mode: "both",
    sale_price_inr: 14500,
    rent_daily_inr: 500,
    rent_weekly_inr: 2800,
    security_deposit_inr: 6000,
    state_ut: "Maharashtra",
    city: "Pune",
    pan_india_shipping: true,
    condition_grade: "Near Mint",
    has_bill: true,
    has_box: true,
    has_papers: false,
    serial_number_verified: true,
    masked_serial: "OR****672",
    description:
      "Cream dial with blued hands and Roman indices. Worn fewer than 10 times; light crease on original brown leather strap.",
    image_url: "/watches/orient-bambino-v2.webp",
    movement_type: "Automatic",
    case_diameter_mm: 40.5,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: false,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003006",
    user_id: null,
    seller_name: "Karthik Reddy",
    brand: "Seiko",
    model_name: "5 Sports GMT SSK003 Blueberry",
    reference_number: "SSK003K1",
    listing_mode: "sell",
    sale_price_inr: 33500,
    rent_daily_inr: null,
    rent_weekly_inr: null,
    security_deposit_inr: null,
    state_ut: "Telangana",
    city: "Hyderabad",
    pan_india_shipping: true,
    condition_grade: "Near Mint",
    has_bill: true,
    has_box: true,
    has_papers: true,
    serial_number_verified: true,
    masked_serial: "SK****349",
    description:
      "Jubilee bracelet sized for 6.75-inch wrist (all spare links included). Clean Hardlex crystal and crisp 24-hour bezel.",
    image_url: "/watches/seiko-5-gmt-ssk003.webp",
    movement_type: "Automatic",
    case_diameter_mm: 42.5,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: false,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003007",
    user_id: null,
    seller_name: "Sujoy Chatterjee",
    brand: "G-Shock",
    model_name: "GA-2100 Stealth CasiOak",
    reference_number: "GA-2100-1A1DR",
    listing_mode: "sell",
    sale_price_inr: 6900,
    rent_daily_inr: null,
    rent_weekly_inr: null,
    security_deposit_inr: null,
    state_ut: "West Bengal",
    city: "Kolkata",
    pan_india_shipping: true,
    condition_grade: "Good",
    has_bill: true,
    has_box: true,
    has_papers: true,
    serial_number_verified: true,
    masked_serial: "GS****561",
    description:
      "Casio India warranty registered. Fresh battery, intact resin bezel, zero crystal scratches.",
    image_url: "/watches/g-shock-ga-2100-casioak.webp",
    movement_type: "Quartz",
    case_diameter_mm: 45.4,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: false,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003008",
    user_id: null,
    seller_name: "Pranav Nair",
    brand: "Casio",
    model_name: "Duro Marlin MDV-106 200m",
    reference_number: "MDV106-1AV",
    listing_mode: "sell",
    sale_price_inr: 5400,
    rent_daily_inr: null,
    rent_weekly_inr: null,
    security_deposit_inr: null,
    state_ut: "Tamil Nadu",
    city: "Chennai",
    pan_india_shipping: false,
    condition_grade: "Good",
    has_bill: false,
    has_box: true,
    has_papers: false,
    serial_number_verified: true,
    masked_serial: "CS****278",
    description:
      "Classic Marlin dial logo edition with crisp 120-click bezel action and new FKM black dive strap.",
    image_url: "/watches/casio-duro-mdv-106.webp",
    movement_type: "Quartz",
    case_diameter_mm: 44.2,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: false,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003009",
    user_id: null,
    seller_name: "Kunal Deshmukh",
    brand: "DWC",
    model_name: "Havelock 200m Diver (Blue Dial)",
    reference_number: "DWC-HV1",
    listing_mode: "both",
    sale_price_inr: 7800,
    rent_daily_inr: 350,
    rent_weekly_inr: 1900,
    security_deposit_inr: 4000,
    state_ut: "Karnataka",
    city: "Bengaluru",
    pan_india_shipping: true,
    condition_grade: "Mint",
    has_bill: true,
    has_box: true,
    has_papers: true,
    serial_number_verified: true,
    masked_serial: "DW****091",
    description:
      "Numbered limited drop from Delhi Watch Company with Seiko NH35A regulation sheet, sapphire crystal, and FKM rubber strap.",
    image_url: "/watches/dwc-havelock.webp",
    movement_type: "Automatic",
    case_diameter_mm: 38,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: false,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
  {
    id: "00000000-0000-4000-8000-000000003010",
    user_id: null,
    seller_name: "Nikhil Sharma",
    brand: "Argos",
    model_name: "Apollo 3 Ivory Automatic",
    reference_number: "ARG-AP3",
    listing_mode: "rent",
    sale_price_inr: null,
    rent_daily_inr: 400,
    rent_weekly_inr: 2200,
    security_deposit_inr: 4500,
    state_ut: "Chandigarh",
    city: "Sector 17, Chandigarh",
    pan_india_shipping: false,
    condition_grade: "Mint",
    has_bill: true,
    has_box: true,
    has_papers: true,
    serial_number_verified: true,
    masked_serial: "AR****304",
    description:
      "Slim 10.5mm ivory sunburst dress automatic for Chandigarh / Tricity formal events with original box and suede strap.",
    image_url: "/watches/argos-apollo-3.webp",
    movement_type: "Automatic",
    case_diameter_mm: 39,
    availability_status: "available",
    moderation_status: "approved",
    is_boosted: false,
    is_demo: true,
    created_at: ISO_NOW,
    updated_at: ISO_NOW,
  },
];
