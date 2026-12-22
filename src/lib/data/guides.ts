import { getPublishedWatches } from "@/lib/data/catalogue";
import type { WatchWithRelations } from "@/types/database";

export interface WatchGuideCardMeta {
  slug: string;
  badge: string;
  whyPick: string;
  officialMrpNote?: string;
  verifiedExtras?: string;
  compareWithSlug?: string;
}

export interface WatchGuideDefinition {
  slug: string;
  href: string;
  title: string;
  seoTitle: string;
  description: string;
  kicker: string;
  updatedLabel: string;
  intro: string;
  priceNotice: string;
  watchCards: WatchGuideCardMeta[];
  secondaryWatchCards?: WatchGuideCardMeta[];
  secondarySectionTitle?: string;
  whoShouldBuy: string[];
  whoShouldSkip: string[];
  faqs: Array<{ question: string; answer: string }>;
  missingModelsNote?: string;
}

export const WATCH_GUIDES: WatchGuideDefinition[] = [
  {
    slug: "best-watches-under-5000-india",
    href: "/guides/best-watches-under-5000-india",
    title: "Best Watches Under ₹5,000 in India (Verified Specs & Real Picks)",
    seoTitle: "Best Watches Under ₹5,000 in India (2026 Verified Guide)",
    description:
      "Compare every verified wristwatch under ₹5,000 in India—Casio F-91W-1, Casio A158WA-1, HMT Tareeq Quartz, Janata, Pilot, and Kohinoor—with real specs, Casio India MRPs, and Pro Fit sizing.",
    kicker: "Buying Guide · Under ₹5,000",
    updatedLabel: "Updated December 2026 · Verified Catalogue Only",
    intro:
      "At ₹5,000 and under, Indian watch buyers get two genuinely iconic categories: ultra-reliable Casio digital classics and compact mechanical or quartz heritage pieces from HMT. Below are only the verified real models currently in our database—with zero inflated or synthetic catalogue variants.",
    priceNotice:
      "Note: Online street prices fluctuate frequently across Amazon India, Flipkart, and brand drops. Official Casio India MRPs (inclusive of all taxes) are shown alongside recorded street prices as reference.",
    watchCards: [
      {
        slug: "casio-f-91w",
        badge: "Iconic Digital · Best Value",
        whyPick:
          "The global benchmark for Featherweight reliability—8.5 mm slim, 21 g on wrist, 7-year battery estimate, stopwatch, daily alarm, and hourly chime.",
        officialMrpNote: "Official Casio India MRP: ₹1,295 (incl. all taxes)",
        verifiedExtras: "21 g weight · 8.5 mm thick · Urethane resin band",
        compareWithSlug: "casio-a158wa-vintage",
      },
      {
        slug: "casio-a158wa-vintage",
        badge: "Retro Steel Bracelet",
        whyPick:
          "Pairs the dependable Module 593 digital heart of the F-91W with an adjustable stainless-steel bracelet and an ultra-slim 8.2 mm retro profile.",
        officialMrpNote: "Official Casio India MRP: ₹1,895 (incl. all taxes)",
        verifiedExtras: "8.2 mm thick · Stainless-steel band",
        compareWithSlug: "casio-f-91w",
      },
      {
        slug: "hmt-tareeq-quartz",
        badge: "Indian Heritage Quartz",
        whyPick:
          "Sunray dial dress styling in a wearable 36 mm × 8.5 mm steel case powered by a low-maintenance Miyota 2035 quartz movement.",
        compareWithSlug: "hmt-kohinoor-mechanical",
      },
      {
        slug: "hmt-janata-mechanical",
        badge: "Classic Hand-Wound",
        whyPick:
          "Clean 35 mm vintage dress proportions housing the traditional HMT 0231 hand-wound mechanical calibre with ~42-hour power reserve.",
        compareWithSlug: "hmt-pilot-mechanical",
      },
      {
        slug: "hmt-pilot-mechanical",
        badge: "Heritage Pilot Mechanical",
        whyPick:
          "Luminous Arabic numerals on a compact 36 mm case—one of the most accessible real hand-wound mechanical watches in India.",
        compareWithSlug: "hmt-janata-mechanical",
      },
      {
        slug: "hmt-kohinoor-mechanical",
        badge: "Sunburst Collector Pick",
        whyPick:
          "Iconic 35.5 mm cushion-adjacent vintage dress silhouette paired with HMT's hand-wound 0231 movement and stainless-steel bracelet.",
        compareWithSlug: "hmt-tareeq-quartz",
      },
    ],
    whoShouldBuy: [
      "Buyers wanting indestructible daily timekeeping under ₹2,000 (Casio F-91W-1 or A158WA-1).",
      "Collectors and first-time enthusiasts looking for compact 35–36 mm heritage Indian dress or hand-wound watches (HMT).",
      "Slender-to-medium wrists (5.5\"–6.75\") looking for classic vintage proportions that never overhang.",
    ],
    whoShouldSkip: [
      "Anyone needing 100 m–200 m swimming water resistance or sapphire crystal—step up to our Under ₹10,000 guide for G-Shock DW-5600E, Casio Duro, or DWC automatics.",
      "Buyers expecting big 42–44 mm wrist presence; all six verified models here sit between 33.2 mm and 36 mm.",
      "Shoppers wanting guaranteed instant 1-day e-commerce availability on HMT mechanicals—official drops on hmtwatches.in sell out rapidly.",
    ],
    faqs: [
      {
        question: "What is the official Casio India MRP of the F-91W-1 and A158WA-1?",
        answer:
          "Casio India's official MRP (inclusive of all taxes) is ₹1,295 for the F-91W-1 (8.5 mm thick, 21 g, urethane resin band) and ₹1,895 for the A158WA-1 (8.2 mm thick, stainless-steel band). Marketplace street prices fluctuate slightly above or below MRP depending on seller stock.",
      },
      {
        question: "Are the F-91W-1 and A158WA-1 safe for swimming?",
        answer:
          "No. Both are rated for everyday splash and rain resistance (30 m / Water Resistant). For swimming or heavy water exposure, look at a 200 m watch like the G-Shock DW-5600E or Casio Duro.",
      },
      {
        question: "How do HMT mechanical watches hold up for daily office wear?",
        answer:
          "Hand-wound HMT 0231 watches require manual winding daily (42-hour reserve) and carry acrylic crystals and 30 m splash resistance. They excel as light dress/office watches when treated gently.",
      },
    ],
  },
  {
    slug: "best-watches-under-10000-india",
    href: "/guides/best-watches-under-10000-india",
    title: "Best Watches Under ₹10,000 in India (Automatic, Tough Solar & 200m Picks)",
    seoTitle: "Best Watches Under ₹10,000 in India (2026 Verified Guide)",
    description:
      "Verified Indian buying guide under ₹10,000: G-Shock GA-2100 CasiOak, DW-5600E, Casio Duro MDV-106, Timex Expedition Scout, DWC automatics, and Argos Apollo 3 with real specs.",
    kicker: "Buying Guide · Under ₹10,000",
    updatedLabel: "Updated December 2026 · Verified Catalogue Only",
    intro:
      "Crossing ₹5,000 unlocks genuine sapphire crystals, Seiko NH35A automatic movements from Indian microbrands, 200 m dive durability, and Carbon Core Guard G-Shocks. Every model listed below is verified directly against our WatchoSpec catalogue—synthetic variants are excluded.",
    priceNotice:
      "Note: Street prices fluctuate across Amazon India, Flipkart, and brand stores, and official MRPs are shown as reference. For G-Shock GA-2100, standard black models (GA-2100-1A1 / GA-2100-1A) carry an official Casio India MRP of ₹9,195, while select colourways (such as GA-2100SB-1A, GA-2100GB-1A, and GA-2100FF-8A) carry an MRP of ₹9,995.",
    watchCards: [
      {
        slug: "g-shock-ga-2100-casioak",
        badge: "Iconic Ana-Digi · 200m",
        whyPick:
          "Carbon Core Guard strength in a remarkably wearable 11.8 mm octagonal profile with 200 m water resistance and double LED illumination.",
        officialMrpNote:
          "Official Casio India MRP: ₹9,195 (GA-2100-1A1 / 1A); ₹9,995 on select colourways",
        compareWithSlug: "g-shock-dw-5600",
      },
      {
        slug: "g-shock-dw-5600",
        badge: "Square Legend · 200m",
        whyPick:
          "The purest rectangular G-Shock tool watch with 200 m water resistance, mineral crystal, and genuine beat-it-up shock protection.",
        compareWithSlug: "g-shock-ga-2100-casioak",
      },
      {
        slug: "casio-duro-mdv-106",
        badge: "200m Quartz Diver",
        whyPick:
          "Proper 200 m water resistance, unidirectional bezel, and stainless steel construction—the classic value dive watch if your wrist handles 44.2 mm.",
        compareWithSlug: "dwc-havelock",
      },
      {
        slug: "dwc-havelock",
        badge: "Compact Sapphire Auto Diver",
        whyPick:
          "Packs a Seiko NH35A automatic movement, sapphire crystal, 200 m WR, and FKM rubber strap into a compact 38 mm × 45.5 mm steel case.",
        compareWithSlug: "casio-duro-mdv-106",
      },
      {
        slug: "dwc-everest",
        badge: "38mm Everyday Automatic",
        whyPick:
          "Clean 38 mm field/everyday proportions with a sapphire crystal, 100 m WR, and reliable Seiko NH35A automatic calibre.",
        compareWithSlug: "argos-apollo-3",
      },
      {
        slug: "dwc-vayu",
        badge: "Pilot Automatic · NH35A",
        whyPick:
          "Classic pilot numerals with BGW9 Super-LumiNova, sapphire crystal, 100 m water resistance, and 39.5 mm × 47 mm wearability.",
        compareWithSlug: "dwc-everest",
      },
      {
        slug: "argos-apollo-3",
        badge: "Indian Dress Automatic",
        whyPick:
          "A formal Indian dress automatic pairing a sunray dial with exhibition mechanical character; check official brand store for current strap/warranty tier pricing.",
        compareWithSlug: "dwc-everest",
      },
      {
        slug: "timex-expedition-scout",
        badge: "Indiglo Field Classic",
        whyPick:
          "Legible 40 mm matte field watch with Timex's bright Indiglo night-light and 50 m everyday water resistance.",
        compareWithSlug: "dwc-everest",
      },
    ],
    secondarySectionTitle: "Sub-₹5,000 Value Standouts Also Worth Considering",
    secondaryWatchCards: [
      {
        slug: "casio-f-91w",
        badge: "Digital Icon · ₹1,295 MRP",
        whyPick: "Lightweight 21 g resin classic (8.5 mm thick) if you want pure value.",
        officialMrpNote: "Official Casio India MRP: ₹1,295",
      },
      {
        slug: "casio-a158wa-vintage",
        badge: "Steel Retro · ₹1,895 MRP",
        whyPick: "Slim 8.2 mm digital classic on stainless steel bracelet.",
        officialMrpNote: "Official Casio India MRP: ₹1,895",
      },
    ],
    whoShouldBuy: [
      "Enthusiasts wanting a real automatic mechanical movement + sapphire crystal under ₹10,000 (DWC Everest II, Havelock, Vayu 3.0, or Argos Apollo 3).",
      "Active daily wearers needing certified 200 m shock-resistant toughness (G-Shock GA-2100 or DW-5600E).",
      "Larger wrists wanting a classic analog 200 m dive watch on a budget (Casio Duro MDV-106).",
    ],
    whoShouldSkip: [
      "Small wrists (under 6.2\") eyeing the Casio Duro (44.2 mm) or GA-2100 (45.4 mm)—check Pro Fit Guide first or opt for the 38 mm DWC Havelock / Everest II.",
      "Buyers demanding effortless walk-in availability everywhere for DWC microbrand models, which release in periodic website drops.",
    ],
    faqs: [
      {
        question: "Why do some GA-2100 watches list at ₹9,195 and others at ₹9,995?",
        answer:
          "Per Casio India official MRPs, standard models such as the GA-2100-1A1 and GA-2100-1A list at ₹9,195 (incl. all taxes), while special finish/colourway editions such as GA-2100SB-1A, GA-2100GB-1A, and GA-2100FF-8A carry an MRP of ₹9,995. Discounted marketplace prices fluctuate during sales.",
      },
      {
        question: "Which under-₹10,000 watch gives the best specs per rupee?",
        answer:
          "For mechanical specs on paper (Seiko NH35A + sapphire crystal + 200 m WR), the DWC Havelock 200m Diver is standout value. For zero-maintenance indestructibility, the G-Shock DW-5600E or GA-2100 leads.",
      },
    ],
  },
  {
    slug: "casio-duro-mdv-106-india-guide",
    href: "/guides/casio-duro-mdv-106-india-guide",
    title: "Casio Duro MDV-106 Buying Guide for India (Real Specs, Sizing & Alternatives)",
    seoTitle: "Casio Duro MDV-106 India Guide — Real Specs, Price & Sizing",
    description:
      "Honest India buying guide for the Casio Duro MDV-106 Marlin (MDV106-1AV): verified 44.2 mm dimensions, 200 m WR, quartz calibre, wrist-fit advice, and alternatives.",
    kicker: "Single-Model Deep Dive",
    updatedLabel: "Updated December 2026 · Real MDV106-1AV Spec Sheet",
    intro:
      "The Casio Duro MDV-106 Marlin (MDV106-1AV) earned cult status worldwide as a true 200-meter quartz diver at an accessible price. Because counterfeit listings and unrelated variant entries pollute search results online, this guide sticks strictly to the verified MDV106-1AV record—and skips synthetic Chronograph, Titanium, or Automatic Duro listings.",
    priceNotice:
      "Note: Street prices in India fluctuate heavily for the MDV-106 Marlin because official Casio India distribution largely shifted toward the MDV-107 (non-Marlin) line, making MDV-106 stock reliant on importers and third-party sellers. Recorded ₹6,995 price is an indicative reference.",
    watchCards: [
      {
        slug: "casio-duro-mdv-106",
        badge: "Verified Model · MDV106-1AV",
        whyPick:
          "Authentic Casio quartz diver featuring a 44.2 mm stainless steel case (48.5 mm lug-to-lug, 12.1 mm thick), unidirectional rotating bezel, mineral crystal, and 200 m water resistance.",
        verifiedExtras:
          "Quartz Module 2784 · 44.2 × 48.5 × 12.1 mm · 200 m (20 bar)",
        compareWithSlug: "dwc-havelock",
      },
      {
        slug: "dwc-havelock",
        badge: "Compact 38mm Alternative",
        whyPick:
          "If 44.2 mm feels too large or you want sapphire crystal + automatic NH35A movement with the same 200 m rating, DWC Havelock offers a 38 mm × 45.5 mm fit.",
        compareWithSlug: "casio-duro-mdv-106",
      },
    ],
    whoShouldBuy: [
      "Wearers with medium-to-large wrists (6.5\" / 16.5 cm and above) who want an authentic 200 m analog diver with a crisp quartz second-hand hit.",
      "Swimmers, beachgoers, and daily beaters wanting reliable 20 bar resistance without worrying about servicing a mechanical movement.",
      "Strap swappers—the 22 mm lug width pairs effortlessly with FKM rubber, NATO, and aftermarket steel bracelets.",
    ],
    whoShouldSkip: [
      "Smaller wrists (under 6.2\" / 15.8 cm)—verify the 48.5 mm lug-to-lug span in our Pro Fit Guide before ordering.",
      "Buyers expecting sapphire crystal or automatic winding at this price (it uses Mineral Glass and Casio Module 2784 quartz).",
      "Shoppers unwilling to pay import markups when MDV-106 Marlin stock dips in India; compare local MDV-107 or DWC Havelock stock instead.",
    ],
    faqs: [
      {
        question: "Is there an Automatic or Chronograph version of the Casio Duro MDV-106?",
        answer:
          "No. The genuine Casio Duro MDV-106 (MDV106-1AV) is exclusively a 3-hand analog quartz diver (Casio Module 2784 / SR626SW battery) with a date window and 200 m water resistance. Any listing claiming an 'Automatic Duro' or 'Titanium Duro' is inaccurate.",
      },
      {
        question: "Will the 44.2 mm Casio Duro look too big on my wrist?",
        answer:
          "Despite its 44.2 mm case diameter, the 48.5 mm lug-to-lug length curves downward reasonably well. As a rule of thumb, wrists 6.5 inches (16.5 cm) and up wear it comfortably; use WatchoSpec's Pro Fit Guide to check exact lug-to-lug overhang for your wrist size.",
      },
    ],
  },
  {
    slug: "argos-watches-india-guide",
    href: "/guides/argos-watches-india-guide",
    title: "Argos Watches India Guide: Apollo 3 Specs, Pricing & Honest Trade-Offs",
    seoTitle: "Argos Watches India Guide — Apollo 3 Specs, Pricing & Fit",
    description:
      "Verified buyer guide to Argos Watch Co. in India, focusing strictly on the real Apollo 3 Automatic (skipping synthetic variants), specs, wrist sizing, and microbrand comparisons.",
    kicker: "Indian Microbrand Guide",
    updatedLabel: "Updated December 2026 · Verified Apollo 3 Record",
    intro:
      "Mumbai-based Argos Watch Co. gained attention in India for bringing automatic dress watches with domed crystals and sunray dials to an approachable budget. Here we look strictly at the verified Argos Apollo 3 record in WatchoSpec's database—excluding synthetic placeholder variants—so you know what to verify before buying.",
    priceNotice:
      "Note: Street prices and official D2C prices fluctuate by edition, strap bundle, and warranty plan. Recorded ₹8,999 is our database reference; check Argos Official Store (argoswatch.in) directly for current 1-year vs lifetime warranty tier pricing (typically ₹10,490–₹15,490 depending on edition).",
    watchCards: [
      {
        slug: "argos-apollo-3",
        badge: "Verified Model · Apollo 3",
        whyPick:
          "Contemporary Indian dress automatic featuring compact lug proportions, dress-friendly slimness, and formal versatility for festive and office wear.",
        compareWithSlug: "dwc-everest",
      },
      {
        slug: "dwc-everest",
        badge: "Indian Microbrand Peer",
        whyPick:
          "If you prioritize 100 m water resistance and Seiko NH35A movement over formal dress styling, compare the Apollo 3 side-by-side with the DWC Everest II.",
        compareWithSlug: "argos-apollo-3",
      },
    ],
    whoShouldBuy: [
      "Indian buyers seeking an approachable automatic dress watch from a domestic brand for office wear, weddings, or gifting.",
      "Wearers who appreciate classic dial textures and formal leather-strap aesthetics over bulky dive bezels.",
    ],
    whoShouldSkip: [
      "Anyone needing 100 m+ swimming water resistance or screw-down crown durability—5 ATM (50 m) is meant for splashes and rain, not swimming.",
      "Buyers comparing strictly on Seiko NH35A/Miyota movement pedigree—verify the exact calibre revision and warranty terms on Argos's official site before checkout.",
    ],
    faqs: [
      {
        question: "Does Argos make an Apollo III Chronograph, Diver 200, or Titanium GMT?",
        answer:
          "No. Those listings were auto-generated catalogue noise and have been excluded from this guide. Focus only on verified official models listed directly on argoswatch.in.",
      },
      {
        question: "How does the Argos Apollo 3 fit average Indian wrists?",
        answer:
          "Formal dress proportions (around 39–40 mm diameter depending on bezel measurement) sit neatly on most 6.0\" to 7.5\" Indian wrists. Enter your wrist circumference in our Pro Fit Guide to verify lug-to-lug comfort.",
      },
    ],
  },
];

export function getGuideBySlug(slug: string): WatchGuideDefinition | null {
  return WATCH_GUIDES.find((g) => g.slug === slug) ?? null;
}

export interface HydratedGuideWatchCard {
  meta: WatchGuideCardMeta;
  watch: WatchWithRelations;
}

export async function getHydratedGuideWatches(guide: WatchGuideDefinition): Promise<{
  primary: HydratedGuideWatchCard[];
  secondary: HydratedGuideWatchCard[];
}> {
  const { watches } = await getPublishedWatches();
  const bySlug = new Map(watches.map((w) => [w.slug.toLowerCase(), w]));

  const resolveList = (list: WatchGuideCardMeta[] | undefined): HydratedGuideWatchCard[] => {
    if (!list) return [];
    const out: HydratedGuideWatchCard[] = [];
    for (const meta of list) {
      const watch = bySlug.get(meta.slug.toLowerCase());
      if (watch) {
        out.push({ meta, watch });
      }
    }
    return out;
  };

  return {
    primary: resolveList(guide.watchCards),
    secondary: resolveList(guide.secondaryWatchCards),
  };
}
