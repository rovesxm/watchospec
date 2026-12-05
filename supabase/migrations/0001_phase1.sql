-- ============================================================================
-- WatchoSpec Phase 1 Migration: Core Auth Profiles, Site Settings & RLS Base
-- Run this in Supabase SQL Editor after creating your Supabase project.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 1. PROFILES (1:1 with auth.users, strict 2-role model: 'owner' | 'user')
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text,
  avatar_url text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('owner', 'user')),
  is_suspended boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Helper function for RLS checks
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'owner'
      AND is_suspended = false
  );
$$;

-- Provision profile automatically on Supabase Auth signup.
-- NOTE: New signups ALWAYS start as 'user'. Assign the single owner email
-- explicitly below or via server bootstrap so no client can self-assign owner.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  normalized_email text := lower(trim(COALESCE(NEW.email, '')));
  assigned_role text := 'user';
BEGIN
  IF normalized_email = 'somkhandai09@gmail.com' THEN
    assigned_role := 'owner';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    normalized_email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url',
    assigned_role
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can read only their own profile; owner can read all profiles.
DROP POLICY IF EXISTS "profiles_select_own_or_owner" ON public.profiles;
CREATE POLICY "profiles_select_own_or_owner"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id OR public.is_owner());

-- Prevent users from elevating their own role or unsuspending themselves.
DROP POLICY IF EXISTS "profiles_update_own_safe" ON public.profiles;
CREATE POLICY "profiles_update_own_safe"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND is_suspended = (SELECT p.is_suspended FROM public.profiles p WHERE p.id = auth.uid())
  );

DROP POLICY IF EXISTS "profiles_owner_manage" ON public.profiles;
CREATE POLICY "profiles_owner_manage"
  ON public.profiles
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ============================================================================
-- 2. SITE_SETTINGS (singleton row id = 1)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  contact_gmail text NOT NULL DEFAULT 'somkhandai09@gmail.com',
  footer_tagline text NOT NULL DEFAULT 'Know Your Watch. Compare Smarter. Buy Better.',
  social_links jsonb NOT NULL DEFAULT '{"instagram":"","youtube":"","x":""}'::jsonb,
  festival_banner_enabled boolean NOT NULL DEFAULT false,
  festival_banner_headline text DEFAULT '',
  festival_banner_image_url text DEFAULT '',
  festival_banner_link text DEFAULT '',
  festival_accent_color text DEFAULT '#A8864A',
  specoscore_weights jsonb NOT NULL DEFAULT '{
    "movement_quality": 18,
    "crystal": 10,
    "case_and_material": 12,
    "water_resistance": 10,
    "lume": 7,
    "build_quality": 13,
    "complications": 8,
    "brand_heritage": 8,
    "value_for_money": 14
  }'::jsonb,
  pro_guide_settings jsonb NOT NULL DEFAULT '{
    "wrist_span_ratio": 0.31,
    "lug_to_lug_max_ratio": 0.94,
    "lug_to_lug_min_ratio": 0.72,
    "diameter_base_ratio": 0.235
  }'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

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
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- Explicit SQL grants so PostgREST authenticated/anon roles never hit 42501
-- when RLS policies govern row visibility.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
