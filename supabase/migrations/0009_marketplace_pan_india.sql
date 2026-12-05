-- ============================================================================
-- WatchoSpec Migration 0009: Pan-India Marketplace Coverage
-- (All 28 States, 8 Union Territories, optional City/District & Insured Shipping)
-- Run after 0008_catalogue_brands_marketplace.sql in Supabase SQL Editor.
-- ============================================================================

ALTER TABLE public.marketplace_listings
  ADD COLUMN IF NOT EXISTS state_ut text NOT NULL DEFAULT 'Delhi NCR',
  ADD COLUMN IF NOT EXISTS pan_india_shipping boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_marketplace_state_ut
  ON public.marketplace_listings (state_ut);

-- Backfill & update demo listings with State/UT and Pan-India insured shipping flags
UPDATE public.marketplace_listings SET state_ut = 'Maharashtra', city = 'Mumbai', pan_india_shipping = true WHERE id = '00000000-0000-4000-8000-000000003001';
UPDATE public.marketplace_listings SET state_ut = 'Karnataka', city = 'Bengaluru', pan_india_shipping = false WHERE id = '00000000-0000-4000-8000-000000003002';
UPDATE public.marketplace_listings SET state_ut = 'Delhi NCR', city = 'New Delhi', pan_india_shipping = true WHERE id = '00000000-0000-4000-8000-000000003003';
UPDATE public.marketplace_listings SET state_ut = 'Haryana', city = 'Gurugram', pan_india_shipping = true WHERE id = '00000000-0000-4000-8000-000000003004';
UPDATE public.marketplace_listings SET state_ut = 'Maharashtra', city = 'Pune', pan_india_shipping = true WHERE id = '00000000-0000-4000-8000-000000003005';
UPDATE public.marketplace_listings SET state_ut = 'Telangana', city = 'Hyderabad', pan_india_shipping = true WHERE id = '00000000-0000-4000-8000-000000003006';
UPDATE public.marketplace_listings SET state_ut = 'West Bengal', city = 'Kolkata', pan_india_shipping = true WHERE id = '00000000-0000-4000-8000-000000003007';
UPDATE public.marketplace_listings SET state_ut = 'Tamil Nadu', city = 'Chennai', pan_india_shipping = false WHERE id = '00000000-0000-4000-8000-000000003008';
UPDATE public.marketplace_listings SET state_ut = 'Karnataka', city = 'Bengaluru', pan_india_shipping = true WHERE id = '00000000-0000-4000-8000-000000003009';
UPDATE public.marketplace_listings SET state_ut = 'Chandigarh', city = 'Sector 17, Chandigarh', pan_india_shipping = false WHERE id = '00000000-0000-4000-8000-000000003010';
