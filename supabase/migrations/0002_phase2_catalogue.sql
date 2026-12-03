-- ============================================================================
-- WatchoSpec Phase 2 Migration: Brands, Watches, Specs, Sources, Images, Favorites
-- Run after 0001_phase1.sql in Supabase SQL Editor.
-- ============================================================================

-- ============================================================================
-- 1. BRANDS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  country text,
  founding_year integer CHECK (founding_year IS NULL OR (founding_year >= 1700 AND founding_year <= 2100)),
  logo_url text,
  logo_source text,
  logo_license_note text,
  story text,
  official_url text,
  is_featured boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_brands_updated_at ON public.brands;
CREATE TRIGGER trg_brands_updated_at
  BEFORE UPDATE ON public.brands
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_brands_slug ON public.brands (slug);
CREATE INDEX IF NOT EXISTS idx_brands_featured ON public.brands (is_featured);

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
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ============================================================================
-- 2. WATCHES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.watches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid NOT NULL REFERENCES public.brands(id) ON DELETE RESTRICT,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  model_number text,
  reference_number text,
  collection text,
  launch_year integer CHECK (launch_year IS NULL OR (launch_year >= 1900 AND launch_year <= 2100)),
  availability text NOT NULL DEFAULT 'unknown'
    CHECK (availability IN ('in_stock', 'out_of_stock', 'discontinued', 'upcoming', 'unknown')),
  category text NOT NULL DEFAULT 'everyday'
    CHECK (category IN ('dress', 'diver', 'field', 'pilot', 'chronograph', 'gmt', 'everyday', 'digital', 'smart_hybrid', 'other')),
  price_inr integer CHECK (price_inr IS NULL OR price_inr >= 0),
  original_price_inr integer CHECK (original_price_inr IS NULL OR original_price_inr >= 0),
  price_as_of date,
  movement_type text
    CHECK (movement_type IS NULL OR movement_type IN ('automatic', 'manual', 'quartz', 'solar_quartz', 'spring_drive', 'digital', 'other')),
  movement_kind text NOT NULL DEFAULT 'other'
    CHECK (movement_kind IN ('mechanical', 'quartz', 'other')),
  movement_manufacturer text,
  calibre text,
  power_reserve_hours numeric(8,2) CHECK (power_reserve_hours IS NULL OR power_reserve_hours >= 0),
  power_reserve_display text,
  case_diameter_mm numeric(5,2) CHECK (case_diameter_mm IS NULL OR case_diameter_mm > 0),
  case_thickness_mm numeric(5,2) CHECK (case_thickness_mm IS NULL OR case_thickness_mm > 0),
  lug_to_lug_mm numeric(5,2) CHECK (lug_to_lug_mm IS NULL OR lug_to_lug_mm > 0),
  lug_width_mm numeric(5,2) CHECK (lug_width_mm IS NULL OR lug_width_mm > 0),
  case_material text,
  case_material_tier text
    CHECK (case_material_tier IS NULL OR case_material_tier IN ('titanium_ceramic', 'steel_316l', 'brass_alloy_resin', 'precious_metal', 'other')),
  crystal_material text,
  crystal_tier text
    CHECK (crystal_tier IS NULL OR crystal_tier IN ('sapphire', 'hardlex_mineral', 'acrylic', 'other')),
  dial_color text,
  strap_material text,
  water_resistance_m integer CHECK (water_resistance_m IS NULL OR water_resistance_m >= 0),
  water_resistance_display text,
  lume text,
  complications text[] NOT NULL DEFAULT '{}'::text[],
  bezel text,
  clasp text,
  weight_g numeric(6,2) CHECK (weight_g IS NULL OR weight_g > 0),
  warranty_months integer CHECK (warranty_months IS NULL OR warranty_months >= 0),
  official_url text,
  last_verified_at date,
  popularity_score integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_watches_updated_at ON public.watches;
CREATE TRIGGER trg_watches_updated_at
  BEFORE UPDATE ON public.watches
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Duplicate detection constraint on brand + reference_number when supplied
CREATE UNIQUE INDEX IF NOT EXISTS idx_watches_brand_ref_unique
  ON public.watches (brand_id, lower(reference_number))
  WHERE reference_number IS NOT NULL AND reference_number <> '';

CREATE INDEX IF NOT EXISTS idx_watches_brand ON public.watches (brand_id);
CREATE INDEX IF NOT EXISTS idx_watches_status ON public.watches (status);
CREATE INDEX IF NOT EXISTS idx_watches_category ON public.watches (category);
CREATE INDEX IF NOT EXISTS idx_watches_movement_type ON public.watches (movement_type);
CREATE INDEX IF NOT EXISTS idx_watches_price ON public.watches (price_inr);
CREATE INDEX IF NOT EXISTS idx_watches_diameter ON public.watches (case_diameter_mm);
CREATE INDEX IF NOT EXISTS idx_watches_water_res ON public.watches (water_resistance_m);

