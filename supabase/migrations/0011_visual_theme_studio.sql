-- ============================================================================
-- WatchoSpec Migration 0011: Permanent Visual Theme, Media & Typography Studio
-- Adds theme_studio jsonb column to public.site_settings (plus storage bucket
-- watchospec-media with public read & owner write policies).
-- Run after 0010_local_images_and_affiliates.sql in Supabase SQL Editor.
-- ============================================================================

-- 1. Ensure public.site_settings exists and carries theme_studio JSONB
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1,
  contact_gmail text NOT NULL DEFAULT 'somkhandai09@gmail.com',
  footer_tagline text NOT NULL DEFAULT 'Know Your Watch. Compare Smarter. Buy Better.',
  social_links jsonb NOT NULL DEFAULT '{"instagram":"","youtube":"","x":""}'::jsonb,
  festival_banner_enabled boolean NOT NULL DEFAULT false,
  festival_banner_headline text,
  festival_banner_subtext text,
  festival_banner_image_url text,
  festival_banner_link text,
  festival_banner_overlay_opacity integer NOT NULL DEFAULT 65,
  festival_accent_color text DEFAULT '#A8864A',
  amazon_affiliate_tag text,
  flipkart_affiliate_tag text,
  specoscore_weights jsonb NOT NULL DEFAULT '{}'::jsonb,
  pro_guide_settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  pro_mode_price_inr integer NOT NULL DEFAULT 49,
  theme_studio jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS theme_studio jsonb NOT NULL DEFAULT '{}'::jsonb;

INSERT INTO public.site_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.site_settings TO authenticated;

-- 2. Create public storage bucket watchospec-media for permanent Vercel + Cloud images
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

-- Allow anyone to read uploaded site branding, banners & wallpapers
DROP POLICY IF EXISTS "Public read access for watchospec-media" ON storage.objects;
CREATE POLICY "Public read access for watchospec-media"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'watchospec-media');

-- Allow owner profile to upload, overwrite, or delete in watchospec-media
DROP POLICY IF EXISTS "Owner upload access for watchospec-media" ON storage.objects;
CREATE POLICY "Owner upload access for watchospec-media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'watchospec-media'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'owner'
    )
  );

DROP POLICY IF EXISTS "Owner update access for watchospec-media" ON storage.objects;
CREATE POLICY "Owner update access for watchospec-media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'watchospec-media'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'owner'
    )
  );

DROP POLICY IF EXISTS "Owner delete access for watchospec-media" ON storage.objects;
CREATE POLICY "Owner delete access for watchospec-media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'watchospec-media'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'owner'
    )
  );
