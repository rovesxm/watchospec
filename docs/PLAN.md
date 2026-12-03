# WatchoSpec — Architecture & Master Implementation Plan

> **Tagline:** Know Your Watch. Compare Smarter. Buy Better.  
> **Market:** India (`en-IN`, INR `₹`, IST `Asia/Kolkata`)  
> **Status:** Planning (Part D) — Awaiting approval before Phase 1 implementation.

---

## 1. System Architecture

WatchoSpec is a full-stack, server-rendered Next.js (App Router) application backed by Supabase (PostgreSQL, Auth, Storage, Row Level Security) and deployed on Vercel.

### Core Architectural Principles
1. **Server-First Rendering & Authorization:** Public catalog, editorial, brand, and comparison pages use React Server Components (RSC) with Next.js App Router for SEO, fast initial paint, and clean canonical URLs. All mutations, owner panel routes (`/owner/**`, `/api/owner/**`), and sensitive reads run server-side with strict Zod validation and Supabase session verification.
2. **Database-Enforced Security (Defense in Depth):** Every table enables PostgreSQL Row Level Security (RLS). Public queries use the anon/session-scoped Supabase client; `SUPABASE_SERVICE_ROLE_KEY` is restricted exclusively to server-side privileged operations (e.g., Razorpay webhooks in Phase 8, account deletion cleanup, verified owner-only admin operations after explicit server-side owner verification).
3. **Data Integrity & Provenance:** Every watch specification tracks its source (`source_name`, `source_url`, `verified_date`), prices track `price_as_of`, images track `source` and `license_note`, and development sample rows are isolated with `is_sample = true` for one-click removal by the owner. Missing fields render `"Not available"`.
4. **Pure Domain Logic Isolation:** Core algorithms—especially the **Green-Bar Comparison Engine**, **SpecoScore Calculator**, **Pro Guide Fit Calculator**, and **AA Contrast Validator**—live in pure TypeScript modules (`src/lib/domain/**`) with zero framework coupling and comprehensive Vitest unit tests.
5. **Lean v1 Scope:** Strictly excludes live scraping, price history charts/alerts, community/social feeds, general blogging, wrist-photo AI, drag-and-drop builders, real-time chat, or custom traffic analytics (traffic uses Vercel Analytics or Google Analytics only).

### High-Level Request Flow
- **Public Visitors:** Browser → Next.js App Router (RSC / Edge-friendly metadata) → Supabase Postgres (RLS public read policies) → Cached/ISR or dynamic SSR HTML.
- **Authenticated Users (`user`):** Supabase Auth (Email + Google OAuth via `@supabase/ssr` HTTP-only cookies) → User Dashboard, Favorites, Saved Comparisons, Daily Voting, Marketplace Listings & Inquiries.
- **Owner (`owner`):** `/owner/**` protected in three layers:
  1. Next.js `middleware.ts` checks authenticated session & redirects unauthenticated/non-owner requests.
  2. Server Component layout (`src/app/owner/layout.tsx`) re-verifies `user.email === process.env.OWNER_EMAIL` AND `profiles.role === 'owner'`.
  3. Every Server Action / Route Handler under `/owner` or `/api/owner/*` runs `requireOwner()` before touching data.

---

## 2. Folder Structure