ALTER TABLE public.watches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "watches_public_read_published" ON public.watches;
CREATE POLICY "watches_public_read_published"
  ON public.watches
  FOR SELECT
  USING (status = 'published' OR public.is_owner());

DROP POLICY IF EXISTS "watches_owner_manage" ON public.watches;
CREATE POLICY "watches_owner_manage"
  ON public.watches
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ============================================================================
-- 3. WATCH IMAGES (strict source + license provenance)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.watch_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  watch_id uuid NOT NULL REFERENCES public.watches(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  public_url text NOT NULL,
  alt_text text NOT NULL,
  image_source text NOT NULL,
  license_note text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_watch_images_watch ON public.watch_images (watch_id, sort_order);

ALTER TABLE public.watch_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "watch_images_public_read" ON public.watch_images;
CREATE POLICY "watch_images_public_read"
  ON public.watch_images
  FOR SELECT
  USING (
    public.is_owner() OR EXISTS (
      SELECT 1 FROM public.watches w
      WHERE w.id = watch_id AND w.status = 'published'
    )
  );

DROP POLICY IF EXISTS "watch_images_owner_manage" ON public.watch_images;
CREATE POLICY "watch_images_owner_manage"
  ON public.watch_images
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ============================================================================
-- 4. WATCH SPECIFICATIONS (per-spec provenance)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.watch_specifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  watch_id uuid NOT NULL REFERENCES public.watches(id) ON DELETE CASCADE,
  spec_group text NOT NULL CHECK (spec_group IN ('movement', 'dimensions', 'materials', 'performance', 'other')),
  spec_key text NOT NULL,
  spec_label text NOT NULL,
  spec_value text NOT NULL,
  source_name text NOT NULL,
  source_url text,
  verified_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (watch_id, spec_key)
);

DROP TRIGGER IF EXISTS trg_watch_specs_updated_at ON public.watch_specifications;
CREATE TRIGGER trg_watch_specs_updated_at
  BEFORE UPDATE ON public.watch_specifications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.watch_specifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "watch_specs_public_read" ON public.watch_specifications;
CREATE POLICY "watch_specs_public_read"
  ON public.watch_specifications
  FOR SELECT
  USING (
    public.is_owner() OR EXISTS (
      SELECT 1 FROM public.watches w
      WHERE w.id = watch_id AND w.status = 'published'
    )
  );

DROP POLICY IF EXISTS "watch_specs_owner_manage" ON public.watch_specifications;
CREATE POLICY "watch_specs_owner_manage"
  ON public.watch_specifications
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ============================================================================
-- 5. WATCH SOURCES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.watch_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  watch_id uuid NOT NULL REFERENCES public.watches(id) ON DELETE CASCADE,
  source_name text NOT NULL,
  source_url text NOT NULL,
  verified_date date NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_watch_sources_watch ON public.watch_sources (watch_id);

ALTER TABLE public.watch_sources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "watch_sources_public_read" ON public.watch_sources;
CREATE POLICY "watch_sources_public_read"
  ON public.watch_sources
  FOR SELECT
  USING (
    public.is_owner() OR EXISTS (
      SELECT 1 FROM public.watches w
      WHERE w.id = watch_id AND w.status = 'published'
    )
  );

DROP POLICY IF EXISTS "watch_sources_owner_manage" ON public.watch_sources;
CREATE POLICY "watch_sources_owner_manage"
  ON public.watch_sources
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ============================================================================
-- 6. FAVORITES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  watch_id uuid NOT NULL REFERENCES public.watches(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, watch_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON public.favorites (user_id);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "favorites_select_own" ON public.favorites;
CREATE POLICY "favorites_select_own"
  ON public.favorites
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_insert_own" ON public.favorites;
CREATE POLICY "favorites_insert_own"
  ON public.favorites
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_delete_own" ON public.favorites;
CREATE POLICY "favorites_delete_own"
  ON public.favorites
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- 7. STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('watch-images', 'watch-images', true),
  ('brand-assets', 'brand-assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public_read_watch_brand_assets" ON storage.objects;
CREATE POLICY "public_read_watch_brand_assets"
  ON storage.objects
  FOR SELECT
  USING (bucket_id IN ('watch-images', 'brand-assets'));

DROP POLICY IF EXISTS "owner_write_watch_brand_assets" ON storage.objects;
CREATE POLICY "owner_write_watch_brand_assets"
  ON storage.objects
  FOR ALL
  USING (bucket_id IN ('watch-images', 'brand-assets') AND public.is_owner())
  WITH CHECK (bucket_id IN ('watch-images', 'brand-assets') AND public.is_owner());
