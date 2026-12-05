-- ============================================================================
-- WatchoSpec Migration 0012: Phase 6 Security, RLS Audit & Production Readiness
-- Consolidates & hardens Row Level Security across all core tables and
-- storage buckets (public read for approved/published items, owner/auth write).
-- Safe & idempotent: run after 0011_visual_theme_studio.sql in Supabase SQL Editor.
-- ============================================================================

-- ============================================================================
-- 1. SITE SETTINGS (Public Read, Owner-Only Write)
-- ============================================================================
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS pro_mode_price_inr integer NOT NULL DEFAULT 49,
  ADD COLUMN IF NOT EXISTS pro_guide_settings jsonb NOT NULL DEFAULT '{
    "wrist_span_ratio": 0.31,
    "lug_to_lug_max_ratio": 0.94,
    "lug_to_lug_min_ratio": 0.72,
    "diameter_base_ratio": 0.235,
    "pro_mode_free_preview": true
  }'::jsonb,
  ADD COLUMN IF NOT EXISTS theme_studio jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read"
  ON public.site_settings
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "site_settings_owner_write" ON public.site_settings;
CREATE POLICY "site_settings_owner_write"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

REVOKE INSERT, UPDATE, DELETE ON public.site_settings FROM anon;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;

-- ============================================================================
-- 2. WATCHES, BRANDS & BRAND STORIES (Public Read Approved/Published, Owner Write)
-- ============================================================================
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "brands_public_read" ON public.brands;
CREATE POLICY "brands_public_read"
  ON public.brands
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "brands_owner_manage" ON public.brands;
CREATE POLICY "brands_owner_manage"
  ON public.brands
  FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

REVOKE INSERT, UPDATE, DELETE ON public.brands FROM anon;
GRANT SELECT ON public.brands TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.brands TO authenticated;

-- Canonical read view for brand_stories backed by public.brands
CREATE OR REPLACE VIEW public.brand_stories AS
SELECT
  id,
  name,
  slug,
  country,
  founding_year,
  story,
  official_url,
  is_featured,
  created_at,
  updated_at
FROM public.brands;

GRANT SELECT ON public.brand_stories TO anon, authenticated;

ALTER TABLE public.watches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "watches_public_read_published" ON public.watches;
CREATE POLICY "watches_public_read_published"
  ON public.watches
  FOR SELECT
  USING (
    (status = 'published' AND category <> 'smart_hybrid')
    OR public.is_owner()
  );

DROP POLICY IF EXISTS "watches_owner_manage" ON public.watches;
CREATE POLICY "watches_owner_manage"
  ON public.watches
  FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

REVOKE INSERT, UPDATE, DELETE ON public.watches FROM anon;
GRANT SELECT ON public.watches TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.watches TO authenticated;

-- ============================================================================
-- 3. LIVE COMPARE CACHE (live_watch_specs_cache + compare_cache alias view)
-- ============================================================================
ALTER TABLE public.live_watch_specs_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "live_watch_specs_public_read" ON public.live_watch_specs_cache;
CREATE POLICY "live_watch_specs_public_read"
  ON public.live_watch_specs_cache
  FOR SELECT
  USING (true);

-- Only authenticated users/owner (or server-side service_role) can write cache;
-- anonymous users cannot mutate or purge cached specs via public PostgREST.
DROP POLICY IF EXISTS "live_watch_specs_cache_insert" ON public.live_watch_specs_cache;
CREATE POLICY "live_watch_specs_cache_insert"
  ON public.live_watch_specs_cache
  FOR INSERT
  TO authenticated
  WITH CHECK (query_slug <> '' AND brand <> '' AND model_name <> '');

DROP POLICY IF EXISTS "live_watch_specs_cache_update" ON public.live_watch_specs_cache;
CREATE POLICY "live_watch_specs_cache_update"
  ON public.live_watch_specs_cache
  FOR UPDATE
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "live_watch_specs_cache_delete" ON public.live_watch_specs_cache;
CREATE POLICY "live_watch_specs_cache_delete"
  ON public.live_watch_specs_cache
  FOR DELETE
  TO authenticated
  USING (public.is_owner());