```text
c:\Startup/
├── docs/
│   ├── PLAN.md                      # Master architecture, schema, RLS & phase plan
│   └── DESIGN_SYSTEM.md             # (Phase 1) Token & component usage reference
├── public/
│   ├── images/
│   │   └── watch-placeholder.svg    # Refined line-art silhouette ("Image pending")
│   ├── favicon.ico
│   └── robots.txt                   # Generated or static (blocks /owner, /dashboard)
├── src/
│   ├── app/
│   │   ├── (public)/                # Public storefront layout (Header, Footer, Compare Tray)
│   │   │   ├── page.tsx             # Homepage
│   │   │   ├── watches/             # Catalogue & [slug] detail page (Phase 2)
│   │   │   ├── compare/             # Comparison engine & shareable URLs (Phase 3)
│   │   │   ├── deals/               # Affiliate deals (Phase 4)
│   │   │   ├── reviews/             # Editorial watch reviews (Phase 5)
│   │   │   ├── awards/              # Year-End Awards (Phase 5)
│   │   │   ├── brands/              # Brand stories & catalogues (Phase 2/5)
│   │   │   ├── pro-guide/           # Manual wrist fit calculator (Phase 6)
│   │   │   ├── finder/              # Watch Finder Quiz (Phase 6)
│   │   │   ├── marketplace/         # Buy/Sell/Rent classifieds (Phase 7)
│   │   │   └── legal/               # Draft Privacy, Terms, Cookies, Affiliate, Rules
│   │   ├── (auth)/                  # Login, Register, Forgot/Reset Password, Verify
│   │   ├── dashboard/               # Authenticated User Dashboard (noindex)
│   │   ├── owner/                   # Private Owner Admin Panel (noindex, server-guarded)
│   │   │   ├── layout.tsx           # Sidebar shell + requireOwner() guard
│   │   │   ├── page.tsx             # Business counts overview
│   │   │   ├── watches/             # Phase 2: CRUD + CSV import/export
│   │   │   ├── brands/              # Phase 2/5: Brand CRUD
│   │   │   ├── affiliates/          # Phase 4: Affiliate links & deals
│   │   │   ├── editorial/           # Phase 5: Reviews, Awards, Hero Slides, Voting
│   │   │   ├── marketplace/         # Phase 7: Listing moderation & reports
│   │   │   ├── boosts/              # Phase 8: Packages & Razorpay orders
│   │   │   └── settings/            # Contact Gmail, social links, Festival Banner, weights
│   │   ├── api/
│   │   │   ├── auth/                # Callback, account export/deletion
│   │   │   ├── owner/               # Protected owner API endpoints
│   │   │   ├── affiliate/click/     # Phase 4 click counter + redirect
│   │   │   └── webhooks/razorpay/   # Phase 8 signed webhook handler
│   │   ├── layout.tsx               # Root layout: fonts, ThemeProvider, metadata
│   │   ├── not-found.tsx            # Custom editorial 404
│   │   └── sitemap.ts               # Public routes only
│   ├── components/
│   │   ├── ui/                      # Design system primitives (Button, Input, Select, Badge,
│   │   │                            # Card, Modal, Drawer, Table, Tabs, Toast, Skeleton, etc.)
│   │   ├── layout/                  # Navbar, MobileMenu, Footer, CompareTray, ThemeToggle
│   │   ├── home/                    # HeroCarousel, AwardsFlashcards, FestivalBanner, teasers
│   │   ├── watches/                 # WatchCard, WatchFilters, WatchPlaceholder
│   │   ├── compare/                 # ComparisonTable, GreenBarCell (Phase 3)
│   │   └── owner/                   # AdminSidebar, DataTable, MetricCard
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts            # Browser Supabase client
│   │   │   ├── server.ts            # Server Component / Action Supabase client
│   │   │   ├── admin.ts             # Service-role client (server-only, never imported in client)
│   │   │   └── middleware.ts        # Session refresh & route protection
│   │   ├── auth/
│   │   │   └── guards.ts            # getCurrentUser(), requireAuth(), requireOwner()
│   │   ├── domain/                  # Pure business logic (unit-tested)
│   │   │   ├── comparison.ts        # Green-Bar rules (Phase 3)
│   │   │   ├── specoscore.ts        # SpecoScore weighted computation (Phase 3)
│   │   │   ├── pro-guide.ts         # Wrist-to-case fit formula (Phase 6)
│   │   │   ├── contrast.ts          # WCAG AA contrast checker & auto-adjuster
│   │   │   └── format.ts            # INR en-IN formatting, IST dates, unit conversions
│   │   ├── validation/              # Zod schemas per domain
│   │   └── data/                    # Indian states & cities dataset (Phase 7)
│   └── types/
│       └── database.ts              # Generated Supabase TypeScript types
├── supabase/
│   ├── migrations/                  # Ordered SQL migrations + RLS policies
│   ├── seed.sql                     # Sample development seed (is_sample = true)
│   └── tests/                       # pgTAP / Vitest RLS verification tests
├── tests/
│   ├── unit/                        # Domain logic unit tests
│   └── e2e/                         # Playwright responsive & flow tests
├── next.config.ts
├── tsconfig.json                    # strict: true
└── package.json
```

---

## 3. Database Schema (Phases 1–2 Detailed + Full Roadmap Map)

All primary keys use `uuid DEFAULT gen_random_uuid()`. All tables include `created_at timestamptz DEFAULT now()` and `updated_at timestamptz DEFAULT now()` managed via a shared `set_updated_at()` trigger.

### Phase 1 Tables

