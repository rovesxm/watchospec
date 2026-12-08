import Link from "next/link";
import { ArrowRight, Ruler } from "lucide-react";

export function ProModeSpotlight() {
  return (
    <section
      aria-label="Pro Mode Wrist Fit Spotlight"
      className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#B08D4F]/45 bg-gradient-to-r from-[#B08D4F]/12 via-[#FFFFFF] to-[#EFEAE0]/50 p-4 dark:border-[#D4B27A]/40 dark:from-[#D4B27A]/12 dark:via-[#1A2622] dark:to-[#101815] sm:flex-row sm:items-center sm:px-6 sm:py-4">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B08D4F]/40 bg-[#B08D4F]/15 text-[#B08D4F] dark:border-[#D4B27A]/40 dark:bg-[#D4B27A]/15 dark:text-[#D4B27A]">
            <Ruler className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono inline-flex items-center rounded-full bg-[var(--accent-gold)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#121A17]">
                PRO
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-gold)]">
                Pro Mode · Instant Wrist Fit
              </span>
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)] sm:text-[15px]">
              Match case diameter &amp; lug-to-lug to your exact wrist size
            </p>
          </div>
        </div>

        <Link
          href="/pro-fit"
          prefetch={true}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#B08D4F]/50 bg-[#14342B] px-5 text-xs font-semibold text-[#E4C98B] transition-opacity duration-200 hover:opacity-90 dark:border-[#D4B27A]/50 dark:bg-[#2E6B56] dark:text-[#EDE8DC] sm:w-auto"
        >
          <span>Try Pro Mode</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
      </div>
    </section>
  );
}
