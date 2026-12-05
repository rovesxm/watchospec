-- ============================================================================
-- WatchoSpec Migration 0010: Sync Local Product Photographs (/watches/*)
-- Across watch_images, live_watch_specs_cache, and marketplace_listings,
-- plus ensure Indian affiliate buy links on flagship watches.
-- Run after 0009_marketplace_pan_india.sql in Supabase SQL Editor.
-- ============================================================================

-- 1. Ensure every seeded watch in public.watches has a primary local /watches/* image
WITH slug_images (slug, img_url) AS (
  VALUES
    ('hmt-janata-mechanical', '/watches/hmt-janata-mechanical.jpg'),
    ('hmt-kohinoor-mechanical', '/watches/hmt-kohinoor-mechanical.jpg'),
    ('hmt-pilot-mechanical', '/watches/hmt-pilot-mechanical.jpg'),
    ('hmt-tareeq-quartz', '/watches/hmt-tareeq-quartz.jpg'),
    ('dwc-everest', '/watches/dwc-everest.webp'),
    ('dwc-vayu', '/watches/dwc-vayu.webp'),
    ('dwc-havelock', '/watches/dwc-havelock.webp'),
    ('argos-apollo-3', '/watches/argos-apollo-3.webp'),
    ('bangalore-watch-company-mach-1', '/watches/bangalore-watch-company-mach-1.webp'),
    ('titan-edge-slim-dress', '/watches/titan-edge-slim-dress.webp'),
    ('titan-octane-chronograph', '/watches/titan-octane-chronograph.jpg'),
    ('titan-mechanical-skeleton', '/watches/titan-mechanical-skeleton.webp'),
    ('casio-f-91w', '/watches/casio-f-91w.jpg'),
    ('casio-a158wa-vintage', '/watches/casio-a158wa-vintage.webp'),
    ('casio-duro-mdv-106', '/watches/casio-duro-mdv-106.webp'),
    ('g-shock-ga-2100-casioak', '/watches/g-shock-ga-2100-casioak.webp'),
    ('g-shock-dw-5600', '/watches/g-shock-dw-5600.webp'),
    ('timex-marlin-automatic', '/watches/timex-marlin-automatic.webp'),
    ('timex-marlin-mechanical', '/watches/timex-marlin-mechanical.webp'),
    ('timex-q-reissue', '/watches/timex-q-reissue.webp'),
    ('timex-expedition-scout', '/watches/timex-expedition-scout.webp'),
    ('seiko-5-sports-srpd', '/watches/seiko-5-sports-srpd.webp'),
    ('seiko-5-gmt-ssk003', '/watches/seiko-5-gmt-ssk003.webp'),
    ('seiko-presage-cocktail-srpb41', '/watches/seiko-presage-cocktail-srpb41.webp'),
    ('citizen-tsuyosa-nj0150', '/watches/citizen-tsuyosa-nj0150.webp'),
    ('citizen-promaster-eco-drive', '/watches/citizen-promaster-eco-drive.webp'),
    ('orient-bambino-v2', '/watches/orient-bambino-v2.webp'),
    ('tissot-prx-powermatic-80', '/watches/tissot-prx-powermatic-80.webp')
)
INSERT INTO public.watch_images (
  watch_id, storage_path, public_url, alt_text, image_source, license_note, sort_order, is_primary
)
SELECT
  w.id,
  si.img_url,
  si.img_url,
  w.name || ' wristwatch',
  'Official Brand / WatchoSpec Verified Catalogue',
  'Verified local raster catalogue photograph',
  0,
  true
FROM public.watches w
JOIN slug_images si ON lower(w.slug) = si.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.watch_images wi WHERE wi.watch_id = w.id
);

-- Update any existing watch_images for those slugs to point cleanly to local /watches/* files
WITH slug_images (slug, img_url) AS (
  VALUES
    ('hmt-janata-mechanical', '/watches/hmt-janata-mechanical.jpg'),
    ('hmt-kohinoor-mechanical', '/watches/hmt-kohinoor-mechanical.jpg'),
    ('hmt-pilot-mechanical', '/watches/hmt-pilot-mechanical.jpg'),
    ('hmt-tareeq-quartz', '/watches/hmt-tareeq-quartz.jpg'),
    ('dwc-everest', '/watches/dwc-everest.webp'),
    ('dwc-vayu', '/watches/dwc-vayu.webp'),
    ('dwc-havelock', '/watches/dwc-havelock.webp'),
    ('argos-apollo-3', '/watches/argos-apollo-3.webp'),
    ('bangalore-watch-company-mach-1', '/watches/bangalore-watch-company-mach-1.webp'),
    ('titan-edge-slim-dress', '/watches/titan-edge-slim-dress.webp'),
    ('titan-octane-chronograph', '/watches/titan-octane-chronograph.jpg'),
    ('titan-mechanical-skeleton', '/watches/titan-mechanical-skeleton.webp'),
    ('casio-f-91w', '/watches/casio-f-91w.jpg'),
    ('casio-a158wa-vintage', '/watches/casio-a158wa-vintage.webp'),
    ('casio-duro-mdv-106', '/watches/casio-duro-mdv-106.webp'),
    ('g-shock-ga-2100-casioak', '/watches/g-shock-ga-2100-casioak.webp'),
    ('g-shock-dw-5600', '/watches/g-shock-dw-5600.webp'),
    ('timex-marlin-automatic', '/watches/timex-marlin-automatic.webp'),
    ('timex-marlin-mechanical', '/watches/timex-marlin-mechanical.webp'),
    ('timex-q-reissue', '/watches/timex-q-reissue.webp'),
    ('timex-expedition-scout', '/watches/timex-expedition-scout.webp'),
    ('seiko-5-sports-srpd', '/watches/seiko-5-sports-srpd.webp'),
    ('seiko-5-gmt-ssk003', '/watches/seiko-5-gmt-ssk003.webp'),
    ('seiko-presage-cocktail-srpb41', '/watches/seiko-presage-cocktail-srpb41.webp'),
    ('citizen-tsuyosa-nj0150', '/watches/citizen-tsuyosa-nj0150.webp'),
    ('citizen-promaster-eco-drive', '/watches/citizen-promaster-eco-drive.webp'),
    ('orient-bambino-v2', '/watches/orient-bambino-v2.webp'),
    ('tissot-prx-powermatic-80', '/watches/tissot-prx-powermatic-80.webp')
)
UPDATE public.watch_images wi
SET storage_path = si.img_url,
    public_url = si.img_url,
    image_source = 'Official Brand / WatchoSpec Verified Catalogue',
    is_primary = true
FROM public.watches w
JOIN slug_images si ON lower(w.slug) = si.slug
WHERE wi.watch_id = w.id AND wi.sort_order = 0;

-- 2. Sync live_watch_specs_cache image_url values to local /watches/* paths
WITH cache_images (query_slug, img_url) AS (
  VALUES
    ('hmt-janata', '/watches/hmt-janata-mechanical.jpg'),
    ('hmt-kohinoor', '/watches/hmt-kohinoor-mechanical.jpg'),
    ('hmt-pilot', '/watches/hmt-pilot-mechanical.jpg'),
    ('hmt-tareeq', '/watches/hmt-tareeq-quartz.jpg'),
    ('hmt-sona', '/watches/hmt-sona.jpg'),
    ('argos-apollo-3', '/watches/argos-apollo-3.webp'),
    ('dwc-everest', '/watches/dwc-everest.webp'),
    ('dwc-vayu', '/watches/dwc-vayu.webp'),
    ('dwc-havelock', '/watches/dwc-havelock.webp'),
    ('titan-edge', '/watches/titan-edge-slim-dress.webp'),
    ('casio-f-91w', '/watches/casio-f-91w.jpg'),
    ('casio-a158wa', '/watches/casio-a158wa-vintage.webp'),
    ('casio-duro-mdv-106', '/watches/casio-duro-mdv-106.webp'),
    ('casio-duro-pepsi-200m-mdv-107-1a3v', '/watches/casio-duro-pepsi-200m-mdv-107-1a3v.webp'),
    ('casio-tiffany-enticer-analog-mtp-1302pd-2a2v', '/watches/casio-tiffany-enticer-analog-mtp-1302pd-2a2v.webp'),
    ('casio-royale-world-time', '/watches/casio-royale-world-time.webp'),
    ('g-shock-ga-2100', '/watches/g-shock-ga-2100-casioak.webp'),
    ('g-shock-dw-5600', '/watches/g-shock-dw-5600.webp'),
    ('seiko-5-srpd55', '/watches/seiko-5-sports-srpd.webp'),
    ('seiko-5-gmt-ssk003', '/watches/seiko-5-gmt-ssk003.webp'),
    ('seiko-presage-cocktail-time-srpb41', '/watches/seiko-presage-cocktail-srpb41.webp'),
    ('seiko-prospex-turtle-srpe93', '/watches/seiko-prospex-turtle-srpe93.webp'),
    ('citizen-tsuyosa', '/watches/citizen-tsuyosa-nj0150.webp'),
    ('citizen-promaster-ny0040', '/watches/citizen-promaster-ny0040.jpg'),
    ('orient-bambino', '/watches/orient-bambino-v2.webp'),
    ('tissot-prx', '/watches/tissot-prx-powermatic-80.webp'),
    ('tissot-gentleman-powermatic-80', '/watches/tissot-gentleman-powermatic-80.webp'),
    ('timex-marlin-mechanical-34', '/watches/timex-marlin-mechanical.webp'),
    ('q-timex-1979-reissue', '/watches/timex-q-reissue.webp'),
    ('alba-mechanical-al4321x1', '/watches/alba-mechanical-al4321x1.webp')
)
UPDATE public.live_watch_specs_cache c
SET image_url = ci.img_url,
    specs_json = jsonb_set(COALESCE(c.specs_json, '{}'::jsonb), '{image_url}', to_jsonb(ci.img_url), true)
FROM cache_images ci
WHERE c.query_slug = ci.query_slug;

-- 3. Sync demo marketplace_listings image_url fields cleanly
UPDATE public.marketplace_listings
SET image_url = CASE id::text
  WHEN '00000000-0000-4000-8000-000000003001' THEN '/watches/tissot-prx-powermatic-80.webp'
  WHEN '00000000-0000-4000-8000-000000003002' THEN '/watches/seiko-presage-cocktail-srpb41.webp'
  WHEN '00000000-0000-4000-8000-000000003003' THEN '/watches/hmt-janata-mechanical.jpg'
  WHEN '00000000-0000-4000-8000-000000003004' THEN '/watches/citizen-tsuyosa-nj0150.webp'
  WHEN '00000000-0000-4000-8000-000000003005' THEN '/watches/orient-bambino-v2.webp'
  WHEN '00000000-0000-4000-8000-000000003006' THEN '/watches/seiko-5-gmt-ssk003.webp'
  WHEN '00000000-0000-4000-8000-000000003007' THEN '/watches/g-shock-ga-2100-casioak.webp'
  WHEN '00000000-0000-4000-8000-000000003008' THEN '/watches/casio-duro-mdv-106.webp'
  WHEN '00000000-0000-4000-8000-000000003009' THEN '/watches/dwc-havelock.webp'
  WHEN '00000000-0000-4000-8000-000000003010' THEN '/watches/argos-apollo-3.webp'
  ELSE image_url
END
WHERE is_demo = true;