#### 1. `profiles`
Stores public-safe user metadata and application role (`owner` or `user`). Linked 1:1 to `auth.users(id)` with `ON DELETE CASCADE`.
- `id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `email text NOT NULL UNIQUE`
- `full_name text`
- `avatar_url text`
- `role text NOT NULL DEFAULT 'user' CHECK (role IN ('owner', 'user'))`
- `is_suspended boolean NOT NULL DEFAULT false`
- `created_at timestamptz NOT NULL DEFAULT now()`
- `updated_at timestamptz NOT NULL DEFAULT now()`

#### 2. `site_settings`
Singleton configuration row (`id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1)`) editable only by the owner.
- `id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1)`
- `contact_gmail text NOT NULL DEFAULT ''`
- `footer_tagline text NOT NULL DEFAULT 'Know Your Watch. Compare Smarter. Buy Better.'`
- `social_links jsonb NOT NULL DEFAULT '{}'::jsonb` *(e.g., instagram, youtube, x)*
- `festival_banner_enabled boolean NOT NULL DEFAULT false`
- `festival_banner_headline text`
- `festival_banner_image_url text`
- `festival_banner_link text`
- `festival_accent_color text` *(validated against WCAG AA contrast before saving)*
- `specoscore_weights jsonb NOT NULL` *(default weights summing to 100 across the 9 SpecoScore categories)*
- `pro_guide_settings jsonb NOT NULL` *(configurable wrist-to-case/lug-to-lug formula constants)*
- `pro_mode_price_inr integer NOT NULL DEFAULT 49 CHECK (pro_mode_price_inr >= 0)` *(one-time Pro Mode price in INR, editable in `/owner/settings`)*
- `updated_at timestamptz NOT NULL DEFAULT now()`

---

### Phase 2 Tables

#### 3. `brands`
Watch manufacturers and heritage houses.
- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `name text NOT NULL UNIQUE`
- `slug text NOT NULL UNIQUE`
- `country text`
- `founding_year integer CHECK (founding_year IS NULL OR (founding_year >= 1700 AND founding_year <= 2100))`
- `logo_url text`
- `logo_source text`
- `logo_license_note text`
- `story text` *(editorial history, owner-entered, never invented)*
- `official_url text`
- `is_featured boolean NOT NULL DEFAULT false`
- `is_sample boolean NOT NULL DEFAULT false`
- `created_at`, `updated_at`

#### 4. `watches`
Core watch catalogue record with structured filterable/comparable columns. Nullable spec fields explicitly represent `"Not available"` in the UI.
- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `brand_id uuid NOT NULL REFERENCES brands(id) ON DELETE RESTRICT`
- `name text NOT NULL`
- `slug text NOT NULL UNIQUE`
- `model_number text`
- `reference_number text`
- `collection text`
- `launch_year integer`
- `availability text NOT NULL DEFAULT 'unknown' CHECK (availability IN ('in_stock', 'out_of_stock', 'discontinued', 'upcoming', 'unknown'))`
- `category text NOT NULL CHECK (category IN ('dress', 'diver', 'field', 'pilot', 'chronograph', 'gmt', 'everyday', 'digital', 'smart_hybrid', 'other'))`
- `price_inr integer CHECK (price_inr IS NULL OR price_inr >= 0)`
- `original_price_inr integer CHECK (original_price_inr IS NULL OR original_price_inr >= 0)`
- `price_as_of date`
- `movement_type text CHECK (movement_type IN ('automatic', 'manual', 'quartz', 'solar_quartz', 'spring_drive', 'digital', 'other'))`
- `movement_kind text GENERATED ALWAYS AS (...) STORED` *(or explicit `'mechanical' | 'quartz' | 'other'` column for Green-Bar Power Reserve/Battery comparison)*
- `movement_manufacturer text`
- `calibre text`
- `power_reserve_hours numeric(8,2)` *(mechanical power reserve in hours, OR normalized battery life in hours for quartz)*
- `power_reserve_display text` *(e.g. "41 hours" or "3 years")*
- `case_diameter_mm numeric(5,2)`
- `case_thickness_mm numeric(5,2)`
- `lug_to_lug_mm numeric(5,2)`
- `lug_width_mm numeric(5,2)`
- `case_material text`
- `case_material_tier text CHECK (case_material_tier IN ('titanium_ceramic', 'steel_316l', 'brass_alloy_resin', 'precious_metal', 'other'))`
- `crystal_material text`
- `crystal_tier text CHECK (crystal_tier IN ('sapphire', 'hardlex_mineral', 'acrylic', 'other'))`
- `dial_color text`
- `strap_material text`
- `water_resistance_m integer CHECK (water_resistance_m IS NULL OR water_resistance_m >= 0)`
- `water_resistance_display text` *(original value, e.g. "10 ATM" or "100 m")*
- `lume text`
- `complications text[]`
- `bezel text`
- `clasp text`
- `weight_g numeric(6,2)`
- `warranty_months integer CHECK (warranty_months IS NULL OR warranty_months >= 0)`
- `official_url text`
- `last_verified_at date`
- `popularity_score integer NOT NULL DEFAULT 0`
- `status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived'))`
- `is_sample boolean NOT NULL DEFAULT false`
- `created_at`, `updated_at`
- **Indexes & Constraints:**
  - Unique partial index on `(brand_id, lower(reference_number)) WHERE reference_number IS NOT NULL` (powers CSV duplicate detection alongside slug/model_number checks).
  - Indexes on `brand_id`, `status`, `category`, `movement_type`, `price_inr`, `water_resistance_m`, `case_diameter_mm`.

