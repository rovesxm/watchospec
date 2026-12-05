-- ============================================================================
-- WatchoSpec Feature Update: Complete Watch Filters & Live Watch Specs Cache
-- Run after 0005_phase5.sql in Supabase SQL Editor.
-- ============================================================================

-- 1. Add traditional horology gender & style/display tags to public.watches
ALTER TABLE public.watches
  ADD COLUMN IF NOT EXISTS gender text NOT NULL DEFAULT 'unisex'
    CHECK (gender IN ('men', 'women', 'unisex')),
  ADD COLUMN IF NOT EXISTS watch_styles text[] NOT NULL DEFAULT '{}'::text[];

CREATE INDEX IF NOT EXISTS idx_watches_gender ON public.watches (gender);
CREATE INDEX IF NOT EXISTS idx_watches_styles ON public.watches USING GIN (watch_styles);

-- 2. Cache table for Gemini-extracted live watch specs (/api/compare-live)
CREATE TABLE IF NOT EXISTS public.live_watch_specs_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_slug text NOT NULL UNIQUE,
  brand text NOT NULL,
  model_name text NOT NULL,
  specs_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_live_watch_specs_query ON public.live_watch_specs_cache (query_slug);

ALTER TABLE public.live_watch_specs_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "live_watch_specs_public_read" ON public.live_watch_specs_cache;
CREATE POLICY "live_watch_specs_public_read"
  ON public.live_watch_specs_cache
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "live_watch_specs_cache_insert" ON public.live_watch_specs_cache;
CREATE POLICY "live_watch_specs_cache_insert"
  ON public.live_watch_specs_cache
  FOR INSERT
  WITH CHECK (query_slug <> '');

DROP POLICY IF EXISTS "live_watch_specs_cache_update" ON public.live_watch_specs_cache;
CREATE POLICY "live_watch_specs_cache_update"
  ON public.live_watch_specs_cache
  FOR UPDATE
  USING (true)
  WITH CHECK (query_slug <> '');

-- 3. Explicit PostgREST grants so public cache lookups and writes work cleanly
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.live_watch_specs_cache TO anon, authenticated;
