import Link from "next/link";
import type { SiteSettings } from "@/types/database";

export function Footer({ settings }: { settings: SiteSettings }) {
  const socials = settings.social_links ?? {};

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[#16302B] text-[#F7F4EE]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Editorial brand summary */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="font-editorial text-2xl font-semibold tracking-tight text-[#F7F4EE]">
                WatchoSpec
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C4A05E]">
                India
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#D8D3C8]">
              {settings.footer_tagline}
            </p>
            <div className="pt-2 text-xs text-[#C8C2B5]">
              <p className="uppercase tracking-wider text-[10px] text-[#C4A05E]">
                Editorial &amp; Business Inquiries
              </p>
              <a
                href={`mailto:${settings.contact_gmail}`}
                className="mt-1 inline-block font-medium text-[#F7F4EE] underline decoration-[#C4A05E]/60 underline-offset-4 hover:decoration-[#C4A05E]"
              >
                {settings.contact_gmail}
              </a>
            </div>
          </div>

          {/* Discovery */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C4A05E]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-[#D8D3C8]">
              <li>
                <Link href="/watches" prefetch={true} className="hover:text-white">
                  Watch Catalogue
                </Link>
              </li>
              <li>
                <Link href="/compare" prefetch={true} className="hover:text-white">
                  Compare Watches
                </Link>
              </li>
              <li>
                <Link href="/reviews" prefetch={true} className="hover:text-white">
                  Reviews
                </Link>
              </li>
              <li>
                <Link href="/deals" prefetch={true} className="hover:text-white">
                  Deals
                </Link>
              </li>
              <li>
                <Link href="/marketplace" prefetch={true} className="hover:text-white">
                  Marketplace
                </Link>
              </li>
              <li>
                <Link href="/brands" prefetch={true} className="hover:text-white">
                  Brands
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Guides */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C4A05E]">
              WatchoSpec
            </h3>
            <ul className="space-y-2 text-sm text-[#D8D3C8]">
              <li>
                <Link href="/about" prefetch={true} className="hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/pro-fit" prefetch={true} className="hover:text-white">
                  Pro Fit Guide
                </Link>
              </li>
              <li>
                <Link href="/awards" prefetch={true} className="hover:text-white">
                  Year-End Awards
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal (Drafts) */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C4A05E]">
              Policies &amp; Disclosures
            </h3>
            <ul className="space-y-2 text-sm text-[#D8D3C8]">
              <li>
                <Link href="/legal/privacy" prefetch={true} className="hover:text-white">
                  Privacy Policy (Draft)
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" prefetch={true} className="hover:text-white">
                  Terms of Service (Draft)
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" prefetch={true} className="hover:text-white">
                  Cookie Policy (Draft)
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/affiliate-disclosure"
                  prefetch={true}
                  className="hover:text-white"
                >
                  Affiliate Disclosure (Draft)
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/marketplace-rules"
                  prefetch={true}
                  className="hover:text-white"
                >
                  Marketplace Rules (Draft)
                </Link>
              </li>
            </ul>

            {(socials.instagram || socials.youtube || socials.x) && (
              <div className="flex flex-wrap gap-3 pt-2 text-xs text-[#C8C2B5]">
                {socials.instagram && (
                  <a
                    href={socials.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white"
                  >
                    Instagram
                  </a>
                )}
                {socials.youtube && (
                  <a
                    href={socials.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white"
                  >
                    YouTube
                  </a>
                )}
                {socials.x && (
                  <a
                    href={socials.x}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white"
                  >
                    X
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-[#C8C2B5] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} WatchoSpec India. All specifications cite
            verified sources when published.
          </p>
          <p>
            Legal documents are published as drafts pending formal legal review.
          </p>
        </div>
      </div>
    </footer>
  );
}
