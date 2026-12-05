-- ============================================================================
-- WatchoSpec Phase 5 Migration: Editorial Awards, Watch Reviews & Daily Votes
-- Run after 0004_phase4_affiliates.sql in Supabase SQL Editor.
-- ============================================================================

-- 1. Extend site_settings for today's Daily Watch Poll selection
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS daily_poll_question text DEFAULT 'Which timepiece earns your wrist today?',
  ADD COLUMN IF NOT EXISTS daily_poll_watch_a_id uuid REFERENCES public.watches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS daily_poll_watch_b_id uuid REFERENCES public.watches(id) ON DELETE SET NULL;

-- 2. EDITORIAL AWARDS (badges like Editor's Choice + short editorial notes)
CREATE TABLE IF NOT EXISTS public.editorial_awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  watch_id uuid NOT NULL REFERENCES public.watches(id) ON DELETE CASCADE,
  badge_label text NOT NULL,
  award_year integer CHECK (award_year IS NULL OR (award_year >= 2000 AND award_year <= 2100)),
  short_note text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_editorial_awards_updated_at ON public.editorial_awards;
CREATE TRIGGER trg_editorial_awards_updated_at
  BEFORE UPDATE ON public.editorial_awards
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_editorial_awards_watch ON public.editorial_awards (watch_id);
CREATE INDEX IF NOT EXISTS idx_editorial_awards_active ON public.editorial_awards (is_active, created_at DESC);

ALTER TABLE public.editorial_awards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "editorial_awards_public_read" ON public.editorial_awards;
CREATE POLICY "editorial_awards_public_read"
  ON public.editorial_awards
  FOR SELECT
  USING (
    public.is_owner() OR (
      is_active = true AND EXISTS (
        SELECT 1 FROM public.watches w
        WHERE w.id = watch_id AND w.status = 'published'
      )
    )
  );

DROP POLICY IF EXISTS "editorial_awards_owner_manage" ON public.editorial_awards;
CREATE POLICY "editorial_awards_owner_manage"
  ON public.editorial_awards
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- 3. WATCH REVIEWS (1-5 star ratings & collector reviews; owner can hide/delete)
CREATE TABLE IF NOT EXISTS public.watch_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  watch_id uuid NOT NULL REFERENCES public.watches(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewer_name text NOT NULL DEFAULT 'Collector',
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text NOT NULL DEFAULT '',
  comment text NOT NULL,
  is_hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (watch_id, user_id)
);

DROP TRIGGER IF EXISTS trg_watch_reviews_updated_at ON public.watch_reviews;
CREATE TRIGGER trg_watch_reviews_updated_at
  BEFORE UPDATE ON public.watch_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_watch_reviews_watch ON public.watch_reviews (watch_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_watch_reviews_user ON public.watch_reviews (user_id);

ALTER TABLE public.watch_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "watch_reviews_public_read" ON public.watch_reviews;
CREATE POLICY "watch_reviews_public_read"
  ON public.watch_reviews
  FOR SELECT
  USING (
    public.is_owner()
    OR auth.uid() = user_id
    OR (
      is_hidden = false AND EXISTS (
        SELECT 1 FROM public.watches w
        WHERE w.id = watch_id AND w.status = 'published'
      )
    )
  );

DROP POLICY IF EXISTS "watch_reviews_user_insert" ON public.watch_reviews;
CREATE POLICY "watch_reviews_user_insert"
  ON public.watch_reviews
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND is_hidden = false);

DROP POLICY IF EXISTS "watch_reviews_user_update" ON public.watch_reviews;
CREATE POLICY "watch_reviews_user_update"
  ON public.watch_reviews
  FOR UPDATE
  USING (auth.uid() = user_id AND is_hidden = false)
  WITH CHECK (auth.uid() = user_id AND is_hidden = false);

DROP POLICY IF EXISTS "watch_reviews_user_delete" ON public.watch_reviews;
CREATE POLICY "watch_reviews_user_delete"
  ON public.watch_reviews
  FOR DELETE
  USING (auth.uid() = user_id OR public.is_owner());

DROP POLICY IF EXISTS "watch_reviews_owner_manage" ON public.watch_reviews;
CREATE POLICY "watch_reviews_owner_manage"
  ON public.watch_reviews
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- 4. DAILY WATCH VOTES (visitor + user votes on today's homepage poll, IST day)
CREATE TABLE IF NOT EXISTS public.daily_watch_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date),
  watch_id uuid NOT NULL REFERENCES public.watches(id) ON DELETE CASCADE,
  voter_key text NOT NULL,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (poll_date, voter_key)
);

CREATE INDEX IF NOT EXISTS idx_daily_watch_votes_poll ON public.daily_watch_votes (poll_date, watch_id);

ALTER TABLE public.daily_watch_votes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "daily_watch_votes_public_read" ON public.daily_watch_votes;
CREATE POLICY "daily_watch_votes_public_read"
  ON public.daily_watch_votes
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "daily_watch_votes_visitor_insert" ON public.daily_watch_votes;
CREATE POLICY "daily_watch_votes_visitor_insert"
  ON public.daily_watch_votes
  FOR INSERT
  WITH CHECK (
    voter_key <> ''
    AND (user_id IS NULL OR user_id = auth.uid())
  );

DROP POLICY IF EXISTS "daily_watch_votes_owner_manage" ON public.daily_watch_votes;
CREATE POLICY "daily_watch_votes_owner_manage"
  ON public.daily_watch_votes
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ============================================================================
-- EXPLICIT POSTGREST TABLE GRANTS (prevents 42501 permission denied errors)
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.editorial_awards TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.editorial_awards TO authenticated;

GRANT SELECT ON public.watch_reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.watch_reviews TO authenticated;

GRANT SELECT, INSERT ON public.daily_watch_votes TO anon, authenticated;
GRANT UPDATE, DELETE ON public.daily_watch_votes TO authenticated;
