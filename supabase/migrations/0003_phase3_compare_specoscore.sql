-- ============================================================================
-- WatchoSpec Phase 3 Migration: SpecoScores, Saved Comparisons & Pro Mode Price
-- Run after 0002_phase2_catalogue.sql in Supabase SQL Editor.
-- ============================================================================

-- Add owner-configurable one-time Pro Mode price (default ₹49) to site_settings
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS pro_mode_price_inr integer NOT NULL DEFAULT 49
  CHECK (pro_mode_price_inr >= 0);

-- ============================================================================
-- 1. SPECOSCORES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.specoscores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  watch_id uuid NOT NULL UNIQUE REFERENCES public.watches(id) ON DELETE CASCADE,
  movement_quality integer CHECK (movement_quality IS NULL OR (movement_quality >= 0 AND movement_quality <= 100)),
  crystal integer CHECK (crystal IS NULL OR (crystal >= 0 AND crystal <= 100)),
  case_and_material integer CHECK (case_and_material IS NULL OR (case_and_material >= 0 AND case_and_material <= 100)),
  water_resistance integer CHECK (water_resistance IS NULL OR (water_resistance >= 0 AND water_resistance <= 100)),
  lume integer CHECK (lume IS NULL OR (lume >= 0 AND lume <= 100)),
  build_quality integer CHECK (build_quality IS NULL OR (build_quality >= 0 AND build_quality <= 100)),
  complications integer CHECK (complications IS NULL OR (complications >= 0 AND complications <= 100)),
  brand_heritage integer CHECK (brand_heritage IS NULL OR (brand_heritage >= 0 AND brand_heritage <= 100)),
  value_for_money integer CHECK (value_for_money IS NULL OR (value_for_money >= 0 AND value_for_money <= 100)),
  computed_score numeric(5,2) CHECK (computed_score IS NULL OR (computed_score >= 0 AND computed_score <= 100)),
  is_incomplete boolean NOT NULL DEFAULT true,
  owner_override_score numeric(5,2) CHECK (owner_override_score IS NULL OR (owner_override_score >= 0 AND owner_override_score <= 100)),
  explanation text,
  methodology_version text NOT NULL DEFAULT 'v1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_specoscores_updated_at ON public.specoscores;
CREATE TRIGGER trg_specoscores_updated_at
  BEFORE UPDATE ON public.specoscores
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.specoscores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "specoscores_public_read" ON public.specoscores;
CREATE POLICY "specoscores_public_read"
  ON public.specoscores
  FOR SELECT
  USING (
    public.is_owner() OR EXISTS (
      SELECT 1 FROM public.watches w
      WHERE w.id = watch_id AND w.status = 'published'
    )
  );

DROP POLICY IF EXISTS "specoscores_owner_manage" ON public.specoscores;
CREATE POLICY "specoscores_owner_manage"
  ON public.specoscores
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ============================================================================
-- 2. SAVED COMPARISONS & TRENDING COMPARISONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.saved_comparisons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text,
  share_slug text NOT NULL UNIQUE,
  watch_ids uuid[] NOT NULL CHECK (cardinality(watch_ids) >= 2 AND cardinality(watch_ids) <= 4),
  is_trending boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_saved_comparisons_updated_at ON public.saved_comparisons;
CREATE TRIGGER trg_saved_comparisons_updated_at
  BEFORE UPDATE ON public.saved_comparisons
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_saved_comparisons_user ON public.saved_comparisons (user_id);
CREATE INDEX IF NOT EXISTS idx_saved_comparisons_trending ON public.saved_comparisons (is_trending);

ALTER TABLE public.saved_comparisons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "saved_comparisons_read" ON public.saved_comparisons;
CREATE POLICY "saved_comparisons_read"
  ON public.saved_comparisons
  FOR SELECT
  USING (
    is_trending = true
    OR auth.uid() = user_id
    OR public.is_owner()
  );

DROP POLICY IF EXISTS "saved_comparisons_user_insert" ON public.saved_comparisons;
CREATE POLICY "saved_comparisons_user_insert"
  ON public.saved_comparisons
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND is_trending = false
    AND is_sample = false
  );

DROP POLICY IF EXISTS "saved_comparisons_user_delete" ON public.saved_comparisons;
CREATE POLICY "saved_comparisons_user_delete"
  ON public.saved_comparisons
  FOR DELETE
  USING (auth.uid() = user_id OR public.is_owner());

DROP POLICY IF EXISTS "saved_comparisons_owner_manage" ON public.saved_comparisons;
CREATE POLICY "saved_comparisons_owner_manage"
  ON public.saved_comparisons
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());
