export interface StarterBrand {
  slug: string;
  name: string;
  country: string;
  isSample: true;
}

export interface StarterWatchPreview {
  slug: string;
  brand: string;
  name: string;
  category: string;
  movementType: string;
  priceInr: number | null;
  priceAsOf: string | null;
  specoScore: number | null;
  isSample: true;
}

export const STARTER_BRANDS: StarterBrand[] = [
  { slug: "casio", name: "Casio", country: "Japan", isSample: true },
  { slug: "titan", name: "Titan", country: "India", isSample: true },
  { slug: "seiko", name: "Seiko", country: "Japan", isSample: true },
  { slug: "timex", name: "Timex", country: "United States", isSample: true },
  { slug: "citizen", name: "Citizen", country: "Japan", isSample: true },
  { slug: "g-shock", name: "G-Shock", country: "Japan", isSample: true },
  { slug: "hmt", name: "HMT", country: "India", isSample: true },
  { slug: "tissot", name: "Tissot", country: "Switzerland", isSample: true },
];

/**
 * Phase 1 structural preview cards for traditional wristwatches.
 * Specs, prices, and scores remain null ("Not available") until verified
 * entries are added by the owner in Phase 2+.
 */
export const STARTER_WATCH_PREVIEWS: StarterWatchPreview[] = [
  {
    slug: "casio-duro-mdv-106",
    brand: "Casio",
    name: "Duro MDV-106",
    category: "Diver",
    movementType: "Quartz",
    priceInr: null,
    priceAsOf: null,
    specoScore: null,
    isSample: true,
  },
  {
    slug: "titan-edge-slim-dress",
    brand: "Titan",
    name: "Edge Slim Dress",
    category: "Dress",
    movementType: "Quartz",
    priceInr: null,
    priceAsOf: null,
    specoScore: null,
    isSample: true,
  },
  {
    slug: "seiko-5-sports-srpd",
    brand: "Seiko",
    name: "5 Sports Automatic",
    category: "Everyday",
    movementType: "Automatic",
    priceInr: null,
    priceAsOf: null,
    specoScore: null,
    isSample: true,
  },
  {
    slug: "tissot-prx-powermatic-80",
    brand: "Tissot",
    name: "PRX Powermatic 80",
    category: "Everyday",
    movementType: "Automatic",
    priceInr: null,
    priceAsOf: null,
    specoScore: null,
    isSample: true,
  },
  {
    slug: "hmt-janata-mechanical",
    brand: "HMT",
    name: "Janata Hand-Wound",
    category: "Dress",
    movementType: "Manual",
    priceInr: null,
    priceAsOf: null,
    specoScore: null,
    isSample: true,
  },
  {
    slug: "g-shock-dw-5600",
    brand: "G-Shock",
    name: "DW-5600 Classic Square",
    category: "Digital",
    movementType: "Digital",
    priceInr: null,
    priceAsOf: null,
    specoScore: null,
    isSample: true,
  },
  {
    slug: "citizen-promaster-eco-drive",
    brand: "Citizen",
    name: "Promaster Eco-Drive",
    category: "Diver",
    movementType: "Solar Quartz",
    priceInr: null,
    priceAsOf: null,
    specoScore: null,
    isSample: true,
  },
  {
    slug: "timex-marlin-mechanical",
    brand: "Timex",
    name: "Marlin Mechanical",
    category: "Dress",
    movementType: "Manual",
    priceInr: null,
    priceAsOf: null,
    specoScore: null,
    isSample: true,
  },
];

export const YEAR_END_AWARD_CATEGORIES = [
  {
    id: "watch-of-the-year",
    category: "Watch of the Year",
    edition: "2026 Honours",
    summary: "Overall benchmark in horological value, execution, and wearability.",
    winner: "Awaiting Owner Selection",
  },
  {
    id: "best-design",
    category: "Best Design",
    edition: "2026 Honours",
    summary: "Proportion, dial finishing, and cohesive typography on the wrist.",
    winner: "Awaiting Owner Selection",
  },
  {
    id: "budget-king",
    category: "Budget King",
    edition: "2026 Honours",
    summary: "Maximum mechanical or quartz integrity per Indian rupee.",
    winner: "Awaiting Owner Selection",
  },
  {
    id: "best-automatic",
    category: "Best Automatic",
    edition: "2026 Honours",
    summary: "Standout self-winding calibre and daily reliability.",
    winner: "Awaiting Owner Selection",
  },
  {
    id: "most-innovative",
    category: "Most Innovative",
    edition: "2026 Honours",
    summary: "Meaningful engineering or material advancement.",
    winner: "Awaiting Owner Selection",
  },
  {
    id: "best-reissue",
    category: "Best Reissue",
    edition: "2026 Honours",
    summary: "Faithful archive proportions updated for modern wrists.",
    winner: "Awaiting Owner Selection",
  },
  {
    id: "biggest-disappointment",
    category: "Biggest Disappointment",
    edition: "2026 Critique",
    summary: "Where specs, pricing, or execution fell short of expectations.",
    winner: "Awaiting Owner Selection",
  },
] as const;
