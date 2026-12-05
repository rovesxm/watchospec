-- ============================================================================
-- WatchoSpec Migration 0008: Expanded Catalogue (28 Watches), Brand Stories,
-- Live Compare image_url, and Pre-Owned Buy/Sell/Rent Marketplace
-- Run after 0007_cache_cleanup_and_seed.sql in Supabase SQL Editor.
-- ============================================================================

-- 1. Ensure watches has gender & watch_styles, and live cache has image_url
ALTER TABLE public.watches
  ADD COLUMN IF NOT EXISTS gender text NOT NULL DEFAULT 'unisex'
    CHECK (gender IN ('men', 'women', 'unisex')),
  ADD COLUMN IF NOT EXISTS watch_styles text[] NOT NULL DEFAULT '{}'::text[];

ALTER TABLE public.live_watch_specs_cache
  ADD COLUMN IF NOT EXISTS image_url text;

-- 2. Upsert 14 Heritage & Contemporary Watch Brands (no duplicates)
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('HMT', 'hmt', 'India', 1961, 'Founded in 1961 in Bengaluru as Hindustan Machine Tools in technical collaboration with Citizen Watch Co. of Japan, HMT democratized mechanical timekeeping across independent India with the legendary hand-wound HMT 0231 calibre.', 'https://www.hmtwatches.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Titan', 'titan', 'India', 1984, 'Established in 1984 as a joint venture between the Tata Group and TIDCO in Hosur, Titan transformed Indian horology with ultra-reliable quartz precision, sapphire dress icons, and contemporary skeleton automatics.', 'https://www.titan.co.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('DWC', 'dwc', 'India', 2021, 'Founded in New Delhi in 2021, DWC (Delhi Watch Company) bridges heritage Indian storytelling with proven Japanese Seiko NH35 automatic calibres, sapphire crystals, and collector-friendly 38–39.5mm proportions under ₹10,000.', 'https://delhiwatchcompany.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Argos', 'argos', 'India', 2021, 'Argos Watch Co. is an independent Indian microbrand focused on refined dress automatics pairing domed sapphire crystals, sweeping seconds, and compact 39mm silhouettes with attainable Indian pricing.', 'https://www.argoswatch.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Bangalore Watch Company', 'bangalore-watch-company', 'India', 2018, 'Founded in 2018 in Bengaluru by Nirupesh Joshi and Mercy Amalraj, Bangalore Watch Company builds small-batch Swiss-powered luxury mechanicals celebrating Indian aviation, space exploration, and modern culture.', 'https://www.bangalorewatchco.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Casio', 'casio', 'Japan', 1946, 'Founded in Tokyo in 1946 by Tadao Kashio, Casio revolutionized global wristwatches in 1974 with the Casiotron auto-calendar digital watch, culminating in legends like the F-91W, Royale AE-1200, and Duro 200m diver.', 'https://www.casio.com/in/watches/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('G-Shock', 'g-shock', 'Japan', 1983, 'Conceived by Casio engineer Kikuo Ibe in 1983 after dropping his father''s heirloom watch, G-Shock introduced hollow-structure floating modules satisfying ''Triple 10'': 10-meter drop survival, 10 bar water resistance, and 10-year battery vision.', 'https://www.casio.com/in/watches/gshock/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Timex', 'timex', 'United States', 1854, 'Tracing its roots to the Waterbury Clock Company in Connecticut in 1854, Timex brought affordable mass mechanical engineering, Indiglo electroluminescent backlighting, and faithful retro reissues like the Marlin and Q Timex.', 'https://www.timexindia.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Seiko', 'seiko', 'Japan', 1881, 'Founded in Ginza, Tokyo in 1881 by Kintaro Hattori, Seiko produces everything from hairsprings and synthetic Hardlex/sapphire crystals to the legendary Magic Lever automatic winding system, Spring Drive, and 4R/6R mechanical calibres.', 'https://www.seikowatches.com/in-en', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Citizen', 'citizen', 'Japan', 1918, 'Founded in 1918 in Tokyo as Shokosha Watch Research Institute and named ''Citizen'' in 1930, Citizen builds Eco-Drive watches powered by any light source plus integrated-bracelet mechanical hits like the Miyota-powered Tsuyosa.', 'https://www.citizenwatches.co.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Orient', 'orient', 'Japan', 1950, 'Descending from Shogoro Yoshida''s 1901 Tokyo watch shop and incorporated in 1950, Orient exclusively crafts in-house mechanical movements—treasured globally for the domed Bambino dress line and sapphire-equipped Kamasu divers.', 'https://www.orientwatchusa.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Tissot', 'tissot', 'Switzerland', 1853, 'Founded in 1853 by Charles-Felicien Tissot and Charles-Emile Tissot in Le Locle, Switzerland, Tissot pairs Swiss heritage with modern anti-magnetic Nivachron Powermatic 80 calibres and the iconic 1978-inspired integrated PRX.', 'https://www.tissotwatches.com/en-in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Omega', 'omega', 'Switzerland', 1848, 'Founded in La Chaux-de-Fonds in 1848 by Louis Brandt, Omega holds NASA flight qualification for Apollo lunar missions with the Speedmaster Professional and pioneers George Daniels'' low-friction Co-Axial escapement.', 'https://www.omegawatches.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Rolex', 'rolex', 'Switzerland', 1905, 'Founded in 1905 by Hans Wilsdorf and Alfred Davis in London before moving to Geneva in 1919, Rolex invented the hermetically sealed Oyster case (1926) and bidirectional Perpetual rotor (1931), setting modern luxury sports watch standards.', 'https://www.rolex.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  country = EXCLUDED.country,
  founding_year = COALESCE(public.brands.founding_year, EXCLUDED.founding_year),
  story = COALESCE(NULLIF(public.brands.story, ''), EXCLUDED.story),
  official_url = COALESCE(NULLIF(public.brands.official_url, ''), EXCLUDED.official_url),
  is_featured = EXCLUDED.is_featured,
  is_sample = false;

-- 3. Upsert 28 Distinct Traditional Wristwatches + Verified Specs & Images
INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Janata Hand-Wound', 'hmt-janata-mechanical', 'Janata', 'Janata 0231', 'Heritage Mechanical',
  'in_stock', 'dress', 3500, NULL, '2026-12-04',
  'manual', 'mechanical', 'HMT', 'HMT 0231',
  42, '42 hours',
  35, 9.5, 42, 18,
  'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic',
  'Silver White', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], NULL, 24, 'https://www.hmtwatches.in/',
  '2026-12-04', 95, 'published', 'unisex', ARRAY['analog','dress','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'hmt'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Kohinoor Hand-Wound', 'hmt-kohinoor-mechanical', 'Kohinoor', 'Kohinoor 0231', 'Heritage Mechanical',
  'in_stock', 'dress', 3800, NULL, '2026-12-04',
  'manual', 'mechanical', 'HMT', 'HMT 0231',
  42, '42 hours',
  35.5, 9.5, 42, 18,
  'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic',
  'Sunburst Blue', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], NULL, 24, 'https://www.hmtwatches.in/',
  '2026-12-04', 94, 'published', 'unisex', ARRAY['analog','dress','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'hmt'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Pilot Hand-Wound', 'hmt-pilot-mechanical', 'Pilot', 'Pilot 0231', 'Heritage Mechanical',
  'in_stock', 'pilot', 3600, NULL, '2026-12-04',
  'manual', 'mechanical', 'HMT', 'HMT 0231',
  42, '42 hours',
  36, 10, 42, 18,
  'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic',
  'Matte Black', 'Leather Strap', 30, '30 m (3 ATM)',
  'Luminous Arabic Numerals', '{}'::text[], NULL, 24, 'https://www.hmtwatches.in/',
  '2026-12-04', 93, 'published', 'unisex', ARRAY['analog','field_pilot','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'hmt'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Tareeq Sunray Quartz', 'hmt-tareeq-quartz', 'Tareeq', 'TRQ-BL01', 'Retro Quartz',
  'in_stock', 'dress', 2100, NULL, '2026-12-04',
  'quartz', 'quartz', 'Miyota', 'Miyota 2035',
  NULL, NULL,
  36, 8.5, 41.5, 18,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Tiffany Blue', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], NULL, 24, 'https://www.hmtwatches.in/',
  '2026-12-04', 92, 'published', 'unisex', ARRAY['analog','dress','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'hmt'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Everest II Automatic', 'dwc-everest', 'Everest II', 'DWC-EV2', 'Everest',
  'in_stock', 'field', 8999, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko NH35A',
  41, '41 hours',
  38, 11.9, 45.5, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Glacier Blue', 'Leather Strap', 100, '100 m (10 ATM)',
  'Swiss Super-LumiNova', '{}'::text[], NULL, 24, 'https://delhiwatchcompany.in/',
  '2026-12-04', 91, 'published', 'unisex', ARRAY['analog','field_pilot']::text[], false
FROM public.brands b WHERE b.slug = 'dwc'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Vayu 3.0 Pilot Automatic', 'dwc-vayu', 'Vayu 3.0', 'DWC-VY3', 'Vayu',
  'in_stock', 'pilot', 8999, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko NH35A',
  41, '41 hours',
  39.5, 12.2, 47, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Midnight Black', 'Leather Strap', 100, '100 m (10 ATM)',
  'BGW9 Super-LumiNova', '{}'::text[], NULL, 24, 'https://delhiwatchcompany.in/',
  '2026-12-04', 90, 'published', 'men', ARRAY['analog','field_pilot']::text[], false
FROM public.brands b WHERE b.slug = 'dwc'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Havelock 200m Diver', 'dwc-havelock', 'Havelock', 'DWC-HV1', 'Havelock',
  'in_stock', 'diver', 8999, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko NH35A',
  41, '41 hours',
  38, 12.6, 45.5, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Deep Sea Blue', 'FKM Rubber Strap', 200, '200 m (20 ATM)',
  NULL, '{}'::text[], '120-click unidirectional', 24, 'https://delhiwatchcompany.in/',
  '2026-12-04', 93, 'published', 'unisex', ARRAY['analog','diver']::text[], false
FROM public.brands b WHERE b.slug = 'dwc'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Apollo 3 Automatic', 'argos-apollo-3', 'Apollo 3', 'ARG-AP3', 'Apollo',
  'in_stock', 'dress', 8999, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Argos', '20-Jewel Automatic',
  38, '38 hours',
  39, 10.5, 46, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Ivory Sunburst', 'Leather Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], NULL, 24, 'https://www.argoswatch.in/',
  '2026-12-04', 89, 'published', 'unisex', ARRAY['analog','dress']::text[], false
FROM public.brands b WHERE b.slug = 'argos'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Mach 1 Type 77 Automatic', 'bangalore-watch-company-mach-1', 'Mach 1', 'BWC-M1-77', 'MACH 1',
  'in_stock', 'pilot', 64500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Sellita', 'Sellita SW200-1',
  38, '38 hours',
  40, 11.2, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Squadron Matte Black', 'Leather Strap', 100, '100 m (10 ATM)',
  'Swiss Super-LumiNova', '{}'::text[], NULL, 24, 'https://www.bangalorewatchco.in/',
  '2026-12-04', 87, 'published', 'men', ARRAY['analog','field_pilot']::text[], false
FROM public.brands b WHERE b.slug = 'bangalore-watch-company'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Edge Ultra-Slim Dress', 'titan-edge-slim-dress', '1696NC01', '1043SL03', 'Edge',
  'in_stock', 'dress', 15995, NULL, '2026-12-04',
  'quartz', 'quartz', 'Titan', 'Titan T9081',
  NULL, NULL,
  40, 3.5, 45, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Anthracite Black', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], NULL, 24, 'https://www.titan.co.in/',
  '2026-12-04', 88, 'published', 'unisex', ARRAY['analog','dress']::text[], false
FROM public.brands b WHERE b.slug = 'titan'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Octane Chronograph', 'titan-octane-chronograph', '90105KM01', '90105KM01', 'Octane',
  'in_stock', 'chronograph', 10495, NULL, '2026-12-04',
  'quartz', 'quartz', 'Titan', 'Multi-Function Chronograph Quartz',
  NULL, NULL,
  43, 11.4, 50, 22,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Racing Green', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, ARRAY['1/10s Chronograph','Tachymeter','Date']::text[], NULL, 24, 'https://www.titan.co.in/',
  '2026-12-04', 84, 'published', 'men', ARRAY['analog','chronograph']::text[], false
FROM public.brands b WHERE b.slug = 'titan'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Mechanical Skeleton Automatic', 'titan-mechanical-skeleton', '90110WL01', '90110WL01', 'Mechanicals',
  'in_stock', 'dress', 21995, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Titan / Miyota', 'In-House Skeleton Auto',
  40, '40 hours',
  42, 12.1, 49, 22,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Open-Work Silver & Gold', 'Leather Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], NULL, 24, 'https://www.titan.co.in/',
  '2026-12-04', 85, 'published', 'men', ARRAY['analog','dress','skeleton_open_heart']::text[], false
FROM public.brands b WHERE b.slug = 'titan'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'F-91W Digital Classic', 'casio-f-91w', 'F-91W', 'F-91W-1DG', 'Youth Vintage',
  'in_stock', 'digital', 1095, NULL, '2026-12-04',
  'digital', 'quartz', 'Casio', 'Module 593',
  NULL, NULL,
  35.2, 8.5, 38.2, 18,
  'Resin', 'brass_alloy_resin', 'Resin Glass', 'acrylic',
  'LCD Digital', 'Resin Strap', 30, '30 m (3 ATM)',
  NULL, ARRAY['1/100s Stopwatch','Daily Alarm','LED Micro Light']::text[], NULL, 24, 'https://www.casio.com/in/watches/',
  '2026-12-04', 99, 'published', 'unisex', ARRAY['digital','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'casio'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watch_images (watch_id, storage_path, public_url, alt_text, image_source, license_note, sort_order, is_primary)
SELECT w.id, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Casio_F-91W_watch_%282023%29_%28front_closeup_-_time%29_%28minor_retouch%29.jpg/960px-Casio_F-91W_watch_%282023%29_%28front_closeup_-_time%29_%28minor_retouch%29.jpg', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Casio_F-91W_watch_%282023%29_%28front_closeup_-_time%29_%28minor_retouch%29.jpg/960px-Casio_F-91W_watch_%282023%29_%28front_closeup_-_time%29_%28minor_retouch%29.jpg', 'Casio F-91W Digital Classic', 'Wikimedia Commons / Official Catalogue', 'Verified horology catalogue image', 0, true
FROM public.watches w
WHERE w.slug = 'casio-f-91w'
  AND NOT EXISTS (SELECT 1 FROM public.watch_images wi WHERE wi.watch_id = w.id);

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'A158WA Vintage Steel', 'casio-a158wa-vintage', 'A158WA', 'A158WA-1DF', 'Vintage',
  'in_stock', 'digital', 1695, NULL, '2026-12-04',
  'digital', 'quartz', 'Casio', 'Module 593',
  NULL, NULL,
  33.2, 8.2, 36.8, 18,
  'Resin Chrome-Plated', 'brass_alloy_resin', 'Resin Glass', 'acrylic',
  'LCD Digital', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, ARRAY['Stopwatch','Alarm']::text[], NULL, 24, 'https://www.casio.com/in/watches/vintage/',
  '2026-12-04', 97, 'published', 'unisex', ARRAY['digital','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'casio'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Duro MDV-106 Marlin', 'casio-duro-mdv-106', 'MDV-106', 'MDV106-1AV', 'Duro',
  'in_stock', 'diver', 6995, 8495, '2026-12-04',
  'quartz', 'quartz', 'Miyota', 'Casio Module 2784',
  NULL, NULL,
  44.2, 12.1, 48.5, 22,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Sunray Black', 'Resin Strap', 200, '200 m (20 ATM)',
  NULL, '{}'::text[], 'Unidirectional 120-click', 24, 'https://www.casio.com/in/watches/',
  '2026-12-04', 95, 'published', 'men', ARRAY['analog','diver']::text[], false
FROM public.brands b WHERE b.slug = 'casio'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'GA-2100 CasiOak', 'g-shock-ga-2100-casioak', 'GA-2100', 'GA-2100-1A1DR', 'Carbon Core Guard',
  'in_stock', 'everyday', 9995, NULL, '2026-12-04',
  'quartz', 'quartz', 'Casio', 'Module 5611',
  NULL, NULL,
  45.4, 11.8, 48.5, 16,
  'Carbon Core Guard / Resin', 'brass_alloy_resin', 'Mineral Glass', 'hardlex_mineral',
  'Stealth Matte Black', 'Resin Strap', 200, '200 m (20 ATM)',
  NULL, ARRAY['World Time','Stopwatch','Countdown Timer','Dual LED']::text[], NULL, 24, 'https://www.casio.com/in/watches/gshock/',
  '2026-12-04', 97, 'published', 'unisex', ARRAY['ana_digi','diver']::text[], false
FROM public.brands b WHERE b.slug = 'g-shock'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'DW-5600E Square Origin', 'g-shock-dw-5600', 'DW-5600E', 'DW-5600E-1V', 'Origin',
  'in_stock', 'digital', 5995, 7995, '2026-12-04',
  'digital', 'quartz', 'Casio', 'Module 3229 / 3525',
  NULL, NULL,
  42.8, 13.4, 48.9, 16,
  'Resin', 'brass_alloy_resin', 'Mineral Glass', 'hardlex_mineral',
  'Square Digital', 'Resin Strap', 200, '200 m (20 ATM)',
  NULL, ARRAY['Stopwatch','Countdown Timer','Alarm']::text[], NULL, 24, 'https://www.casio.com/in/watches/gshock/',
  '2026-12-04', 94, 'published', 'unisex', ARRAY['digital','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'g-shock'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watch_images (watch_id, storage_path, public_url, alt_text, image_source, license_note, sort_order, is_primary)
SELECT w.id, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/CASIO_G-Shock_GW-M5610U.jpg/960px-CASIO_G-Shock_GW-M5610U.jpg', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/CASIO_G-Shock_GW-M5610U.jpg/960px-CASIO_G-Shock_GW-M5610U.jpg', 'G-Shock DW-5600E Square Origin', 'Wikimedia Commons / Official Catalogue', 'Verified horology catalogue image', 0, true
FROM public.watches w
WHERE w.slug = 'g-shock-dw-5600'
  AND NOT EXISTS (SELECT 1 FROM public.watch_images wi WHERE wi.watch_id = w.id);

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Marlin Automatic 40mm', 'timex-marlin-automatic', 'TW2T22700', 'TW2T22700', 'Marlin',
  'in_stock', 'dress', 19995, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Miyota', 'Miyota 8215 Automatic',
  42, '42 hours',
  40, 13, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Domed Acrylic', 'acrylic',
  'Burgundy / Silver', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], NULL, 24, 'https://www.timexindia.com/',
  '2026-12-04', 88, 'published', 'men', ARRAY['analog','dress','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'timex'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Q Timex 1979 Reissue', 'timex-q-reissue', 'TW2T80700', 'TW2T80700', 'Q Timex',
  'in_stock', 'everyday', 14995, NULL, '2026-12-04',
  'quartz', 'quartz', 'Seiko Instruments', 'Seiko PC33',
  NULL, NULL,
  38, 11.5, 45, 18,
  'Stainless Steel', 'steel_316l', 'Domed Acrylic', 'acrylic',
  'Navy Pepsi', 'Stainless Steel Bracelet', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'Bidirectional Aluminum', 24, 'https://www.timexindia.com/',
  '2026-12-04', 89, 'published', 'unisex', ARRAY['analog','retro_vintage','diver']::text[], false
FROM public.brands b WHERE b.slug = 'timex'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Expedition Scout 40mm', 'timex-expedition-scout', 'TW4B04700', 'TW4B04700', 'Expedition',
  'in_stock', 'field', 5495, NULL, '2026-12-04',
  'quartz', 'quartz', 'Timex', 'Timex Quartz Indiglo',
  NULL, NULL,
  40, 11, 48.5, 20,
  'Low-Lead Brass Matte', 'brass_alloy_resin', 'Mineral Glass', 'hardlex_mineral',
  'Olive Field Green', 'Leather / Fabric Strap', 50, '50 m (5 ATM)',
  'Indiglo Backlight', '{}'::text[], NULL, 24, 'https://www.timexindia.com/',
  '2026-12-04', 86, 'published', 'unisex', ARRAY['analog','field_pilot']::text[], false
FROM public.brands b WHERE b.slug = 'timex'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, '5 Sports SRPD55 Automatic', 'seiko-5-sports-srpd', 'SRPD55K1', 'SRPD55K1', '5 Sports',
  'in_stock', 'everyday', 26500, 28000, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko 4R36',
  41, '41 hours',
  42.5, 13.4, 46, 22,
  '316L Stainless Steel', 'steel_316l', 'Hardlex Crystal', 'hardlex_mineral',
  'Glossy Black', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, ARRAY['Day','Date']::text[], NULL, 24, 'https://www.seikowatches.com/in-en',
  '2026-12-04', 96, 'published', 'men', ARRAY['analog','diver']::text[], false
FROM public.brands b WHERE b.slug = 'seiko'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watch_images (watch_id, storage_path, public_url, alt_text, image_source, license_note, sort_order, is_primary)
SELECT w.id, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Seiko_5_Sports_SNZH53K1.jpg/960px-Seiko_5_Sports_SNZH53K1.jpg', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Seiko_5_Sports_SNZH53K1.jpg/960px-Seiko_5_Sports_SNZH53K1.jpg', 'Seiko 5 Sports SRPD55 Automatic', 'Wikimedia Commons / Official Catalogue', 'Verified horology catalogue image', 0, true
FROM public.watches w
WHERE w.slug = 'seiko-5-sports-srpd'
  AND NOT EXISTS (SELECT 1 FROM public.watch_images wi WHERE wi.watch_id = w.id);

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, '5 Sports GMT SSK003 Blueberry', 'seiko-5-gmt-ssk003', 'SSK003K1', 'SSK003K1', '5 Sports SKX GMT',
  'in_stock', 'gmt', 45000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko 4R34',
  41, '41 hours',
  42.5, 13.6, 46, 22,
  '316L Stainless Steel', 'steel_316l', 'Hardlex Crystal', 'hardlex_mineral',
  'Midnight Blueberry', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, ARRAY['Dual-Time GMT','Date']::text[], '24-hour bi-directional', 24, 'https://www.seikowatches.com/in-en',
  '2026-12-04', 97, 'published', 'men', ARRAY['analog','gmt_world_time','diver']::text[], false
FROM public.brands b WHERE b.slug = 'seiko'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Presage Cocktail Time SRPB41', 'seiko-presage-cocktail-srpb41', 'SRPB41J1', 'SRPB41J1', 'Presage Cocktail Time',
  'in_stock', 'dress', 45000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko 4R35',
  41, '41 hours',
  40.5, 11.8, 47.5, 20,
  '316L Stainless Steel', 'steel_316l', 'Box-Shaped Hardlex Crystal', 'hardlex_mineral',
  'Blue Moon Sunburst', 'Stainless Steel Bracelet', 50, '50 m (5 ATM)',
  NULL, ARRAY['Date']::text[], NULL, 24, 'https://www.seikowatches.com/in-en',
  '2026-12-04', 95, 'published', 'men', ARRAY['analog','dress']::text[], false
FROM public.brands b WHERE b.slug = 'seiko'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Tsuyosa Automatic NJ0150', 'citizen-tsuyosa-nj0150', 'NJ0150-81L', 'NJ0150-81L', 'Tsuyosa',
  'in_stock', 'everyday', 34900, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Citizen Miyota', 'Miyota 8210',
  40, '40 hours',
  40, 11.7, 45, NULL,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Sunray Blue / Yellow', 'Integrated Stainless Steel Bracelet', 50, '50 m (5 ATM)',
  NULL, ARRAY['Date (Magnified)']::text[], NULL, 24, 'https://www.citizenwatches.co.in/',
  '2026-12-04', 96, 'published', 'unisex', ARRAY['analog','dress','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'citizen'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Bambino Version 2', 'orient-bambino-v2', 'FAC00009N0', 'FAC00009N0', 'Classic & Simple Style',
  'in_stock', 'dress', 18500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Orient', 'Orient F6724',
  40, '40 hours',
  40.5, 11.8, 46.8, 21,
  '316L Stainless Steel', 'steel_316l', 'Domed Mineral Glass', 'hardlex_mineral',
  'Cream Vintage Roman', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, ARRAY['Date']::text[], NULL, 24, 'https://www.orientwatchusa.com/',
  '2026-12-04', 94, 'published', 'men', ARRAY['analog','dress','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'orient'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watch_images (watch_id, storage_path, public_url, alt_text, image_source, license_note, sort_order, is_primary)
SELECT w.id, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg/960px-Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg/960px-Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg', 'Orient Bambino Version 2', 'Wikimedia Commons / Official Catalogue', 'Verified horology catalogue image', 0, true
FROM public.watches w
WHERE w.slug = 'orient-bambino-v2'
  AND NOT EXISTS (SELECT 1 FROM public.watch_images wi WHERE wi.watch_id = w.id);

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'PRX Powermatic 80', 'tissot-prx-powermatic-80', 'T137.407', 'T137.407.11.041.00', 'T-Classic PRX',
  'in_stock', 'everyday', 69500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'ETA / Tissot', 'Powermatic 80.111',
  80, '80 hours',
  40, 10.9, 44.6, 12,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Tapisserie Navy Blue', 'Integrated Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, ARRAY['Date','Nivachron Balance']::text[], NULL, 24, 'https://www.tissotwatches.com/en-in/',
  '2026-12-04', 98, 'published', 'unisex', ARRAY['analog','dress','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'tissot'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watch_images (watch_id, storage_path, public_url, alt_text, image_source, license_note, sort_order, is_primary)
SELECT w.id, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg/960px-Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg/960px-Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg', 'Tissot PRX Powermatic 80', 'Wikimedia Commons / Official Catalogue', 'Verified horology catalogue image', 0, true
FROM public.watches w
WHERE w.slug = 'tissot-prx-powermatic-80'
  AND NOT EXISTS (SELECT 1 FROM public.watch_images wi WHERE wi.watch_id = w.id);

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Promaster Marine Eco-Drive', 'citizen-promaster-eco-drive', 'BN0150', 'BN0150-28E', 'Promaster Marine',
  'in_stock', 'diver', 24900, 28900, '2026-12-04',
  'solar_quartz', 'quartz', 'Citizen', 'Citizen E168 Eco-Drive',
  NULL, NULL,
  44, 11.5, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Dive Matte Black', 'Resin Strap', 200, '200 m (20 ATM)',
  NULL, '{}'::text[], 'Unidirectional ISO 6425', 24, 'https://www.citizenwatches.co.in/',
  '2026-12-04', 88, 'published', 'men', ARRAY['analog','diver']::text[], false
FROM public.brands b WHERE b.slug = 'citizen'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  lume, complications, bezel, warranty_months, official_url,
  last_verified_at, popularity_score, status, gender, watch_styles, is_sample
)
SELECT
  b.id, 'Marlin Hand-Wound 34mm', 'timex-marlin-mechanical', 'TW2R47900', 'TW2R47900', 'Marlin 1960s',
  'in_stock', 'dress', 15995, NULL, '2026-12-04',
  'manual', 'mechanical', 'Timex', 'Hand-Wound 20-Jewel',
  40, '40 hours',
  34, 10, 41, 18,
  'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic',
  'Champagne Sunburst', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], NULL, 24, 'https://www.timexindia.com/',
  '2026-12-04', 83, 'published', 'women', ARRAY['analog','dress','retro_vintage']::text[], false
FROM public.brands b WHERE b.slug = 'timex'
ON CONFLICT (slug) DO UPDATE SET
  model_number = COALESCE(public.watches.model_number, EXCLUDED.model_number),
  reference_number = COALESCE(public.watches.reference_number, EXCLUDED.reference_number),
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  power_reserve_hours = COALESCE(public.watches.power_reserve_hours, EXCLUDED.power_reserve_hours),
  power_reserve_display = COALESCE(public.watches.power_reserve_display, EXCLUDED.power_reserve_display),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  case_thickness_mm = COALESCE(public.watches.case_thickness_mm, EXCLUDED.case_thickness_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  lug_width_mm = COALESCE(public.watches.lug_width_mm, EXCLUDED.lug_width_mm),
  case_material = COALESCE(public.watches.case_material, EXCLUDED.case_material),
  case_material_tier = COALESCE(public.watches.case_material_tier, EXCLUDED.case_material_tier),
  crystal_material = COALESCE(public.watches.crystal_material, EXCLUDED.crystal_material),
  crystal_tier = COALESCE(public.watches.crystal_tier, EXCLUDED.crystal_tier),
  dial_color = COALESCE(public.watches.dial_color, EXCLUDED.dial_color),
  strap_material = COALESCE(public.watches.strap_material, EXCLUDED.strap_material),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  gender = EXCLUDED.gender,
  watch_styles = EXCLUDED.watch_styles,
  status = 'published',
  is_sample = false;

-- 4. Update pre-seeded live_watch_specs_cache image_url values
UPDATE public.live_watch_specs_cache
SET image_url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Casio_F-91W_watch_%282023%29_%28front_closeup_-_time%29_%28minor_retouch%29.jpg/960px-Casio_F-91W_watch_%282023%29_%28front_closeup_-_time%29_%28minor_retouch%29.jpg',
    specs_json = jsonb_set(specs_json, '{image_url}', to_jsonb('https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Casio_F-91W_watch_%282023%29_%28front_closeup_-_time%29_%28minor_retouch%29.jpg/960px-Casio_F-91W_watch_%282023%29_%28front_closeup_-_time%29_%28minor_retouch%29.jpg'::text), true)
WHERE query_slug = 'casio-f-91w';
UPDATE public.live_watch_specs_cache
SET image_url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Seiko_5_Sports_SNZH53K1.jpg/960px-Seiko_5_Sports_SNZH53K1.jpg',
    specs_json = jsonb_set(specs_json, '{image_url}', to_jsonb('https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Seiko_5_Sports_SNZH53K1.jpg/960px-Seiko_5_Sports_SNZH53K1.jpg'::text), true)
WHERE query_slug = 'seiko-5-srpd55';
UPDATE public.live_watch_specs_cache
SET image_url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Seiko_5_Sports_SNZH53K1.jpg/960px-Seiko_5_Sports_SNZH53K1.jpg',
    specs_json = jsonb_set(specs_json, '{image_url}', to_jsonb('https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Seiko_5_Sports_SNZH53K1.jpg/960px-Seiko_5_Sports_SNZH53K1.jpg'::text), true)
WHERE query_slug = 'seiko-5-gmt-ssk003';
UPDATE public.live_watch_specs_cache
SET image_url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg/960px-Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg',
    specs_json = jsonb_set(specs_json, '{image_url}', to_jsonb('https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg/960px-Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg'::text), true)
WHERE query_slug = 'orient-bambino';
UPDATE public.live_watch_specs_cache
SET image_url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg/960px-Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg',
    specs_json = jsonb_set(specs_json, '{image_url}', to_jsonb('https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg/960px-Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg'::text), true)
WHERE query_slug = 'tissot-prx';

-- 5. Pre-Owned Buy, Sell & Rent Marketplace Table + Provenance Checks
CREATE TABLE IF NOT EXISTS public.marketplace_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  seller_name text NOT NULL,
  brand text NOT NULL,
  model_name text NOT NULL,
  reference_number text,
  listing_mode text NOT NULL CHECK (listing_mode IN ('sell', 'rent', 'both')),
  sale_price_inr integer CHECK (sale_price_inr IS NULL OR sale_price_inr >= 0),
  rent_daily_inr integer CHECK (rent_daily_inr IS NULL OR rent_daily_inr >= 0),
  rent_weekly_inr integer CHECK (rent_weekly_inr IS NULL OR rent_weekly_inr >= 0),
  security_deposit_inr integer CHECK (security_deposit_inr IS NULL OR security_deposit_inr >= 0),
  city text NOT NULL,
  condition_grade text NOT NULL CHECK (condition_grade IN ('Mint', 'Near Mint', 'Good', 'Vintage Patina')),
  has_bill boolean NOT NULL DEFAULT false,
  has_box boolean NOT NULL DEFAULT false,
  has_papers boolean NOT NULL DEFAULT false,
  serial_number_verified boolean NOT NULL DEFAULT false,
  masked_serial text,
  description text NOT NULL,
  image_url text,
  movement_type text,
  case_diameter_mm numeric(5,2),
  availability_status text NOT NULL DEFAULT 'available' CHECK (availability_status IN ('available', 'reserved', 'sold', 'rented')),
  moderation_status text NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  is_boosted boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_marketplace_city ON public.marketplace_listings (city);
CREATE INDEX IF NOT EXISTS idx_marketplace_mode ON public.marketplace_listings (listing_mode);
CREATE INDEX IF NOT EXISTS idx_marketplace_moderation ON public.marketplace_listings (moderation_status, is_boosted, created_at DESC);

ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "marketplace_public_read" ON public.marketplace_listings;
CREATE POLICY "marketplace_public_read"
  ON public.marketplace_listings FOR SELECT
  USING (moderation_status = 'approved' OR public.is_owner());

DROP POLICY IF EXISTS "marketplace_public_insert" ON public.marketplace_listings;
CREATE POLICY "marketplace_public_insert"
  ON public.marketplace_listings FOR INSERT
  WITH CHECK (brand <> '' AND model_name <> '');

DROP POLICY IF EXISTS "marketplace_owner_update" ON public.marketplace_listings;
CREATE POLICY "marketplace_owner_update"
  ON public.marketplace_listings FOR UPDATE
  USING (public.is_owner());

DROP POLICY IF EXISTS "marketplace_owner_delete" ON public.marketplace_listings;
CREATE POLICY "marketplace_owner_delete"
  ON public.marketplace_listings FOR DELETE
  USING (public.is_owner());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketplace_listings TO anon, authenticated;

-- 6. Seed 10 Authenticated Indian Collector Listings (Buy, Sell, Rent)
INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003001', 'Aarav Mehta · Collector', 'Tissot', 'PRX Powermatic 80 (40mm Ice/Navy)', 'T137.407.11.041.00', 'both',
  49500, 1200, 6500, 15000,
  'Mumbai', 'Mint', true, true, true,
  true, 'TS****49A', 'Purchased from Ethos Boutique Mumbai. Full set with extra bracelet links, stamped warranty card, and zero bezel dings. Available for wedding/event weekend rentals or outright purchase.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg/960px-Tissot_watch_PRX_collection_23_January_2025_Philippines1.jpg',
  'Automatic', 40, 'available', 'approved',
  true, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003002', 'Rohan Kapoor · Verified Seller', 'Seiko', 'Presage Cocktail Time Blue Moon', 'SRPB41J1', 'rent',
  NULL, 750, 4200, 10000,
  'Bengaluru', 'Near Mint', true, true, true,
  true, '4R****182', 'Japanese-made Presage dress piece kept exclusively in a watch winder. Available for Bengaluru corporate shoots, formal receptions, and weekend wear.', NULL,
  'Automatic', 40.5, 'available', 'approved',
  false, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003003', 'Vikramaditya Joshi', 'HMT', 'Janata Devanagari Vintage Hand-Wound', 'Janata 0231', 'sell',
  4200, NULL, NULL, NULL,
  'Delhi NCR', 'Vintage Patina', false, false, false,
  true, 'HM****031', 'Authentic Chinar/Bengaluru caseback stamped HMT 0231 movement serviced in Nov 2026 (+8s/day). Honest warm dial patina on an 18mm tan calf leather strap.', NULL,
  'Manual', 35, 'available', 'approved',
  false, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003004', 'Siddharth Verma', 'Citizen', 'Tsuyosa Automatic Tiffany / Ice Blue', 'NJ0150-81L', 'sell',
  26500, NULL, NULL, NULL,
  'Gurugram', 'Mint', true, true, true,
  true, 'CT****810', 'Unpolished integrated stainless steel bracelet with sapphire crystal intact. Purchased from Citizen Boutique Ambience Mall Gurugram.', NULL,
  'Automatic', 40, 'available', 'approved',
  true, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003005', 'Ananya Kulkarni', 'Orient', 'Bambino Version 2 Cream Dial', 'FAC00009N0', 'both',
  14500, 500, 2800, 6000,
  'Pune', 'Near Mint', true, true, false,
  true, 'OR****672', 'Cream dial with blued hands and Roman indices. Worn fewer than 10 times; light crease on original brown leather strap.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg/960px-Orient_Watch_-_Bambino_%28ER24005W%29_%2829121883374%29.jpg',
  'Automatic', 40.5, 'available', 'approved',
  false, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003006', 'Karthik Reddy', 'Seiko', '5 Sports GMT SSK003 Blueberry', 'SSK003K1', 'sell',
  33500, NULL, NULL, NULL,
  'Hyderabad', 'Near Mint', true, true, true,
  true, 'SK****349', 'Jubilee bracelet sized for 6.75-inch wrist (all spare links included). Clean Hardlex crystal and crisp 24-hour bezel.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Seiko_5_Sports_SNZH53K1.jpg/960px-Seiko_5_Sports_SNZH53K1.jpg',
  'Automatic', 42.5, 'available', 'approved',
  false, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003007', 'Sujoy Chatterjee', 'G-Shock', 'GA-2100 Stealth CasiOak', 'GA-2100-1A1DR', 'sell',
  6900, NULL, NULL, NULL,
  'Kolkata', 'Good', true, true, true,
  true, 'GS****561', 'Casio India warranty registered. Fresh battery, intact resin bezel, zero crystal scratches.', NULL,
  'Quartz', 45.4, 'available', 'approved',
  false, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003008', 'Pranav Nair', 'Casio', 'Duro Marlin MDV-106 200m', 'MDV106-1AV', 'sell',
  5400, NULL, NULL, NULL,
  'Chennai', 'Good', false, true, false,
  true, 'CS****278', 'Classic Marlin dial logo edition with crisp 120-click bezel action and new FKM black dive strap.', NULL,
  'Quartz', 44.2, 'available', 'approved',
  false, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003009', 'Kunal Deshmukh', 'DWC', 'Havelock 200m Diver (Blue Dial)', 'DWC-HV1', 'both',
  7800, 350, 1900, 4000,
  'Bengaluru', 'Mint', true, true, true,
  true, 'DW****091', 'Numbered limited drop from Delhi Watch Company with Seiko NH35A regulation sheet, sapphire crystal, and FKM rubber strap.', NULL,
  'Automatic', 38, 'available', 'approved',
  false, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listings (
  id, seller_name, brand, model_name, reference_number, listing_mode,
  sale_price_inr, rent_daily_inr, rent_weekly_inr, security_deposit_inr,
  city, condition_grade, has_bill, has_box, has_papers,
  serial_number_verified, masked_serial, description, image_url,
  movement_type, case_diameter_mm, availability_status, moderation_status,
  is_boosted, is_demo
) VALUES (
  '00000000-0000-4000-8000-000000003010', 'Nikhil Sharma', 'Argos', 'Apollo 3 Ivory Automatic', 'ARG-AP3', 'rent',
  NULL, 400, 2200, 4500,
  'Gurugram', 'Mint', true, true, true,
  true, 'AR****304', 'Slim 10.5mm ivory sunburst dress automatic for Gurugram/Delhi NCR occasions with original box and suede strap.', NULL,
  'Automatic', 39, 'available', 'approved',
  false, true
) ON CONFLICT (id) DO NOTHING;
