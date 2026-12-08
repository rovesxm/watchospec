-- Add explicit verification gate to watch_images so only confirmed front-facing
-- product photos render on WatchoSpec (unverified rows show the typographic studio card).
-- Does not alter Supabase auth or RLS policies.

ALTER TABLE public.watch_images
  ADD COLUMN IF NOT EXISTS is_verified boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS watch_images_verified_idx
  ON public.watch_images (watch_id, is_verified, is_primary);

-- Purge known mismatched / non-studio local images that slipped into watch_images
DELETE FROM public.watch_images
WHERE public_url IN (
  '/watches/zenith-el-primero.jpg',
  '/watches/rolex-submariner-124060.jpg',
  '/watches/rolex-daytona.png',
  '/watches/rolex-datejust-36.jpg',
  '/watches/rolex-gmt-master-ii.jpg',
  '/watches/longines-hydroconquest.jpg',
  '/watches/patek-philippe-calatrava.jpg',
  '/watches/breitling-navitimer.jpg',
  '/watches/oris-watch.jpg',
  '/watches/jlc-reverso.jpg',
  '/watches/tag-heuer-carrera.jpg',
  '/watches/tag-heuer-monaco.jpg',
  '/watches/audemars-piguet-royal-oak.jpg',
  '/watches/blancpain-fifty-fathoms.jpg',
  '/watches/cartier-santos.jpg',
  '/watches/cartier-tank.jpg',
  '/watches/hamilton-khaki-field.jpg',
  '/watches/iwc-mark-xx.jpg',
  '/watches/omega-seamaster-300m.jpg',
  '/watches/omega-speedmaster.jpg',
  '/watches/panerai-luminor.jpg',
  '/watches/zodiac-sea-wolf.jpg',
  '/watches/argos-apollo-3.webp',
  '/watches/dwc-everest.webp',
  '/watches/hmt-janata-mechanical.jpg'
)
OR public_url LIKE '/watches/studio/%';

-- Mark confirmed front-facing studio local photos & Owner storage uploads as verified
UPDATE public.watch_images
SET is_verified = true
WHERE public_url IN (
  '/watches/alba-mechanical-al4321x1.webp',
  '/watches/bangalore-watch-company-mach-1.webp',
  '/watches/casio-a158wa-vintage.webp',
  '/watches/casio-duro-mdv-106.webp',
  '/watches/casio-duro-pepsi-200m-mdv-107-1a3v.webp',
  '/watches/casio-f-91w.jpg',
  '/watches/casio-royale-world-time.webp',
  '/watches/casio-tiffany-enticer-analog-mtp-1302pd-2a2v.webp',
  '/watches/citizen-promaster-eco-drive.webp',
  '/watches/citizen-promaster-ny0040.jpg',
  '/watches/citizen-tsuyosa-nj0150.webp',
  '/watches/dwc-havelock.webp',
  '/watches/dwc-vayu.webp',
  '/watches/g-shock-dw-5600.webp',
  '/watches/g-shock-ga-2100-casioak.webp',
  '/watches/hmt-kohinoor-mechanical.jpg',
  '/watches/hmt-pilot-mechanical.jpg',
  '/watches/hmt-sona.jpg',
  '/watches/hmt-tareeq-quartz.jpg',
  '/watches/junghans-max-bill.jpg',
  '/watches/nomos-tangente.jpg',
  '/watches/orient-bambino-v2.webp',
  '/watches/seiko-5-gmt-ssk003.webp',
  '/watches/seiko-5-sports-srpd.webp',
  '/watches/seiko-5-sports-srpj45k1.webp',
  '/watches/seiko-presage-cocktail-srpb41.webp',
  '/watches/seiko-prospex-turtle-srpe93.webp',
  '/watches/timex-expedition-scout.webp',
  '/watches/timex-marlin-automatic.webp',
  '/watches/timex-marlin-mechanical.webp',
  '/watches/timex-q-reissue.webp',
  '/watches/tissot-gentleman-powermatic-80.webp',
  '/watches/tissot-prx-powermatic-80.webp',
  '/watches/titan-edge-slim-dress.webp',
  '/watches/titan-mechanical-skeleton.webp',
  '/watches/titan-octane-chronograph.jpg'
)
OR public_url LIKE '%/storage/v1/object/public/watch-images/%';