#### 5. `watch_images`
Stores watch photography with strict provenance/licensing metadata (A4).
- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `watch_id uuid NOT NULL REFERENCES watches(id) ON DELETE CASCADE`
- `storage_path text NOT NULL`
- `public_url text NOT NULL`
- `alt_text text NOT NULL`
- `image_source text NOT NULL` *(e.g., "Owner studio upload", "Seiko India Press Kit")*
- `license_note text NOT NULL`
- `sort_order integer NOT NULL DEFAULT 0`
- `is_primary boolean NOT NULL DEFAULT false`
- `created_at`

#### 6. `watch_specifications`
Per-specification provenance rows (value + source + verified date, satisfying A3 and B18).
- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `watch_id uuid NOT NULL REFERENCES watches(id) ON DELETE CASCADE`
- `spec_group text NOT NULL CHECK (spec_group IN ('movement', 'dimensions', 'materials', 'performance', 'other'))`
- `spec_key text NOT NULL`
- `spec_label text NOT NULL`
- `spec_value text NOT NULL`
- `source_name text NOT NULL`
- `source_url text`
- `verified_date date NOT NULL`
- `created_at`, `updated_at`
- `UNIQUE (watch_id, spec_key)`

#### 7. `watch_sources`
Watch-level reference sources for quick verification in the detail view and owner panel.
- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `watch_id uuid NOT NULL REFERENCES watches(id) ON DELETE CASCADE`
- `source_name text NOT NULL`
- `source_url text NOT NULL`
- `verified_date date NOT NULL`
- `notes text`
- `created_at`

#### 8. `favorites`
User bookmarked watches.
- `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `watch_id uuid NOT NULL REFERENCES watches(id) ON DELETE CASCADE`
- `created_at`
- `UNIQUE (user_id, watch_id)`

---

### Roadmap Tables (Phases 3–8 Preview)
- **Phase 3:** `specoscores` (9 category subscores, total, `is_incomplete`, `owner_override`, explanation), `saved_comparisons` (watch IDs array 2–4, share slug, `user_id`, `is_trending`).
- **Phase 4:** `affiliate_products` (unique per watch+retailer or product key, `affiliate_url`, `price_inr`, `original_price_inr`, `price_as_of`, `availability`, `is_deal`, `is_featured`), `affiliate_clicks` (`product_id`, `clicked_at`, `referrer`).
- **Phase 5:** `reviews`, `awards`, `award_categories`, `voting_competitions`, `votes` (`UNIQUE (competition_id, user_id, vote_date_ist)`), `hero_slides`.
- **Phase 7:** `marketplace_listings`, `listing_images`, `listing_reports`, `listing_inquiries`.
- **Phase 8:** `boost_packages`, `boost_orders`, `pro_mode_purchases` (or `payment_transactions` with `purpose = 'boost' | 'pro_mode'`, `UNIQUE (gateway_payment_id)`).

---

## 4. Auth & Role Approach

1. **Authentication Providers (Supabase Auth):**
   - Email + Password (with email verification & password reset flow).
   - Google OAuth (configured in Supabase Auth + Google Cloud Console).
2. **Profile Provisioning:**
   - A PostgreSQL trigger (`on_auth_user_created`) inserts a row into `public.profiles` with `role = 'user'` by default.
   - If the authenticated email matches `OWNER_EMAIL` (configured in environment variables), server-side `syncOwnerRole()` or an initial seed/bootstrap verifies and sets `role = 'owner'` for that single email only.
3. **Strict Two-Role Enforcement (`owner` | `user`):**
   - **Never trust client claims or hidden routes.**
   - `src/lib/auth/guards.ts` exports `requireOwner()`:
     - Reads the verified user via `supabase.auth.getUser()` (never `getSession()` alone, as `getUser()` validates the JWT with Supabase Auth).
     - Checks `user.email?.toLowerCase() === process.env.OWNER_EMAIL?.toLowerCase()`.
     - Queries `profiles` for `role === 'owner'` and `is_suspended === false`.
     - If any check fails, returns HTTP `403` (for API routes) or redirects/renders 404/403 (for `/owner` pages).
4. **DPDP Act-Aware Account Lifecycle:**
   - Users can edit their display name, export a JSON bundle of their personal data (`profile`, `favorites`, `saved_comparisons`, `votes`, `marketplace_listings`, `listing_inquiries`), and permanently delete their account via a server route that uses the service-role client after re-verifying the active session.

---

## 5. Row Level Security (RLS) Strategy

RLS is **enabled on every table** (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`). Default deny applies whenever no policy matches.

