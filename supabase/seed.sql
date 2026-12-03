-- ============================================================================
-- WatchoSpec Development Sample Seed (is_sample = true)
-- Removable in one click via Owner Panel -> Remove Sample Data.
-- ============================================================================

INSERT INTO public.brands (name, slug, country, is_featured, is_sample)
VALUES
  ('Casio', 'casio', 'Japan', true, true),
  ('Titan', 'titan', 'India', true, true),
  ('Seiko', 'seiko', 'Japan', true, true),
  ('Timex', 'timex', 'United States', true, true),
  ('Citizen', 'citizen', 'Japan', true, true),
  ('G-Shock', 'g-shock', 'Japan', true, true),
  ('HMT', 'hmt', 'India', true, true),
  ('Tissot', 'tissot', 'Switzerland', true, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, movement_type, movement_kind,
  case_diameter_mm, case_material, case_material_tier,
  crystal_material, crystal_tier, water_resistance_m, water_resistance_display,
  official_url, last_verified_at, status, is_sample
)
SELECT
  b.id,
  v.name,
  v.slug,
  v.model_number,
  v.reference_number,
  v.collection,
  'unknown',
  v.category,
  v.movement_type,
  v.movement_kind,
  v.case_diameter_mm,
  v.case_material,
  v.case_material_tier,
  v.crystal_material,
  v.crystal_tier,
  v.water_resistance_m,
  v.water_resistance_display,
  v.official_url,
  '2026-12-04',
  'published',
  true
FROM (
  VALUES
    ('casio', 'Duro MDV-106', 'casio-duro-mdv-106', 'MDV-106', 'MDV106-1AV', 'Duro', 'diver', 'quartz', 'quartz', 44.0, 'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral', 200, '200 m', 'https://www.casio.com/us/watches/casio/product.MDV106-1AV/'),
    ('titan', 'Edge Slim Dress', 'titan-edge-slim-dress', '1696NC01', '1696NC01', 'Edge', 'dress', 'quartz', 'quartz', 40.0, 'Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire', 30, '3 ATM', 'https://www.titan.co.in/'),
    ('seiko', '5 Sports SKX Skeleton Style', 'seiko-5-sports-srpj45k1', 'SRPJ45K1', 'SRPJ45K1', '5 Sports', 'everyday', 'automatic', 'mechanical', 42.5, 'Stainless Steel', 'steel_316l', 'Hardlex', 'hardlex_mineral', 100, '10 bar (100 m)', 'https://www.seikowatches.co.in/'),
    ('seiko', '5 Sports Automatic', 'seiko-5-sports-srpd', 'SRPD55K1', 'SRPD55K1', '5 Sports', 'everyday', 'automatic', 'mechanical', 42.5, 'Stainless Steel', 'steel_316l', 'Hardlex', 'hardlex_mineral', 100, '10 bar', 'https://www.seikowatches.com/in-en/products/5sports'),
    ('tissot', 'PRX Powermatic 80', 'tissot-prx-powermatic-80', 'T137.407', 'T137.407.11.041.00', 'PRX', 'everyday', 'automatic', 'mechanical', 40.0, '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire', 100, '10 bar (100 m)', 'https://www.tissotwatches.com/en-in/'),
    ('hmt', 'Janata Hand-Wound', 'hmt-janata-mechanical', 'Janata', 'JANATA-WHT', 'Janata', 'dress', 'manual', 'mechanical', 35.0, 'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic', NULL, NULL, 'https://www.hmtwatches.in/'),
    ('g-shock', 'DW-5600 Classic Square', 'g-shock-dw-5600', 'DW-5600E', 'DW-5600E-1V', 'Origin', 'digital', 'digital', 'quartz', 42.8, 'Resin', 'brass_alloy_resin', 'Mineral Glass', 'hardlex_mineral', 200, '20 bar', 'https://www.casio.com/in/watches/gshock/'),
    ('citizen', 'Promaster Eco-Drive', 'citizen-promaster-eco-drive', 'BN0150', 'BN0150-28E', 'Promaster Marine', 'diver', 'solar_quartz', 'quartz', 44.0, 'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral', 200, '200 m', 'https://www.citizenwatches.co.in/'),
    ('timex', 'Marlin Mechanical', 'timex-marlin-mechanical', 'TW2R47900', 'TW2R47900', 'Marlin', 'dress', 'manual', 'mechanical', 34.0, 'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic', 30, '30 m', 'https://www.timexindia.com/')
) AS v(
  brand_slug, name, slug, model_number, reference_number, collection,
  category, movement_type, movement_kind, case_diameter_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  water_resistance_m, water_resistance_display, official_url
)
JOIN public.brands b ON b.slug = v.brand_slug
ON CONFLICT (slug) DO NOTHING;
