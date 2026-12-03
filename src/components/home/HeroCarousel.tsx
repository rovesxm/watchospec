"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ButtonLink } from "@/components/ui";

interface HeroSlide {
  id: string;
  kicker: string;
  headline: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  editorialNote: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "editorial-reference",
    kicker: "India's Watch Reference · Edition 01",
    headline: "Know your watch before you spend a single rupee.",
    description:
      "Verified horological specifications, transparent source citations, and objective side-by-side comparisons tailored for Indian collectors and first-time buyers.",
    primaryCta: { label: "Browse Watch Catalogue", href: "/watches" },
    secondaryCta: { label: "Launch Compare Engine", href: "/compare" },
    editorialNote: "Every specification cites its primary source and verification date.",
  },
  {
    id: "green-bar-comparison",
    kicker: "Flagship Comparison Engine",
    headline: "Compare up to four timepieces with zero guesswork.",
    description:
      "Objective rows—water resistance, sapphire vs mineral, 316L steel vs titanium, power reserve—highlighted clearly without clutter or bias.",
    primaryCta: { label: "Compare Watches", href: "/compare" },
    secondaryCta: { label: "Explore Brands", href: "/brands" },
    editorialNote: "Ties stay neutral. Missing values never fabricate a winner.",
  },
  {
    id: "wrist-fit-india",
    kicker: "Pro Fit Guide & Trusted Classifieds",
    headline: "Proportions that fit your wrist, deals that respect facts.",
    description:
      "Calculate ideal case diameter and lug-to-lug span manually, check owner-verified retailer links in INR, and browse moderated Indian listings.",
    primaryCta: { label: "Open Pro Fit Guide", href: "/pro-guide" },
    secondaryCta: { label: "View Deals", href: "/deals" },
    editorialNote: "No fake discounts, no invented stock, no unverified claims.",
  },
];

export function HeroCarousel() {
  const [index, setIndex] = React.useState(0);
  const shouldReduceMotion = useReducedMotion();

  const slide = HERO_SLIDES[index] ?? HERO_SLIDES[0]!;

  const prevSlide = () =>
    setIndex((curr) => (curr - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () =>
    setIndex((curr) => (curr + 1) % HERO_SLIDES.length);

  return (
    <section
      aria-label="Featured WatchoSpec Highlights"
      className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[#16302B] text-[#F7F4EE]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="space-y-5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C4A05E]">
                {slide.kicker}
              </p>
              <h1 className="font-editorial text-3xl leading-[1.12] font-normal tracking-tight text-[#F7F4EE] sm:text-5xl">
                {slide.headline}
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#D8D3C8]">
                {slide.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <ButtonLink
                  href={slide.primaryCta.href}
                  variant="inverse"
                  size="lg"
                >
                  {slide.primaryCta.label}
                </ButtonLink>
                <ButtonLink
                  href={slide.secondaryCta.href}
                  variant="inverseOutline"
                  size="lg"
                >
                  {slide.secondaryCta.label}
                </ButtonLink>
              </div>
              <p className="pt-2 text-xs text-[#C8C2B5]">
                {slide.editorialNote}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right architectural dial schematic (clean vector, zero fake product photo) */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-md rounded-[6px] border border-[#C4A05E]/35 bg-[#102420] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 text-[11px] uppercase tracking-[0.16em] text-[#C4A05E]">
              <span>Editorial Specimen Frame</span>
              <span className="tabular-nums">
                0{index + 1} / 0{HERO_SLIDES.length}
              </span>
            </div>

            <div className="my-6 flex flex-col items-center justify-center py-4">
              <svg
                viewBox="0 0 220 220"
                fill="none"
                className="h-44 w-44 text-[#EFEBE3]"
                aria-hidden="true"
              >
                <circle
                  cx="110"
                  cy="110"
                  r="86"
                  stroke="#C4A05E"
                  strokeWidth="1.25"
                  opacity="0.85"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="74"
                  stroke="#F7F4EE"
                  strokeWidth="0.75"
                  strokeDasharray="2 5"
                  opacity="0.45"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="4"
                  fill="#C4A05E"
                />
                <line
                  x1="110"
                  y1="30"
                  x2="110"
                  y2="44"
                  stroke="#F7F4EE"
                  strokeWidth="1.8"
                />
                <line
                  x1="110"
                  y1="176"
                  x2="110"
                  y2="190"
                  stroke="#F7F4EE"
                  strokeWidth="1.8"
                />
                <line
                  x1="30"
                  y1="110"
                  x2="44"
                  y2="110"
                  stroke="#F7F4EE"
                  strokeWidth="1.8"
                />
                <line
                  x1="176"
                  y1="110"
                  x2="190"
                  y2="110"
                  stroke="#F7F4EE"
                  strokeWidth="1.8"
                />
                <line
                  x1="110"
                  y1="110"
                  x2="78"
                  y2="84"
                  stroke="#F7F4EE"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <line
                  x1="110"
                  y1="110"
                  x2="149"
                  y2="71"
                  stroke="#C4A05E"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <p className="mt-2 text-center text-[11px] tracking-[0.16em] uppercase text-[#C8C2B5]">
                Owner hero photography configurable in /owner
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => setIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === index
                        ? "w-6 bg-[#C4A05E]"
                        : "w-2 bg-white/30 hover:bg-white/50"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-white/20 text-[#F7F4EE] hover:border-[#C4A05E]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-white/20 text-[#F7F4EE] hover:border-[#C4A05E]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