### Helper SQL Function
```sql
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'owner'
      AND is_suspended = false
  );
$$;
```

### Phase 1–2 Policies
| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
|---|---|---|---|---|
| `profiles` | Self (`auth.uid() = id`) or `is_owner()` *(public seller display uses a restricted view/column selection in Phase 7)* | Trigger only (`auth.uid() = id` blocked from setting `role = 'owner'`) | Self (`auth.uid() = id`) via safe column update or RPC; `role` & `is_suspended` immutable by user | `is_owner()` or server-side account deletion |
| `site_settings` | Public (`true`) for non-sensitive site config | `is_owner()` | `is_owner()` | Denied |
| `brands` | Public (`true`) | `is_owner()` | `is_owner()` | `is_owner()` |
| `watches` | Public where `status = 'published'`, OR `is_owner()` | `is_owner()` | `is_owner()` | `is_owner()` |
| `watch_images` | Public where parent watch is `'published'`, OR `is_owner()` | `is_owner()` | `is_owner()` | `is_owner()` |
| `watch_specifications` | Public where parent watch is `'published'`, OR `is_owner()` | `is_owner()` | `is_owner()` | `is_owner()` |
| `watch_sources` | Public where parent watch is `'published'`, OR `is_owner()` | `is_owner()` | `is_owner()` | `is_owner()` |
| `favorites` | `auth.uid() = user_id` | `auth.uid() = user_id` | Denied | `auth.uid() = user_id` |

### Storage Buckets & Upload Security
- Buckets: `watch-images` (public read, owner-only write/delete), `brand-assets` (public read, owner-only write/delete), `marketplace-images` (Phase 7: public read for approved listings, authenticated user upload scoped to `{user_id}/`).
- Upload validation on server: max 5 MB, allowlist MIME + magic-byte check (`image/jpeg`, `image/png`, `image/webp`, `image/avif`), filename sanitization.

---

## 6. Proposed Pro Guide Fit Formula (for Phase 6 Approval)

To ensure transparent, non-dogmatic fit guidance (B7):
- Convert wrist circumference `W` to millimeters (`W_mm = inches * 25.4` or `cm * 10`).
- Estimate flat wrist top width (empirical anthropometric ratio for cylindrical/oval wrists):  
  $$\text{wrist\_span\_mm} = W_{\text{mm}} \times 0.31$$
  *(Configurable in `site_settings.pro_guide_settings` as `wrist_span_ratio`, default `0.31`, e.g., a 16.5 cm / 165 mm wrist has an approximate ~51 mm flat top span).*
- **Recommended Lug-to-Lug Max:** $\text{lug\_to\_lug\_max} = \text{wrist\_span\_mm} \times 0.94$ (prevents lug overhang); **Min:** $\text{wrist\_span\_mm} \times 0.72$.
- **Recommended Case Diameter Range:** derived from style modifier around base ratio (`base_ratio = 0.235`):
  - Dress / Classic: `[-2 mm, +0 mm]` relative to base
  - Everyday / Field / GMT: `[-1 mm, +2 mm]`
  - Diver / Chronograph / Tool: `[+0 mm, +4 mm]`
