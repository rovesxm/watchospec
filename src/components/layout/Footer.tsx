import Link from "next/link";
import { WatchoSpecLogo } from "@/components/WatchoSpecLogo";
import type { SiteSettings } from "@/types/database";

export function Footer({ settings }: { settings: SiteSettings }) {
  const socials = settings.social_links ?? {};

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand summary */}
          <div className="md:col-span-5 space-y-3">
            <Link
              href="/"
              prefetch={true}
              aria-label="WatchoSpec Home"
              className="inline-flex items-center focus-visible:outline-none"
            >
              <WatchoSpecLogo variant="full" size={36} />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {settings.footer_tagline}
            </p>
            <div className="pt-1 text-xs text-[var(--text-secondary)]">
              <p className="uppercase tracking-wider text-[10px] font-semibold text-[var(--text-secondary)]">
                Editorial &amp; Business Inquiries
              </p>
              <a
                href={`mailto:${settings.contact_gmail}`}
                className="mt-1 inline-block font-medium text-[var(--text-primary)] underline decoration-[var(--border-hairline)] underline-offset-4 hover:decoration-[var(--text-primary)]"
              >
                {settings.contact_gmail}
              </a>
            </div>
          </div>

          {/* Discovery */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/watches" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Watch Catalogue
                </Link>
              </li>
              <li>
                <Link href="/compare" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Compare Watches
                </Link>
              </li>
              <li>
                <Link href="/reviews" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Reviews
                </Link>
              </li>
              <li>
                <Link href="/deals" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Deals
                </Link>
              </li>
              <li>
                <Link href="/marketplace" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Marketplace
                </Link>
              </li>
              <li>
                <Link href="/brands" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Brands
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Guides */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
              WatchoSpec
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/about" prefetch={true} className="hover:text-[var(--text-primary)]">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/pro-fit" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Pro Fit Guide
                </Link>
              </li>
              <li>
                <Link href="/guides" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Buying Guides
                </Link>
              </li>
              <li>
                <Link href="/awards" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Year-End Awards
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal (Drafts) */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
              Policies
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/privacy" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Terms of Service (Draft)
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" prefetch={true} className="hover:text-[var(--text-primary)]">
                  Cookie Policy (Draft)
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/marketplace-rules"
                  prefetch={true}
                  className="hover:text-[var(--text-primary)]"
                >
                  Marketplace Rules (Draft)
                </Link>
              </li>
            </ul>

            {(socials.instagram || socials.youtube || socials.x) && (
              <div className="flex flex-wrap gap-3 pt-2 text-xs text-[var(--text-secondary)]">
                {socials.instagram && (
                  <a
                    href={socials.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[var(--text-primary)]"
                  >
                    Instagram
                  </a>
                )}
                {socials.youtube && (
                  <a
                    href={socials.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[var(--text-primary)]"
                  >
                    YouTube
                  </a>
                )}
                {socials.x && (
                  <a
                    href={socials.x}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[var(--text-primary)]"
                  >
                    X
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} WatchoSpec India. Verified specifications across authentic timepieces.
          </p>
          <p className="text-[11px] text-[var(--text-secondary)]">
            As an Amazon Associate, WatchoSpec earns from qualifying purchases.
          </p>
        </div>
      </div>
    </footer>
  );
}
