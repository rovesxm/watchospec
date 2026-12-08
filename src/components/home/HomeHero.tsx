import Link from "next/link";
import { Compass, Ruler, Scale, Store, Watch } from "lucide-react";
import { WristwatchDialWidget } from "./WristwatchDialWidget";

export function HomeHero({
  totalWatches,
  totalBrands,
}: {
  totalWatches: number;
  totalBrands: number;
}) {
  return (
    <section
      aria-label="WatchoSpec Quick Launch"
      className="min-h-[340px] sm:min-h-[380px] border-b border-[var(--border-hairline)] bg-[#0F3D2E] text-[#FAF8F5]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8">
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-[4px] border border-[#D4AF37]/40 bg-black/20 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#D4AF37]">
              {totalBrands.toLocaleString("en-IN")} Brands · {totalWatches.toLocaleString("en-IN")} Models
            </span>
            <Link
              href="/marketplace"
              prefetch={true}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#FAF8F5] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
            >
              <Store className="h-3.5 w-3.5" />
              Marketplace
            </Link>
          </div>

          <h1 className="font-editorial text-3xl leading-[1.12] font-semibold tracking-tight text-[#FAF8F5] sm:text-5xl">
            Compare Authentic Watches Across India.
          </h1>

          {/* Clean 2x2 (mobile) / 1x4 (desktop) icon action grid */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
            <Link
              href="/watches"
              prefetch={true}
              className="group flex items-center gap-2.5 rounded-[6px] border border-[#D4AF37]/50 bg-[#D4AF37] px-3.5 py-3 text-[#111315] transition-opacity duration-150 hover:opacity-95"
            >
              <Watch className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold leading-tight">
                  Watches
                </p>
                <p className="truncate font-mono text-[10px] opacity-80">
                  {totalWatches.toLocaleString("en-IN")} specs
                </p>
              </div>
            </Link>

            <Link
              href="/compare"
              prefetch={true}
              className="group flex items-center gap-2.5 rounded-[6px] border border-white/20 bg-white/10 px-3.5 py-3 text-[#FAF8F5] transition-colors hover:border-[#D4AF37]"
            >
              <Scale className="h-4 w-4 shrink-0 text-[#D4AF37]" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold leading-tight">
                  Compare Engine
                </p>
                <p className="truncate font-mono text-[10px] text-white/75">
                  Side-by-side
                </p>
              </div>
            </Link>

            <Link
              href="/brands"
              prefetch={true}
              className="group flex items-center gap-2.5 rounded-[6px] border border-white/20 bg-white/10 px-3.5 py-3 text-[#FAF8F5] transition-colors hover:border-[#D4AF37]"
            >
              <Compass className="h-4 w-4 shrink-0 text-[#D4AF37]" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold leading-tight">
                  Brands
                </p>
                <p className="truncate font-mono text-[10px] text-white/75">
                  {totalBrands} A–Z
                </p>
              </div>
            </Link>

            <Link
              href="/pro-fit"
              prefetch={true}
              className="group flex items-center gap-2.5 rounded-[6px] border border-white/20 bg-white/10 px-3.5 py-3 text-[#FAF8F5] transition-colors hover:border-[#D4AF37]"
            >
              <Ruler className="h-4 w-4 shrink-0 text-[#D4AF37]" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold leading-tight">
                  Pro Mode
                </p>
                <p className="truncate font-mono text-[10px] text-white/75">
                  Wrist fit
                </p>
              </div>
            </Link>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <WristwatchDialWidget />
        </div>
      </div>
    </section>
  );
}
