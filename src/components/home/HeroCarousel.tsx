"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Scale, Store } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { WristwatchDialWidget } from "./WristwatchDialWidget";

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
      "Verified specs, INR pricing, and side-by-side comparisons from Alba to Zodiac.",
    primaryCta: { label: "Browse Watches", href: "/watches" },
    secondaryCta: { label: "Compare Engine", href: "/compare" },
    editorialNote: "Alba to Zodiac · Verified specs & India pricing.",
  },
  {
    id: "green-bar-comparison",
    kicker: "Comparison Engine",
    headline: "Compare timepieces side by side with zero guesswork.",
    description:
      "Water resistance, sapphire vs mineral, titanium vs steel, and power reserve in one clean view.",
    primaryCta: { label: "Compare Watches", href: "/compare" },
    secondaryCta: { label: "A–Z Brands", href: "/brands" },
    editorialNote: "Objective spec advantages highlighted automatically.",
  },
  {
    id: "wrist-fit-india",
    kicker: "Pro Fit & Marketplace",
    headline: "Exact wrist sizing and curated Indian listings.",
    description:
      "Match case diameter and lug-to-lug to your wrist, or browse pre-owned watches across India.",
    primaryCta: { label: "Pro Fit Guide", href: "/pro-fit" },
    secondaryCta: { label: "View Deals", href: "/deals" },
    editorialNote: "Built for Indian wrists and collectors.",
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
      className="relative min-h-[540px] sm:min-h-[580px] lg:min-h-[600px] overflow-hidden border-b border-[var(--border-hairline)] bg-[#16302B] text-[#F7F4EE]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
        <div className="min-h-[260px] sm:min-h-[300px] lg:col-span-7">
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

              {/* Obvious Mobile Quick Actions right above Live Calibre widget */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 lg:hidden">
                <Link
                  href="/compare"
                  prefetch={true}
                  className="flex items-center justify-center gap-2 rounded-[5px] border border-[#C4A05E]/55 bg-white/10 px-3 py-2.5 text-xs font-semibold text-[#F7F4EE] transition-opacity duration-150 hover:bg-white/15"
                >
                  <Scale className="h-3.5 w-3.5 text-[#C4A05E]" />
                  Compare Watches
                </Link>
                <Link
                  href="/marketplace"
                  prefetch={true}
                  className="flex items-center justify-center gap-2 rounded-[5px] border border-[#C4A05E]/55 bg-white/10 px-3 py-2.5 text-xs font-semibold text-[#F7F4EE] transition-opacity duration-150 hover:bg-white/15"
                >
                  <Store className="h-3.5 w-3.5 text-[#C4A05E]" />
                  Marketplace
                </Link>
              </div>

              <p className="pt-2 text-xs text-[#C8C2B5]">
                {slide.editorialNote}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right live analog wristwatch widget with lugs, crown, timezone selector & sweep/quartz toggle */}
        <div className="lg:col-span-5">
          <WristwatchDialWidget
            slideBadge={`0${index + 1} / 0${HERO_SLIDES.length}`}
            footerSlot={
              <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                <div className="flex items-center gap-1.5">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Go to slide ${idx + 1}`}
                      onClick={() => setIndex(idx)}
                      className={`h-1.5 w-5 origin-left rounded-full bg-[#A8864A] transition-transform transition-opacity duration-150 ease-out ${
                        idx === index
                          ? "scale-x-100 opacity-100"
                          : "scale-x-[0.4] opacity-40 hover:opacity-75"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous slide"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[#A8864A]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next slide"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[#A8864A]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