REVOKE INSERT, UPDATE, DELETE ON public.live_watch_specs_cache FROM anon;
GRANT SELECT ON public.live_watch_specs_cache TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.live_watch_specs_cache TO authenticated;

CREATE OR REPLACE VIEW public.compare_cache AS
SELECT
  id,
  query_slug,
  brand,
  model_name,
  image_url,
  specs_json,
  created_at
FROM public.live_watch_specs_cache;

GRANT SELECT ON public.compare_cache TO anon, authenticated;

-- ============================================================================
-- 4. MARKETPLACE LISTINGS (Public Read Approved Only, Authenticated/Owner Write)
-- ============================================================================
ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "marketplace_public_read" ON public.marketplace_listings;
CREATE POLICY "marketplace_public_read"
  ON public.marketplace_listings
  FOR SELECT
  USING (
    moderation_status = 'approved'
    OR public.is_owner()
    OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  );

DROP POLICY IF EXISTS "marketplace_public_insert" ON public.marketplace_listings;
DROP POLICY IF EXISTS "marketplace_auth_insert" ON public.marketplace_listings;
CREATE POLICY "marketplace_auth_insert"
  ON public.marketplace_listings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    brand <> ''
    AND model_name <> ''
    AND (user_id IS NULL OR user_id = auth.uid())
    AND (is_boosted = false OR public.is_owner())
  );

DROP POLICY IF EXISTS "marketplace_owner_update" ON public.marketplace_listings;
CREATE POLICY "marketplace_owner_update"
  ON public.marketplace_listings
  FOR UPDATE
  TO authenticated
  USING (public.is_owner() OR (auth.uid() IS NOT NULL AND auth.uid() = user_id))
  WITH CHECK (
    public.is_owner()
    OR (
      auth.uid() IS NOT NULL
      AND auth.uid() = user_id
      AND is_boosted = false
    )
  );

DROP POLICY IF EXISTS "marketplace_owner_delete" ON public.marketplace_listings;
CREATE POLICY "marketplace_owner_delete"
  ON public.marketplace_listings
  FOR DELETE
  TO authenticated
  USING (public.is_owner() OR (auth.uid() IS NOT NULL AND auth.uid() = user_id));

REVOKE INSERT, UPDATE, DELETE ON public.marketplace_listings FROM anon;
GRANT SELECT ON public.marketplace_listings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.marketplace_listings TO authenticated;

-- ============================================================================
-- 5. STORAGE BUCKET POLICIES (watchospec-media & watch-images / brand-assets)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'watchospec-media',
  'watchospec-media',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Public read access for watchospec-media" ON storage.objects;
CREATE POLICY "Public read access for watchospec-media"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'watchospec-media');

DROP POLICY IF EXISTS "Owner upload access for watchospec-media" ON storage.objects;
CREATE POLICY "Owner upload access for watchospec-media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'watchospec-media' AND public.is_owner());

DROP POLICY IF EXISTS "Owner update access for watchospec-media" ON storage.objects;
CREATE POLICY "Owner update access for watchospec-media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'watchospec-media' AND public.is_owner())
  WITH CHECK (bucket_id = 'watchospec-media' AND public.is_owner());

DROP POLICY IF EXISTS "Owner delete access for watchospec-media" ON storage.objects;
CREATE POLICY "Owner delete access for watchospec-media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'watchospec-media' AND public.is_owner());

-- ============================================================================
-- 6. EXPLICIT GRANTS FOR ANON/AUTHENTICATED READS & SERVICE_ROLE BACKEND
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON public.watch_images TO anon, authenticated;
GRANT SELECT ON public.watch_sources TO anon, authenticated;
GRANT SELECT ON public.watch_specifications TO anon, authenticated;
GRANT SELECT ON public.specoscores TO anon, authenticated;
GRANT SELECT ON public.saved_comparisons TO anon, authenticated;
GRANT SELECT ON public.affiliate_products TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.watch_images TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.watch_sources TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.watch_specifications TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.specoscores TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.saved_comparisons TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.affiliate_products TO authenticated;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