- Output clearly notes that dial bezel-to-case ratio, lug curvature, and personal preference affect fit, and queries real `published` watches matching budget, style, and computed ranges.
- **Pro Mode Pricing (Owner-Configurable):** Pro Mode is priced at **₹49 (one-time)** by default, stored in `site_settings.pro_mode_price_inr`, and editable directly from the `/owner` panel (with Razorpay server-side verification integrated in Phase 8 alongside boosts).

---

## 7. Risk List & Mitigations

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| 1 | **Privilege escalation to `owner`** | Critical | `profiles.role` cannot be updated by users via RLS; `requireOwner()` checks both `OWNER_EMAIL` env var and `profiles.role === 'owner'` server-side on every request. |
| 2 | **Unverified or fabricated watch specs/prices** | High (Trust) | Enforce `source_name` + `verified_date` in schema/forms, show `"Not available"` for nulls, display `"as of [date]"` on all prices, isolate dev rows with `is_sample = true`. |
| 3 | **Green-Bar comparison edge-case bugs** | Medium | Implement comparison rules as a pure, stateless TypeScript function with exhaustive Vitest unit tests covering ties, missing values, ATM↔m conversions, movement-kind mismatch, and price dominance. |
| 4 | **CSV bulk import duplicates or malformed rows** | Medium | Parse with Zod row validation, normalize brand + reference/model numbers, dry-run duplicate check against existing DB & intra-CSV rows before committing, return actionable error report. |
| 5 | **Festival accent color breaks WCAG AA contrast** | Medium | Implement programmatic relative-luminance contrast checker (`>= 4.5:1` for text/icons, `>= 3:1` for UI controls) in both light and dark modes; reject or auto-darken/lighten invalid owner hex inputs. |
| 6 | **RLS leaks on marketplace / inquiries (Phase 7)** | High | Test every RLS policy with automated multi-user tests proving User B cannot read User A's inquiries or edit/delete User A's listings. |
| 7 | **Razorpay webhook replay or client spoofing (Phase 8)** | Critical | Never activate boosts from client callbacks. Verify HMAC-SHA256 webhook & payment signatures server-side; enforce `UNIQUE (gateway_payment_id)` on `payment_transactions`. |
| 8 | **PowerShell execution policy on local Windows dev** | Low | Document using `npm.cmd` / `pnpm.cmd` or signed scripts if `.ps1` shims are blocked locally. |

---

## 8. Phase 1 Definition of Done Checklist

Phase 1 ("Foundation and design") is complete only when every item below is verified:
- [ ] Next.js App Router (TypeScript strict) + Tailwind CSS + Framer Motion + Zod initialized and building cleanly.
- [ ] Supabase project connected; Phase 1 migrations (`profiles`, `site_settings`, auth trigger, `is_owner()`, RLS policies) applied and verified.
- [ ] Email + Google OAuth login, signup, email verification, password reset, logout, and basic account page working end-to-end.
- [ ] `owner` vs `user` role enforced server-side; `/owner` and `/api/owner/*` reject unauthenticated users and non-owner accounts with redirect/403.
- [ ] Chosen design system implemented as CSS variables + Tailwind theme tokens for both **Light** and **Dark** themes, meeting WCAG AA contrast.
- [ ] Reusable UI component library built and themed (`Button`, `Input`, `Select`, `Badge`, `Card`, `Modal`, `Drawer`, `Table`, `Tabs`, `Toast`, `Alert`, `Skeleton`, `EmptyState`, `ErrorState`, `Breadcrumb`, `Pagination`, `WatchPlaceholder`).
- [ ] Fixed primary navigation (Home, Watches, Compare, Reviews, Deals, Marketplace, Brands) + Search bar trigger, Compare tray indicator, Favorites link, Account menu, Light/Dark theme switcher, and responsive mobile drawer.
- [ ] Homepage structural shell with editorial layout sections (Hero carousel, Year-End Awards flashcard showcase, Trending Comparisons, Daily Vote, Pro Guide teaser, Marketplace highlights, Featured Brands, Latest Reviews, Footer with owner Gmail from `site_settings` and legal draft pages).
- [ ] Owner Admin Panel (`/owner`) shell with dense sidebar navigation, overview metric cards (real DB counts), and Site Settings page (contact Gmail, social links, footer tagline).
- [ ] `noindex` + `robots.txt` + `sitemap.ts` excluding `/owner` and `/dashboard`.
- [ ] `npm run build`, `npm run lint`, and `tsc --noEmit` pass with zero errors; pages inspected visually at desktop, tablet, and mobile widths with zero console errors and screenshots captured.
