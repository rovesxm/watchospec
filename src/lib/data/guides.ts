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
        officialMrpNote: "Official HMT Reference MRP: ₹2,499",
        compareWithSlug: "hmt-kohinoor-mechanical",
      },
      {
        slug: "hmt-janata-mechanical",
        badge: "Classic Hand-Wound",
        whyPick:
          "Clean 35 mm vintage dress proportions housing the traditional HMT 0231 hand-wound mechanical calibre with ~42-hour power reserve.",
        officialMrpNote:
          "0231 Vintage / Secondary Note: ₹3,500 reflects vintage/secondary-market hand-wound availability rather than current official HMT automatic pricing (e.g., HMT Pilot Automatic MRP is ₹18,499).",
        compareWithSlug: "hmt-pilot-mechanical",
      },
      {
        slug: "hmt-pilot-mechanical",
        badge: "Heritage Pilot Mechanical",
        whyPick:
          "Luminous Arabic numerals on a compact 36 mm case—one of the most accessible real hand-wound mechanical watches in India.",
        officialMrpNote:
          "0231 Vintage / Secondary Note: ₹3,600 reflects vintage/secondary-market hand-wound availability rather than current official HMT automatic pricing (official HMT Pilot Automatic MRP is ₹18,499).",
        compareWithSlug: "hmt-janata-mechanical",
      },
      {
        slug: "hmt-kohinoor-mechanical",
        badge: "Sunburst Collector Pick",
        whyPick:
          "Iconic 35.5 mm cushion-adjacent vintage dress silhouette paired with HMT's hand-wound 0231 movement and stainless-steel bracelet.",
        officialMrpNote:
          "0231 Vintage / Secondary Note: ₹3,800 reflects vintage/secondary-market hand-wound availability rather than current official HMT automatic pricing (e.g., HMT Pilot Automatic MRP is ₹18,499).",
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
      "Crossing ₹5,000 unlocks genuine sapphire crystals, Seiko NH35A and Miyota 8215 automatic movements from Indian microbrands, 200 m dive durability, and Carbon Core Guard G-Shocks. Every model listed below is verified directly against our WatchoSpec catalogue—synthetic variants are excluded.",
    priceNotice:
      "Note: Street prices fluctuate across Amazon India, Flipkart, and brand stores, and official MRPs are shown as reference. For G-Shock GA-2100, standard black models (GA-2100-1A1 / GA-2100-1A) carry an official Casio India MRP of ₹9,195, while select colourways (such as GA-2100SB-1A, GA-2100GB-1A, and GA-2100FF-8A) carry an MRP of ₹9,995. DWC models (delhiwatchcompany.com) release in periodic drops and frequently show Sold Out between batches; Argos Apollo 3 tiers vary by strap and warranty.",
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
        officialMrpNote:
          "Updated Casio India MRP References: Classic DW-5600E-1V (₹5,995) vs updated DW-5600UE-1 (LED light, ₹6,495) and Tough Solar G-5600UE-1 (₹7,995).",
        compareWithSlug: "g-shock-ga-2100-casioak",
      },
      {
        slug: "casio-duro-mdv-106",
        badge: "200m Quartz Diver · 92 g",
        whyPick:
          "Proper 200 m water resistance, unidirectional bezel, Casio Module 2784 quartz accuracy, and stainless steel construction—the classic value diver if your wrist handles 44.2 mm × 48.5 mm (12.1 mm thick, 92 g).",
        officialMrpNote:
          "Stock & Variant Disclaimer: Genuine MDV-106 (Marlin logo) stock is scarce in India and mostly reliant on importers; official Casio India retail distribution focuses on the non-Marlin MDV-107.",
        verifiedExtras: "Module 2784 Quartz · 48.5 × 44.2 × 12.1 mm · 200 m WR · 92 g",
        compareWithSlug: "dwc-havelock",
      },
      {
        slug: "dwc-havelock",
        badge: "Havelock (8215) · Drop Only",
        whyPick:
          "Havelock (8215) runs a Miyota 8215 automatic inside a 38 mm × 13.3 mm case with 20 ATM water resistance and sapphire crystal (₹9,999 rubber / ₹10,999 bracelet). Note: Seiko NH35A applies specifically to the Havelock × DiveIndia edition.",
        officialMrpNote:
          "Drop-Only Disclaimer (delhiwatchcompany.com): Sold exclusively in limited drops and currently Sold Out between restocks.",
        verifiedExtras:
          "Havelock (8215): ₹9,999 rubber / ₹10,999 bracelet · Miyota 8215 · 38 × 13.3 mm · 20 ATM · Sold Out",
        compareWithSlug: "casio-duro-mdv-106",
      },
      {
        slug: "dwc-everest",
        badge: "NH35A / Everest III (8215) · Drop Only",
        whyPick:
          "Everest II uses the Seiko NH35A automatic (38 × 45.5 × 11.9 mm, 100 m), while the newer Everest III (8215) switches to a Miyota 8215 inside a compact 37 × 43 × 12.5 mm, 10 ATM steel case at ₹9,999.",
        officialMrpNote:
          "Drop-Only Disclaimer (delhiwatchcompany.com): Limited batch releases only—Everest series frequently shows Sold Out on delhiwatchcompany.com.",
        verifiedExtras:
          "Everest II: Seiko NH35A (₹8,999) · Everest III (8215): ₹9,999, Miyota 8215, 37 × 43 × 12.5 mm, 10 ATM, Sold Out",
        compareWithSlug: "argos-apollo-3",
      },
      {
        slug: "dwc-vayu",
        badge: "Pilot Auto (NH35A) · Drop Only",
        whyPick:
          "Vayu 3.0 retains the Seiko NH35A automatic alongside classic pilot numerals, BGW9 Super-LumiNova, sapphire crystal, 100 m water resistance, and 39.5 mm × 47 mm wearability.",
        officialMrpNote:
          "Drop-Only Disclaimer (delhiwatchcompany.com): Small-batch microbrand drops—check delhiwatchcompany.com for restock windows, as units sell out quickly.",
        verifiedExtras: "Seiko NH35A · 39.5 × 47 × 12.2 mm · 100 m WR",
        compareWithSlug: "dwc-everest",
      },
      {
        slug: "argos-apollo-3",
        badge: "2706 Small Seconds · Dress Auto",
        whyPick:
          "Indian dress automatic pairing a 40 mm × 50 mm stainless steel case (20 mm lugs), 2706 Automatic Small Seconds calibre (~42 hr power reserve, 21,600 bph), 5 ATM (~50 m) WR, and K1 Scratch Resistant Sapphire Coated Crystal.",
        officialMrpNote:
          "Official Tiers (argoswatch.in): From ₹9,990 (Silver Italian suede, 1-yr; ₹12,490 lifetime), ₹10,490 (Silver Jubilee bracelet, 1-yr; ₹12,990 lifetime), ₹12,490–₹15,490 for gold/rose-gold/two-tone.",
        verifiedExtras:
          "40 mm × 50 mm L2L · 20 mm lugs · 2706 Small Seconds (21,600 bph, ~42 hr) · K1 Sapphire Coated Crystal · 5 ATM (~50 m)",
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
      "Enthusiasts wanting a mechanical automatic + sapphire crystal around ₹8,999–₹10,999 (DWC Everest II/Vayu 3.0 with Seiko NH35A, DWC Havelock 8215 / Everest III 8215 with Miyota 8215, or Argos Apollo 3 at ₹9,990+).",
      "Active daily wearers needing certified 200 m shock-resistant toughness (G-Shock GA-2100 or DW-5600E).",
      "Larger wrists wanting a classic analog 200 m dive watch on a budget (Casio Duro MDV-106, 92 g).",
    ],
    whoShouldSkip: [
      "Small wrists (under 6.2\") eyeing the Casio Duro (44.2 mm / 48.5 mm L2L), GA-2100 (45.4 mm), or Argos Apollo 3 (50 mm L2L)—check Pro Fit Guide first or opt for DWC Havelock (38 mm) / Everest III (37 × 43 mm).",
      "Buyers demanding effortless walk-in availability for DWC microbrand models, which release in periodic drops on delhiwatchcompany.com and are frequently Sold Out.",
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
          "On paper, DWC's Everest II / Vayu 3.0 (Seiko NH35A, 100 m, sapphire) and Havelock 8215 / Everest III 8215 (Miyota 8215, sapphire, up to 20 ATM) offer strong hardware when drops open on delhiwatchcompany.com. For zero-maintenance indestructibility and ready stock, G-Shock DW-5600E or GA-2100 leads.",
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
          "Authentic Casio quartz diver featuring a 44.2 mm stainless steel case (48.5 mm lug-to-lug, 12.1 mm thick, 92 g), unidirectional rotating bezel, mineral crystal, and 200 m water resistance.",
        officialMrpNote:
          "India Availability Note: True MDV-106 (Marlin) stock is importer-dependent and often scarce in India; official Casio India retail distribution focuses on the non-Marlin MDV-107.",
        verifiedExtras:
          "Quartz Module 2784 · 48.5 × 44.2 × 12.1 mm · 200 m (20 bar) · 92 g",
        compareWithSlug: "dwc-havelock",
      },
      {
        slug: "dwc-havelock",
        badge: "Compact 38mm Alternative",
        whyPick:
          "If 44.2 mm feels too large or you want sapphire crystal + automatic movement with the same 200 m (20 ATM) rating, DWC Havelock (8215) measures 38 mm × 13.3 mm with Miyota 8215 (Seiko NH35A on Havelock × DiveIndia). Frequently Sold Out between drops on delhiwatchcompany.com.",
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
      "Note: Street prices and official D2C prices depend on strap/bracelet choice, finish, and warranty plan: Apollo 3 starts at ₹9,990 on Silver Italian suede (1-yr warranty; ₹12,490 lifetime), ₹10,490 on Silver Jubilee bracelet (1-yr warranty; ₹12,990 lifetime), and runs ₹12,490–₹15,490 for gold, rose-gold, and two-tone editions on argoswatch.in.",
    watchCards: [
      {
        slug: "argos-apollo-3",
        badge: "Verified Model · Apollo 3",
        whyPick:
          "Indian dress automatic featuring a 40 mm case diameter, 50 mm lug-to-lug, 20 mm lug width, 2706 Automatic Small Seconds calibre (~42 hr reserve, 21,600 bph), 5 ATM (~50 m) WR, and K1 Scratch Resistant Sapphire Coated Crystal.",
        officialMrpNote:
          "Official Pricing Tiers (argoswatch.in): ₹9,990 Silver Italian suede (1-yr; ₹12,490 lifetime) · ₹10,490 Silver Jubilee bracelet (1-yr; ₹12,990 lifetime) · ₹12,490–₹15,490 gold/rose-gold/two-tone.",
        verifiedExtras:
          "40 mm × 50 mm L2L · 20 mm lugs · 2706 Small Seconds (21,600 bph, ~42 hr) · K1 Sapphire Coated Crystal · 5 ATM (~50 m)",
        compareWithSlug: "dwc-everest",
      },
      {
        slug: "dwc-everest",
        badge: "Indian Microbrand Peer",
        whyPick:
          "If you prioritize 100 m water resistance, shorter lugs (45.5 mm on Everest II NH35A; 43 mm on Everest III 8215), and pure sapphire over formal small-seconds dress styling, compare side-by-side with DWC Everest (sold in periodic drops on delhiwatchcompany.com).",
        compareWithSlug: "argos-apollo-3",
      },
    ],
    whoShouldBuy: [
      "Indian buyers seeking an approachable automatic small-seconds dress watch from a domestic brand for office wear, weddings, or gifting.",
      "Wearers who appreciate classic dial textures and formal leather-strap or Jubilee-bracelet aesthetics over bulky dive bezels.",
    ],
    whoShouldSkip: [
      "Anyone needing 100 m+ swimming water resistance, screw-down crown durability, or solid sapphire—Apollo 3 uses a pushdown crown, 5 ATM (~50 m) WR, and K1 Scratch Resistant Sapphire Coated Crystal (not pure sapphire).",
      "Smaller wrists sensitive to 50 mm lug-to-lug—check your wrist width in our Pro Fit Guide before ordering.",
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
          "The 40 mm case pairs with a longer 50 mm lug-to-lug span and 20 mm lug width. Most 6.5\"+ Indian wrists carry it comfortably; narrower wrists should check overhang in our Pro Fit Guide first.",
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
