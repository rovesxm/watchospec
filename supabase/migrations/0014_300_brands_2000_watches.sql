-- ============================================================================
-- WatchoSpec Migration 0014: 300+ A-Z Brands, 2,000+ Watches, ASIN & Grants
-- Safe & idempotent: run in Supabase SQL Editor before running seed scripts.
-- ============================================================================

-- 1. Extend brands with founder, specialty, and iconic_collections metadata
ALTER TABLE public.brands
  ADD COLUMN IF NOT EXISTS founder text,
  ADD COLUMN IF NOT EXISTS specialty text,
  ADD COLUMN IF NOT EXISTS iconic_collections text[] NOT NULL DEFAULT '{}'::text[];

-- 2. Extend watches with direct product store columns
ALTER TABLE public.watches
  ADD COLUMN IF NOT EXISTS amazon_asin text,
  ADD COLUMN IF NOT EXISTS amazon_url text,
  ADD COLUMN IF NOT EXISTS flipkart_url text,
  ADD COLUMN IF NOT EXISTS gender text,
  ADD COLUMN IF NOT EXISTS watch_styles text[] NOT NULL DEFAULT '{}'::text[];

CREATE INDEX IF NOT EXISTS watches_brand_id_idx ON public.watches (brand_id);
CREATE INDEX IF NOT EXISTS watches_status_popularity_idx ON public.watches (status, popularity_score DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_watch_images_watch_sort_unique ON public.watch_images (watch_id, sort_order);

-- 3. Grant service_role & public read access so scripts and SSR never hit 42501
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

GRANT SELECT ON public.brands TO anon, authenticated;
GRANT SELECT ON public.watches TO anon, authenticated;
GRANT SELECT ON public.watch_images TO anon, authenticated;
GRANT SELECT ON public.watch_sources TO anon, authenticated;
GRANT SELECT ON public.watch_specifications TO anon, authenticated;
GRANT SELECT ON public.specoscores TO anon, authenticated;
GRANT SELECT ON public.affiliate_products TO anon, authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT SELECT ON public.marketplace_listings TO anon, authenticated;
GRANT SELECT ON public.live_watch_specs_cache TO anon, authenticated;
