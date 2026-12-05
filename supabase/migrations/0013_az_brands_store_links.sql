-- ============================================================================
-- WatchoSpec Migration 0013: A-Z World Brands (Alba to Zodiac) & Store URLs
-- Upserts 54 brands and 80 watches + store URL columns.
-- Safe & idempotent: run in Supabase SQL Editor after 0012.
-- ============================================================================

ALTER TABLE public.watches
  ADD COLUMN IF NOT EXISTS amazon_url text,
  ADD COLUMN IF NOT EXISTS flipkart_url text;

INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Alba', 'alba', 'Japan · Tokyo', 1979, 'Launched by Seiko Watch Corporation in Tokyo in 1979, Alba brings Seiko-engineered mechanical and quartz reliability to clean, everyday wristwatches across Asia and India.', 'https://www.alba-watches.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Argos', 'argos', 'India · Mumbai', 2021, 'Argos Watch Co. is an independent Indian microbrand focused on refined dress automatics pairing domed sapphire crystals, sweeping seconds, and compact 39–40mm silhouettes.', 'https://www.argoswatch.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Audemars Piguet', 'audemars-piguet', 'Switzerland · Le Brassus', 1875, 'Founded in 1875 by Jules Louis Audemars and Edward Auguste Piguet in Le Brassus, Audemars Piguet remains independent and family-owned. Its 1972 Gérald Genta-designed Royal Oak created the luxury steel integrated-bracelet genre.', 'https://www.audemarspiguet.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Bangalore Watch Company', 'bangalore-watch-company', 'India · Bengaluru', 2018, 'Founded in 2018 in Bengaluru by Nirupesh Joshi and Mercy Amalraj, Bangalore Watch Company builds small-batch Swiss-powered mechanicals inspired by Indian aviation, cricket, and space exploration.', 'https://www.bangalorewatchco.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Blancpain', 'blancpain', 'Switzerland · Le Brassus', 1735, 'Founded by Jehan-Jacques Blancpain in Villeret in 1735, Blancpain never produces quartz watches. In 1953 it introduced the Fifty Fathoms, establishing the blueprint for modern rotating-bezel mechanical dive watches.', 'https://www.blancpain.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Breguet', 'breguet', 'Switzerland · L''Abbaye', 1775, 'Founded by Abraham-Louis Breguet in Paris in 1775 and now based in Switzerland''s Vallée de Joux, Breguet invented the tourbillon, overcoil balance spring, and timeless open-tipped Breguet hands.', 'https://www.breguet.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Breitling', 'breitling', 'Switzerland · Grenchen', 1884, 'Founded by Léon Breitling in 1884, Breitling perfected the two-pusher wrist chronograph and launched the 1952 Navitimer with a circular flight-calculation slide rule—remaining COSC-certified across every watch.', 'https://www.breitling.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Bulova', 'bulova', 'United States · New York', 1875, 'Founded by Joseph Bulova in New York in 1875, Bulova pioneered the 1960 tuning-fork Accutron, timed NASA Apollo missions including the 1971 Apollo 15 Lunar Pilot, and produces 262 kHz high-precision quartz chronographs.', 'https://www.bulova.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Cartier', 'cartier', 'France · Paris', 1847, 'Founded by Louis-François Cartier in Paris in 1847, Cartier created the 1904 Santos—the first purpose-built men''s wristwatch—and the 1917 Tank, establishing horological geometry still imitated globally.', 'https://www.cartier.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Casio', 'casio', 'Japan · Tokyo', 1946, 'Founded in Tokyo in 1946, Casio transformed global timekeeping with the Casiotron (1974), the indestructible F-91W (1989), and value champions like the Edifice sapphire and Duro 200m diver series.', 'https://www.casio.com/in/watches/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Citizen', 'citizen', 'Japan · Tokyo', 1918, 'Established in Tokyo in 1918, Citizen manufactures movements vertically—from its Eco-Drive solar technology (1976) to Duratect Super Titanium and Miyota 8210/9015 automatic calibres.', 'https://www.citizenwatches.co.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('DWC', 'dwc', 'India · New Delhi', 2021, 'Founded in New Delhi in 2021, Delhi Watch Company pairs Indian cultural storytelling with Seiko NH35/NH34 movements, sapphire crystals, and collector-friendly 38–40mm dimensions.', 'https://delhiwatchcompany.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Favre-Leuba', 'favre-leuba', 'Switzerland · Le Locle', 1737, 'Founded by Abraham Favre in Le Locle in 1737, Favre-Leuba pioneered the 1962 Bivouac mechanical altimeter and 1968 Bathy depth-gauge diver, forged closely with Indian and Himalayan expeditions.', 'https://www.favre-leuba.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Fossil', 'fossil', 'United States · Richardson', 1984, 'Founded in 1984 by Tom and Kosta Kartsotis in Texas, Fossil revived mid-century American tin-box dial aesthetics and offers accessible Japanese-powered Heritage and Townsman automatics globally.', 'https://www.fossil.com/en-in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Franck Muller', 'franck-muller', 'Switzerland · Genthod, Geneva', 1991, 'Founded in 1991 in Geneva by master watchmaker Franck Muller and Vartan Sirmakes, the maison redefined modern watchmaking with its curved Cintrée Curvex tonneau case and playful Crazy Hours complications.', 'https://www.franckmuller.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Frederique Constant', 'frederique-constant', 'Switzerland · Plan-les-Ouates, Geneva', 1988, 'Founded in 1988 by Aletta Bax and Peter Stas in Geneva, Frederique Constant democratizes Swiss classical watchmaking with in-house Manufacture movements, moonphases, and its signature Heart Beat dial aperture.', 'https://frederiqueconstant.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('G-Shock', 'g-shock', 'Japan · Tokyo', 1983, 'Born in 1983 from Kikuo Ibe''s Triple-10 vision—10m drop resistance, 10-bar water resistance, and 10-year battery—G-Shock pioneered hollow-structure shock protection from the DW-5000C to the CasiOak GA-2100.', 'https://www.casio.com/in/watches/gshock/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Girard-Perregaux', 'girard-perregaux', 'Switzerland · La Chaux-de-Fonds', 1791, 'Tracing its origins to 1791 in Geneva and founded under Constant Girard and Marie Perregaux in 1856, Girard-Perregaux invented the iconic Three Gold Bridges tourbillon and introduced the octagonal Laureato in 1975.', 'https://www.girard-perregaux.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Glashütte Original', 'glashutte-original', 'Germany · Glashütte', 1845, 'Rooted in Ferdinand Adolph Lange''s 1845 Saxon guild and established in its modern form in 1994, Glashütte Original hand-crafts 95% of every component including dials, three-quarter plates, and Panorama Dates.', 'https://www.glashuette-original.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Grand Seiko', 'grand-seiko', 'Japan · Shizukuishi & Shinshu', 1960, 'Created in 1960 to build the ideal wristwatch, Grand Seiko pairs Zaratsu blade-mirror polishing and nature-inspired Iwate/Snowflake dials with 9S Hi-Beat mechanicals and zero-tick Spring Drive calibres.', 'https://www.grand-seiko.com/in-en', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Hamilton', 'hamilton', 'Switzerland · Biel/Bienne (Founded USA)', 1892, 'Founded in Lancaster, Pennsylvania in 1892 and now crafted in Switzerland, Hamilton timed American railroads, pioneered the 1957 electric Ventura, and builds cinema''s favorite Khaki Field Mechanical and Murph watches.', 'https://www.hamiltonwatch.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('HMT', 'hmt', 'India · Bengaluru', 1961, 'Founded in 1961 in Bengaluru as Hindustan Machine Tools in technical collaboration with Citizen Japan, HMT democratized mechanical timekeeping across India with the hand-wound Calibre 0231.', 'https://www.hmtwatches.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Hublot', 'hublot', 'Switzerland · Nyon', 1980, 'Founded in 1980 by Carlo Crocco, Hublot broke Swiss tradition by pairing a nautical porthole gold case with a natural rubber strap. Under Jean-Claude Biver in 2005, the Big Bang launched the ''Art of Fusion'' era in Nyon.', 'https://www.hublot.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('IWC Schaffhausen', 'iwc-schaffhausen', 'Switzerland · Schaffhausen', 1868, 'Founded in 1868 by American watchmaker Florentine Ariosto Jones on the Rhine in Schaffhausen, IWC blends Swiss craftsmanship with industrial engineering across Pilot''s Watches, Portugieser, and Ingenieur collections.', 'https://www.iwc.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Jaeger-LeCoultre', 'jaeger-lecoultre', 'Switzerland · Le Sentier', 1833, 'Founded by Antoine LeCoultre in 1833 in the Vallée de Joux, Jaeger-LeCoultre has developed over 1,400 calibres—supplying movements to Patek, AP, and Vacheron—and created the iconic Art Deco Reverso for polo players in India in 1931.', 'https://www.jaeger-lecoultre.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Junghans', 'junghans', 'Germany · Schramberg', 1861, 'Founded in Schramberg in 1861 by Erhard Junghans, Germany''s storied Black Forest watchmaker partnered with Bauhaus alumnus Max Bill in 1961 to craft one of horology''s purest minimalist dial designs.', 'https://www.junghans.de/en/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Longines', 'longines', 'Switzerland · Saint-Imier', 1832, 'Founded in 1832 in Saint-Imier, Longines holds the oldest unchanged registered watch trademark (1889 winged hourglass). It pioneered the 1925 dual-time Zulu Time watch and chronographs for aviation and sport.', 'https://www.longines.com/en-in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Maurice Lacroix', 'maurice-lacroix', 'Switzerland · Saignelégier', 1975, 'Founded in 1975 in the Swiss Jura village of Saignelégier, Maurice Lacroix builds in-house Masterpiece complications alongside the urban Aikon Automatic featuring signature six-claw bezel riders.', 'https://www.mauricelacroix.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Mido', 'mido', 'Switzerland · Le Locle', 1918, 'Founded by Georges Schaeren in 1918—taking its name from Spanish ''Yo mido'' (''I measure'')—Mido pioneered Aquadura cork crown gaskets in the 1930s and crafts COSC-value Ocean Star divers and Multifort TV Big Dates.', 'https://www.midowatches.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Montblanc', 'montblanc', 'Germany / Switzerland · Villeret', 1906, 'Founded in Hamburg in 1906 and expanded into Swiss horology in 1997, Montblanc owns historic manufacture Minerva (est. 1858 in Villeret), pairing classic chronograph heritage with iced-sea divers and dual-hemisphere Geosphere models.', 'https://www.montblanc.com/en-in', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Nomos Glashütte', 'nomos-glashutte', 'Germany · Glashütte', 1990, 'Founded in 1990 by Roland Schwertner two months after the fall of the Berlin Wall, Nomos Glashütte builds slim in-house Alpha and Neomatik calibres inside clean Bauhaus-inspired German cases.', 'https://nomos-glashuette.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Omega', 'omega', 'Switzerland · Biel/Bienne', 1848, 'Founded by Louis Brandt in 1848, Omega earned NASA flight qualification in 1965 for the Speedmaster—the first watch worn on the Moon in 1969—and leads magnetic resistance with 15,000-gauss METAS Co-Axial calibres.', 'https://www.omegawatches.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Orient', 'orient', 'Japan · Tokyo', 1950, 'Founded in 1950 in Tokyo (tracing roots to Shogoro Yoshida''s 1901 shop), Orient designs and manufactures mechanical calibres in-house in Japan—celebrated worldwide for the domed Bambino dress line and Kamasu 200m divers.', 'https://www.orient-watch.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Oris', 'oris', 'Switzerland · Hölstein', 1904, 'Founded in Hölstein in 1904, Oris remains proudly independent and 100% mechanical—famous for its 1938 Big Crown Pointer Date, red rotor trademark, and 5-day anti-magnetic in-house Calibre 400.', 'https://www.oris.ch/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Panerai', 'panerai', 'Italy / Switzerland · Florence & Neuchâtel', 1860, 'Founded in Florence in 1860 by Giovanni Panerai, the maison supplied luminous Radiomir and Luminor dive instruments to Italian naval commandos—combining bold sandwich dials with its trademark lever crown guard.', 'https://www.panerai.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Patek Philippe', 'patek-philippe', 'Switzerland · Plan-les-Ouates, Geneva', 1839, 'Founded in 1839 in Geneva by Antoni Patek and Adrien Philippe (inventor of keyless stem winding), Patek Philippe is the last family-owned independent Geneva manufacture—creator of the 1932 Calatrava and 1976 Nautilus.', 'https://www.patek.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Piaget', 'piaget', 'Switzerland · La Côte-aux-Fées', 1874, 'Founded in 1874 by Georges-Édouard Piaget in the Swiss Jura, Piaget holds historic world records for ultra-thin hand-wound and micro-rotor automatic movements alongside the luxury sporty-chic Piaget Polo.', 'https://www.piaget.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Rado', 'rado', 'Switzerland · Lengnau', 1917, 'Founded as Schlup & Co. in Lengnau in 1917 and launched as Rado in 1957, the brand pioneered scratchproof tungsten-carbide in 1962 (DiaStar) and plasma high-tech ceramic cases.', 'https://www.rado.com/en_in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Raymond Weil', 'raymond-weil', 'Switzerland · Geneva', 1976, 'Founded in 1976 by Raymond Weil during the quartz crisis, this independent family-run Geneva house crafts Maestro, Freelancer, and the GPHG-winning Millesime small-seconds sector dress watch.', 'https://www.raymond-weil.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Richard Mille', 'richard-mille', 'Switzerland · Les Breuleux', 2001, 'Founded in 2001 by Richard Mille and Dominique Guenat in the Swiss Jura, the maison treats watches like F1 chassis—crafting ultra-lightweight shock-resistant skeletonized movements in Titanium, Quartz TPT, and Carbon TPT.', 'https://www.richardmille.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Rolex', 'rolex', 'Switzerland · Geneva', 1905, 'Founded in 1905 by Hans Wilsdorf (with Alfred Davis in London before moving to Geneva), Rolex created the 1926 Oyster waterproof case and 1931 Perpetual full-rotor self-winding system. Owned by the Hans Wilsdorf Foundation in Geneva, it builds the Submariner, Daytona, and Datejust benchmarks.', 'https://www.rolex.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Seiko', 'seiko', 'Japan · Tokyo', 1881, 'Founded in Ginza in 1881 by Kintaro Hattori, Seiko pioneered Japan''s first wristwatch (1913 Laurel), the 1969 Astron quartz watch, and the mechanical Seiko 5, Prospex diver, and Presage craft lines.', 'https://www.seikowatches.com/in-en', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Sinn', 'sinn', 'Germany · Frankfurt am Main', 1961, 'Founded in 1961 by pilot and flight instructor Helmut Sinn in Frankfurt, Sinn Spezialuhren builds uncompromising instrument watches featuring Ar-Dehumidifying capsules, Tegiment surface hardening, and submarine steel cases.', 'https://www.sinn.de/en/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Swatch', 'swatch', 'Switzerland · Biel/Bienne', 1983, 'Launched in 1983 under Nicolas G. Hayek, Swatch streamlined Swiss quartz construction from 91 parts to 51, saving the Swiss industry and later introducing the 2013 Sistem51 automated mechanical calibre.', 'https://www.swatch.com/en-in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('TAG Heuer', 'tag-heuer', 'Switzerland · La Chaux-de-Fonds', 1860, 'Founded by Edouard Heuer in 1860, the maison invented the 1887 oscillating pinion, launched the 1963 Carrera and 1969 square Monaco (first automatic chronograph calibre 11), and leads Swiss motorsport timing.', 'https://www.tagheuer.com/in/en/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Timex', 'timex', 'United States · Middlebury', 1854, 'Tracing roots to Waterbury Clock Company in 1854, Timex created Indiglo electroluminescence (1992) and today delivers beloved Marlin hand-wound/automatic reissues and Q Timex retro sport divers.', 'https://shop.timexindia.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Titan', 'titan', 'India · Hosur', 1984, 'Established in 1984 as a Tata Group and TIDCO joint venture in Hosur, Titan transformed Indian horology with ultra-reliable quartz watches, the record-slim 1.15mm Edge movement, and contemporary mechanical skeleton pieces.', 'https://www.titan.co.in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Tissot', 'tissot', 'Switzerland · Le Locle', 1853, 'Founded in Le Locle in 1853, Tissot introduced the 1930 Antimagnétique wristwatch and powers modern icons like the PRX Powermatic 80 and Gentleman with 80-hour Nivachron/silicon movements.', 'https://www.tissotwatches.com/en-in/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Tudor', 'tudor', 'Switzerland · Geneva', 1926, 'Registered in 1926 by Rolex founder Hans Wilsdorf to deliver Oyster reliability at attainable luxury pricing, Tudor crafts METAS Master Chronometer in-house Kenissi calibres across Black Bay, Pelagos, and Ranger.', 'https://www.tudorwatch.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Ulysse Nardin', 'ulysse-nardin', 'Switzerland · Le Locle', 1846, 'Founded in 1846 in Le Locle, Ulysse Nardin won over 4,300 marine chronometer prizes and shocked haute horlogerie in 2001 with The Freak—horology''s first watch using silicon escapement wheels with no hands or dial.', 'https://www.ulysse-nardin.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Vacheron Constantin', 'vacheron-constantin', 'Switzerland · Geneva', 1755, 'Founded in Geneva in 1755 by Jean-Marc Vacheron, Vacheron Constantin holds 270+ uninterrupted years of Geneva Seal haute horlogerie—from the 1977 Reference 222 to the modern Overseas and Historiques 1921.', 'https://www.vacheron-constantin.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Victorinox', 'victorinox', 'Switzerland · Ibach & Delémont', 1884, 'Founded by Karl Elsener in 1884 as the maker of the Original Swiss Army Knife, Victorinox launched Swiss Army Watches in 1989 and engineered the I.N.O.X. series—tested to survive 130 extreme shock, thermal, and 8-ton crush trials.', 'https://www.victorinox.com/en-IN/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Zenith', 'zenith', 'Switzerland · Le Locle', 1865, 'Founded by Georges Favre-Jacot in Le Locle in 1865, Zenith built one of Switzerland''s first fully integrated manufactures and unveiled the legendary 1969 El Primero—the world''s first high-frequency 5 Hz integrated automatic chronograph.', 'https://www.zenith-watches.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;
INSERT INTO public.brands (name, slug, country, founding_year, story, official_url, is_featured, is_sample)
VALUES ('Zodiac', 'zodiac', 'Switzerland · Le Locle', 1882, 'Founded by Ariste Calame in Le Locle in 1882, Zodiac unveiled the Sea Wolf alongside Rolex and Blancpain in 1953—making civilian 200m diving accessible—and later pioneered colorful Aerospace GMTs and STP-powered skin divers.', 'https://www.zodiacwatches.com/', true, false)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  country = EXCLUDED.country,
  founding_year = EXCLUDED.founding_year,
  story = EXCLUDED.story,
  official_url = EXCLUDED.official_url,
  is_featured = true,
  is_sample = false;

INSERT INTO public.watches (
  brand_id, name, slug, model_number, reference_number, collection,
  availability, category, price_inr, original_price_inr, price_as_of,
  movement_type, movement_kind, movement_manufacturer, calibre,
  power_reserve_hours, power_reserve_display,
  case_diameter_mm, case_thickness_mm, lug_to_lug_mm, lug_width_mm,
  case_material, case_material_tier, crystal_material, crystal_tier,
  dial_color, strap_material, water_resistance_m, water_resistance_display,
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Janata Hand-Wound', 'hmt-janata-mechanical', 'Janata', 'Janata 0231', 'Heritage Mechanical',
  'in_stock', 'dress', 3500, NULL, '2026-12-04',
  'manual', 'mechanical', 'HMT', 'HMT 0231',
  42, '42 hours',
  35, 9.5, 42, 18,
  'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic',
  'Silver White', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress', 'retro_vintage']::text[], 'https://www.hmtwatches.in/',
  '2026-12-04', 95, 'published', false
FROM public.brands b
WHERE b.slug = 'hmt'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Kohinoor Hand-Wound', 'hmt-kohinoor-mechanical', 'Kohinoor', 'Kohinoor 0231', 'Heritage Mechanical',
  'in_stock', 'dress', 3800, NULL, '2026-12-04',
  'manual', 'mechanical', 'HMT', 'HMT 0231',
  42, '42 hours',
  35.5, 9.5, 42, 18,
  'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic',
  'Sunburst Blue', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress', 'retro_vintage']::text[], 'https://www.hmtwatches.in/',
  '2026-12-04', 94, 'published', false
FROM public.brands b
WHERE b.slug = 'hmt'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Pilot Hand-Wound', 'hmt-pilot-mechanical', 'Pilot', 'Pilot 0231', 'Heritage Mechanical',
  'in_stock', 'pilot', 3600, NULL, '2026-12-04',
  'manual', 'mechanical', 'HMT', 'HMT 0231',
  42, '42 hours',
  36, 10, 42, 18,
  'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic',
  'Matte Black', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'field_pilot', 'retro_vintage']::text[], 'https://www.hmtwatches.in/',
  '2026-12-04', 93, 'published', false
FROM public.brands b
WHERE b.slug = 'hmt'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Tareeq Sunray Quartz', 'hmt-tareeq-quartz', 'Tareeq', 'TRQ-BL01', 'Retro Quartz',
  'in_stock', 'dress', 2100, NULL, '2026-12-04',
  'quartz', 'quartz', 'Miyota', 'Miyota 2035',
  NULL, NULL,
  36, 8.5, 41.5, 18,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Tiffany Blue', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress', 'retro_vintage']::text[], 'https://www.hmtwatches.in/',
  '2026-12-04', 92, 'published', false
FROM public.brands b
WHERE b.slug = 'hmt'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Everest II Automatic', 'dwc-everest', 'Everest II', 'DWC-EV2', 'Everest',
  'in_stock', 'field', 8999, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko NH35A',
  41, '41 hours',
  38, 11.9, 45.5, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Glacier Blue', 'Leather Strap', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'field_pilot']::text[], 'https://delhiwatchcompany.in/',
  '2026-12-04', 91, 'published', false
FROM public.brands b
WHERE b.slug = 'dwc'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Vayu 3.0 Pilot Automatic', 'dwc-vayu', 'Vayu 3.0', 'DWC-VY3', 'Vayu',
  'in_stock', 'pilot', 8999, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko NH35A',
  41, '41 hours',
  39.5, 12.2, 47, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Midnight Black', 'Leather Strap', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'field_pilot']::text[], 'https://delhiwatchcompany.in/',
  '2026-12-04', 90, 'published', false
FROM public.brands b
WHERE b.slug = 'dwc'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Havelock 200m Diver', 'dwc-havelock', 'Havelock', 'DWC-HV1', 'Havelock',
  'in_stock', 'diver', 8999, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko NH35A',
  41, '41 hours',
  38, 12.6, 45.5, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Deep Sea Blue', 'FKM Rubber Strap', 200, '200 m (20 ATM)',
  '120-click unidirectional', '{}'::text[], 'unisex', ARRAY['analog', 'diver']::text[], 'https://delhiwatchcompany.in/',
  '2026-12-04', 93, 'published', false
FROM public.brands b
WHERE b.slug = 'dwc'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Apollo 3 Automatic', 'argos-apollo-3', 'Apollo 3', 'ARG-AP3', 'Apollo',
  'in_stock', 'dress', 8999, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Argos', '20-Jewel Automatic',
  38, '38 hours',
  39, 10.5, 46, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Ivory Sunburst', 'Leather Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.argoswatch.in/',
  '2026-12-04', 89, 'published', false
FROM public.brands b
WHERE b.slug = 'argos'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Mach 1 Type 77 Automatic', 'bangalore-watch-company-mach-1', 'Mach 1', 'BWC-M1-77', 'MACH 1',
  'in_stock', 'pilot', 64500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Sellita', 'Sellita SW200-1',
  38, '38 hours',
  40, 11.2, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Squadron Matte Black', 'Leather Strap', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'field_pilot']::text[], 'https://www.bangalorewatchco.in/',
  '2026-12-04', 87, 'published', false
FROM public.brands b
WHERE b.slug = 'bangalore-watch-company'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Edge Ultra-Slim Dress', 'titan-edge-slim-dress', '1696NC01', '1043SL03', 'Edge',
  'in_stock', 'dress', 15995, NULL, '2026-12-04',
  'quartz', 'quartz', 'Titan', 'Titan T9081',
  NULL, NULL,
  40, 3.5, 45, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Anthracite Black', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.titan.co.in/',
  '2026-12-04', 88, 'published', false
FROM public.brands b
WHERE b.slug = 'titan'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Octane Chronograph', 'titan-octane-chronograph', '90105KM01', '90105KM01', 'Octane',
  'in_stock', 'chronograph', 10495, NULL, '2026-12-04',
  'quartz', 'quartz', 'Titan', 'Multi-Function Chronograph Quartz',
  NULL, NULL,
  43, 11.4, 50, 22,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Racing Green', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, ARRAY['1/10s Chronograph', 'Tachymeter', 'Date']::text[], 'men', ARRAY['analog', 'chronograph']::text[], 'https://www.titan.co.in/',
  '2026-12-04', 84, 'published', false
FROM public.brands b
WHERE b.slug = 'titan'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Mechanical Skeleton Automatic', 'titan-mechanical-skeleton', '90110WL01', '90110WL01', 'Mechanicals',
  'in_stock', 'dress', 21995, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Titan / Miyota', 'In-House Skeleton Auto',
  40, '40 hours',
  42, 12.1, 49, 22,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Open-Work Silver & Gold', 'Leather Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'dress', 'skeleton_open_heart']::text[], 'https://www.titan.co.in/',
  '2026-12-04', 85, 'published', false
FROM public.brands b
WHERE b.slug = 'titan'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'F-91W Digital Classic', 'casio-f-91w', 'F-91W', 'F-91W-1DG', 'Youth Vintage',
  'in_stock', 'digital', 1095, NULL, '2026-12-04',
  'digital', 'quartz', 'Casio', 'Module 593',
  NULL, NULL,
  35.2, 8.5, 38.2, 18,
  'Resin', 'brass_alloy_resin', 'Resin Glass', 'acrylic',
  'LCD Digital', 'Resin Strap', 30, '30 m (3 ATM)',
  NULL, ARRAY['1/100s Stopwatch', 'Daily Alarm', 'LED Micro Light']::text[], 'unisex', ARRAY['digital', 'retro_vintage']::text[], 'https://www.casio.com/in/watches/',
  '2026-12-04', 99, 'published', false
FROM public.brands b
WHERE b.slug = 'casio'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'A158WA Vintage Steel', 'casio-a158wa-vintage', 'A158WA', 'A158WA-1DF', 'Vintage',
  'in_stock', 'digital', 1695, NULL, '2026-12-04',
  'digital', 'quartz', 'Casio', 'Module 593',
  NULL, NULL,
  33.2, 8.2, 36.8, 18,
  'Resin Chrome-Plated', 'brass_alloy_resin', 'Resin Glass', 'acrylic',
  'LCD Digital', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, ARRAY['Stopwatch', 'Alarm']::text[], 'unisex', ARRAY['digital', 'retro_vintage']::text[], 'https://www.casio.com/in/watches/vintage/',
  '2026-12-04', 97, 'published', false
FROM public.brands b
WHERE b.slug = 'casio'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Duro MDV-106 Marlin', 'casio-duro-mdv-106', 'MDV-106', 'MDV106-1AV', 'Duro',
  'in_stock', 'diver', 6995, 8495, '2026-12-04',
  'quartz', 'quartz', 'Miyota', 'Casio Module 2784',
  NULL, NULL,
  44.2, 12.1, 48.5, 22,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Sunray Black', 'Resin Strap', 200, '200 m (20 ATM)',
  'Unidirectional 120-click', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.casio.com/in/watches/',
  '2026-12-04', 95, 'published', false
FROM public.brands b
WHERE b.slug = 'casio'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'GA-2100 CasiOak', 'g-shock-ga-2100-casioak', 'GA-2100', 'GA-2100-1A1DR', 'Carbon Core Guard',
  'in_stock', 'everyday', 9995, NULL, '2026-12-04',
  'quartz', 'quartz', 'Casio', 'Module 5611',
  NULL, NULL,
  45.4, 11.8, 48.5, 16,
  'Carbon Core Guard / Resin', 'brass_alloy_resin', 'Mineral Glass', 'hardlex_mineral',
  'Stealth Matte Black', 'Resin Strap', 200, '200 m (20 ATM)',
  NULL, ARRAY['World Time', 'Stopwatch', 'Countdown Timer', 'Dual LED']::text[], 'unisex', ARRAY['ana_digi', 'diver']::text[], 'https://www.casio.com/in/watches/gshock/',
  '2026-12-04', 97, 'published', false
FROM public.brands b
WHERE b.slug = 'g-shock'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'DW-5600E Square Origin', 'g-shock-dw-5600', 'DW-5600E', 'DW-5600E-1V', 'Origin',
  'in_stock', 'digital', 5995, 7995, '2026-12-04',
  'digital', 'quartz', 'Casio', 'Module 3229 / 3525',
  NULL, NULL,
  42.8, 13.4, 48.9, 16,
  'Resin', 'brass_alloy_resin', 'Mineral Glass', 'hardlex_mineral',
  'Square Digital', 'Resin Strap', 200, '200 m (20 ATM)',
  NULL, ARRAY['Stopwatch', 'Countdown Timer', 'Alarm']::text[], 'unisex', ARRAY['digital', 'retro_vintage']::text[], 'https://www.casio.com/in/watches/gshock/',
  '2026-12-04', 94, 'published', false
FROM public.brands b
WHERE b.slug = 'g-shock'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Marlin Automatic 40mm', 'timex-marlin-automatic', 'TW2T22700', 'TW2T22700', 'Marlin',
  'in_stock', 'dress', 19995, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Miyota', 'Miyota 8215 Automatic',
  42, '42 hours',
  40, 13, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Domed Acrylic', 'acrylic',
  'Burgundy / Silver', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'dress', 'retro_vintage']::text[], 'https://www.timexindia.com/',
  '2026-12-04', 88, 'published', false
FROM public.brands b
WHERE b.slug = 'timex'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Q Timex 1979 Reissue', 'timex-q-reissue', 'TW2T80700', 'TW2T80700', 'Q Timex',
  'in_stock', 'everyday', 14995, NULL, '2026-12-04',
  'quartz', 'quartz', 'Seiko Instruments', 'Seiko PC33',
  NULL, NULL,
  38, 11.5, 45, 18,
  'Stainless Steel', 'steel_316l', 'Domed Acrylic', 'acrylic',
  'Navy Pepsi', 'Stainless Steel Bracelet', 50, '50 m (5 ATM)',
  'Bidirectional Aluminum', '{}'::text[], 'unisex', ARRAY['analog', 'retro_vintage', 'diver']::text[], 'https://www.timexindia.com/',
  '2026-12-04', 89, 'published', false
FROM public.brands b
WHERE b.slug = 'timex'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Expedition Scout 40mm', 'timex-expedition-scout', 'TW4B04700', 'TW4B04700', 'Expedition',
  'in_stock', 'field', 5495, NULL, '2026-12-04',
  'quartz', 'quartz', 'Timex', 'Timex Quartz Indiglo',
  NULL, NULL,
  40, 11, 48.5, 20,
  'Low-Lead Brass Matte', 'brass_alloy_resin', 'Mineral Glass', 'hardlex_mineral',
  'Olive Field Green', 'Leather / Fabric Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'field_pilot']::text[], 'https://www.timexindia.com/',
  '2026-12-04', 86, 'published', false
FROM public.brands b
WHERE b.slug = 'timex'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, '5 Sports SRPD55 Automatic', 'seiko-5-sports-srpd', 'SRPD55K1', 'SRPD55K1', '5 Sports',
  'in_stock', 'everyday', 26500, 28000, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko 4R36',
  41, '41 hours',
  42.5, 13.4, 46, 22,
  '316L Stainless Steel', 'steel_316l', 'Hardlex Crystal', 'hardlex_mineral',
  'Glossy Black', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, ARRAY['Day', 'Date']::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.seikowatches.com/in-en',
  '2026-12-04', 96, 'published', false
FROM public.brands b
WHERE b.slug = 'seiko'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, '5 Sports GMT SSK003 Blueberry', 'seiko-5-gmt-ssk003', 'SSK003K1', 'SSK003K1', '5 Sports SKX GMT',
  'in_stock', 'gmt', 45000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko 4R34',
  41, '41 hours',
  42.5, 13.6, 46, 22,
  '316L Stainless Steel', 'steel_316l', 'Hardlex Crystal', 'hardlex_mineral',
  'Midnight Blueberry', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  '24-hour bi-directional', ARRAY['Dual-Time GMT', 'Date']::text[], 'men', ARRAY['analog', 'gmt_world_time', 'diver']::text[], 'https://www.seikowatches.com/in-en',
  '2026-12-04', 97, 'published', false
FROM public.brands b
WHERE b.slug = 'seiko'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Presage Cocktail Time SRPB41', 'seiko-presage-cocktail-srpb41', 'SRPB41J1', 'SRPB41J1', 'Presage Cocktail Time',
  'in_stock', 'dress', 45000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko', 'Seiko 4R35',
  41, '41 hours',
  40.5, 11.8, 47.5, 20,
  '316L Stainless Steel', 'steel_316l', 'Box-Shaped Hardlex Crystal', 'hardlex_mineral',
  'Blue Moon Sunburst', 'Stainless Steel Bracelet', 50, '50 m (5 ATM)',
  NULL, ARRAY['Date']::text[], 'men', ARRAY['analog', 'dress']::text[], 'https://www.seikowatches.com/in-en',
  '2026-12-04', 95, 'published', false
FROM public.brands b
WHERE b.slug = 'seiko'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Tsuyosa Automatic NJ0150', 'citizen-tsuyosa-nj0150', 'NJ0150-81L', 'NJ0150-81L', 'Tsuyosa',
  'in_stock', 'everyday', 34900, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Citizen Miyota', 'Miyota 8210',
  40, '40 hours',
  40, 11.7, 45, NULL,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Sunray Blue / Yellow', 'Integrated Stainless Steel Bracelet', 50, '50 m (5 ATM)',
  NULL, ARRAY['Date (Magnified)']::text[], 'unisex', ARRAY['analog', 'dress', 'retro_vintage']::text[], 'https://www.citizenwatches.co.in/',
  '2026-12-04', 96, 'published', false
FROM public.brands b
WHERE b.slug = 'citizen'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Bambino Version 2', 'orient-bambino-v2', 'FAC00009N0', 'FAC00009N0', 'Classic & Simple Style',
  'in_stock', 'dress', 18500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Orient', 'Orient F6724',
  40, '40 hours',
  40.5, 11.8, 46.8, 21,
  '316L Stainless Steel', 'steel_316l', 'Domed Mineral Glass', 'hardlex_mineral',
  'Cream Vintage Roman', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, ARRAY['Date']::text[], 'men', ARRAY['analog', 'dress', 'retro_vintage']::text[], 'https://www.orientwatchusa.com/',
  '2026-12-04', 94, 'published', false
FROM public.brands b
WHERE b.slug = 'orient'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'PRX Powermatic 80', 'tissot-prx-powermatic-80', 'T137.407', 'T137.407.11.041.00', 'T-Classic PRX',
  'in_stock', 'everyday', 69500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'ETA / Tissot', 'Powermatic 80.111',
  80, '80 hours',
  40, 10.9, 44.6, 12,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Tapisserie Navy Blue', 'Integrated Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, ARRAY['Date', 'Nivachron Balance']::text[], 'unisex', ARRAY['analog', 'dress', 'retro_vintage']::text[], 'https://www.tissotwatches.com/en-in/',
  '2026-12-04', 98, 'published', false
FROM public.brands b
WHERE b.slug = 'tissot'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Promaster Marine Eco-Drive', 'citizen-promaster-eco-drive', 'BN0150', 'BN0150-28E', 'Promaster Marine',
  'in_stock', 'diver', 24900, 28900, '2026-12-04',
  'solar_quartz', 'quartz', 'Citizen', 'Citizen E168 Eco-Drive',
  NULL, NULL,
  44, 11.5, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Dive Matte Black', 'Resin Strap', 200, '200 m (20 ATM)',
  'Unidirectional ISO 6425', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.citizenwatches.co.in/',
  '2026-12-04', 88, 'published', false
FROM public.brands b
WHERE b.slug = 'citizen'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Marlin Hand-Wound 34mm', 'timex-marlin-mechanical', 'TW2R47900', 'TW2R47900', 'Marlin 1960s',
  'in_stock', 'dress', 15995, NULL, '2026-12-04',
  'manual', 'mechanical', 'Timex', 'Hand-Wound 20-Jewel',
  40, '40 hours',
  34, 10, 41, 18,
  'Stainless Steel', 'steel_316l', 'Acrylic', 'acrylic',
  'Champagne Sunburst', 'Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'women', ARRAY['analog', 'dress', 'retro_vintage']::text[], 'https://www.timexindia.com/',
  '2026-12-04', 83, 'published', false
FROM public.brands b
WHERE b.slug = 'timex'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Mechanical Automatic 100m', 'alba-mechanical-al4321x1', 'AL4321X1', 'AL4321X1', 'Alba Mechanical',
  'in_stock', 'everyday', 11500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Seiko Instruments', 'Y676 Automatic',
  41, '41 hours',
  41, 12.2, 47.5, 20,
  'Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Deep Forest Green', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'everyday']::text[], 'https://www.alba-watches.com/',
  '2026-12-04', 84, 'published', false
FROM public.brands b
WHERE b.slug = 'alba'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Royal Oak Selfwinding 41', 'audemars-piguet-royal-oak-15510st', '15510ST', '15510ST.OO.1320ST.06', 'Royal Oak',
  'in_stock', 'everyday', 2850000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Audemars Piguet', 'AP Calibre 4302',
  70, '70 hours',
  41, 10.5, 51, 24,
  'Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Bleu Nuit Grande Tapisserie', 'Integrated Steel Bracelet', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'everyday']::text[], 'https://www.audemarspiguet.com/',
  '2026-12-04', 96, 'published', false
FROM public.brands b
WHERE b.slug = 'audemars-piguet'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Fifty Fathoms Bathyscaphe', 'blancpain-fifty-fathoms-bathyscaphe', '5000-1110', '5000-1110-B52A', 'Fifty Fathoms',
  'in_stock', 'diver', 1090000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Blancpain', 'Blancpain Calibre 1315',
  120, '120 hours',
  43, 13.4, 49.5, 23,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Meteor Grey', 'Sailcloth Strap', 300, '300 m (30 ATM)',
  'Ceramic Unidirectional', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.blancpain.com/',
  '2026-12-04', 88, 'published', false
FROM public.brands b
WHERE b.slug = 'blancpain'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Classique Automatic 5177', 'breguet-classique-5177', '5177BB', '5177BB/29/9V6', 'Classique',
  'in_stock', 'dress', 2450000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Breguet', 'Calibre 777Q',
  55, '55 hours',
  38, 8.8, 45.2, 20,
  '18K White Gold', 'precious_metal', 'Sapphire Crystal', 'sapphire',
  'Grand Feu Enamel Blue', 'Alligator Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.breguet.com/',
  '2026-12-04', 86, 'published', false
FROM public.brands b
WHERE b.slug = 'breguet'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Navitimer B01 Chronograph 41', 'breitling-navitimer-b01-41', 'AB0139211G1P1', 'AB0139211G1P1', 'Navitimer',
  'in_stock', 'chronograph', 810000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Breitling', 'Breitling 01 (COSC)',
  70, '70 hours',
  41, 13.6, 47, 22,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Silver Black Subdials', 'Leather Strap', 30, '30 m (3 ATM)',
  'Bidirectional Slide Rule', '{}'::text[], 'men', ARRAY['analog', 'chronograph']::text[], 'https://www.breitling.com/',
  '2026-12-04', 91, 'published', false
FROM public.brands b
WHERE b.slug = 'breitling'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Lunar Pilot Chronograph 43.5', 'bulova-lunar-pilot-43', '96K111', '96K111', 'Archive Series',
  'in_stock', 'chronograph', 64900, NULL, '2026-12-04',
  'quartz', 'quartz', 'Bulova', 'NP20 262 kHz High-Precision',
  17520, '24 months (262 kHz)',
  43.5, 13.2, 50.5, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Matte Black', 'Stainless Steel Bracelet', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'chronograph', 'retro_vintage']::text[], 'https://www.bulova.com/',
  '2026-12-04', 87, 'published', false
FROM public.brands b
WHERE b.slug = 'bulova'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Santos de Cartier Medium', 'cartier-santos-medium', 'WSSA0029', 'WSSA0029', 'Santos de Cartier',
  'in_stock', 'dress', 695000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Cartier', '1847 MC',
  42, '42 hours',
  35.1, 8.8, 41.9, 19,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Silvered Opaline Roman', 'QuickSwitch Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.cartier.com/',
  '2026-12-04', 95, 'published', false
FROM public.brands b
WHERE b.slug = 'cartier'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Tank Must Large', 'cartier-tank-must-large', 'WSTA0041', 'WSTA0041', 'Tank',
  'in_stock', 'dress', 335000, NULL, '2026-12-04',
  'quartz', 'quartz', 'Cartier', 'High Autonomy Quartz',
  70080, '8 years',
  25.5, 6.6, 33.7, 19,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Silvered Beaded', 'Calfskin Leather Strap', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.cartier.com/',
  '2026-12-04', 94, 'published', false
FROM public.brands b
WHERE b.slug = 'cartier'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Raider Sea King 41', 'favre-leuba-raider-sea-king', '00.10107.08.52.20', '00.10107.08.52.20', 'Raider',
  'in_stock', 'everyday', 155000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Sellita', 'FL301 (SW200 Base)',
  38, '38 hours',
  41, 12.2, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Midnight Blue', 'Stainless Steel Bracelet', 300, '300 m (30 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'everyday']::text[], 'https://www.favre-leuba.com/',
  '2026-12-04', 83, 'published', false
FROM public.brands b
WHERE b.slug = 'favre-leuba'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Heritage Automatic 38', 'fossil-heritage-automatic', 'ME3263', 'ME3263', 'Heritage',
  'in_stock', 'everyday', 22995, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Miyota', 'Miyota 8215',
  42, '42 hours',
  38, 11.5, 46, 20,
  'Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Champagne Sunburst', 'Stainless Steel Bracelet', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'retro_vintage']::text[], 'https://www.fossil.com/en-in/',
  '2026-12-04', 82, 'published', false
FROM public.brands b
WHERE b.slug = 'fossil'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Vanguard V41 Automatic', 'franck-muller-vanguard-v41', 'V 41 SC DT', 'V41SCDT', 'Vanguard',
  'in_stock', 'everyday', 980000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Franck Muller', 'MVT FM 0800',
  42, '42 hours',
  41, 12.7, 50, 24,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Brushed Black Relief', 'Rubber-Backed Alligator', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog']::text[], 'https://www.franckmuller.com/',
  '2026-12-04', 85, 'published', false
FROM public.brands b
WHERE b.slug = 'franck-muller'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Highlife Automatic COSC', 'frederique-constant-highlife-cosc', 'FC-303N4NH6B', 'FC-303N4NH6B', 'Highlife',
  'in_stock', 'everyday', 189000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Frederique Constant', 'FC-303 (COSC)',
  38, '38 hours',
  41, 10.8, 46, 24,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Navy Globe Pattern', 'Integrated Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'dress']::text[], 'https://frederiqueconstant.com/',
  '2026-12-04', 87, 'published', false
FROM public.brands b
WHERE b.slug = 'frederique-constant'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Laureato 42mm', 'girard-perregaux-laureato-42', '81010-11-431-11A', '81010-11-431-11A', 'Laureato',
  'in_stock', 'everyday', 1320000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Girard-Perregaux', 'GP01800',
  54, '54 hours',
  42, 10.68, 49.5, 25,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Blue Clous de Paris', 'Integrated Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'everyday']::text[], 'https://www.girard-perregaux.com/',
  '2026-12-04', 89, 'published', false
FROM public.brands b
WHERE b.slug = 'girard-perregaux'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'PanoMaticLunar 40', 'glashutte-original-panomaticlunar', '1-90-02-46-32-61', '1-90-02-46-32-61', 'Pano',
  'in_stock', 'dress', 1020000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Glashutte Original', 'Calibre 90-02',
  42, '42 hours',
  40, 12.7, 47, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Galvanized Blue', 'Alligator Leather Strap', 50, '50 m (5 ATM)',
  NULL, ARRAY['Panorama Date', 'Moonphase']::text[], 'men', ARRAY['analog', 'dress']::text[], 'https://www.glashuette-original.com/',
  '2026-12-04', 90, 'published', false
FROM public.brands b
WHERE b.slug = 'glashutte-original'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Heritage Snowflake SBGA211', 'grand-seiko-snowflake-sbga211', 'SBGA211', 'SBGA211', 'Heritage',
  'in_stock', 'everyday', 560000, NULL, '2026-12-04',
  'spring_drive', 'other', 'Grand Seiko', '9R65 Spring Drive',
  72, '72 hours',
  41, 12.5, 49, 20,
  'High-Intensity Titanium', 'titanium_ceramic', 'Sapphire Crystal', 'sapphire',
  'Snowflake Textured White', 'Titanium Bracelet', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'dress']::text[], 'https://www.grand-seiko.com/in-en',
  '2026-12-04', 96, 'published', false
FROM public.brands b
WHERE b.slug = 'grand-seiko'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Khaki Field Mechanical 38', 'hamilton-khaki-field-mechanical', 'H69439931', 'H69439931', 'Khaki Field',
  'in_stock', 'field', 59000, NULL, '2026-12-04',
  'manual', 'mechanical', 'Hamilton / ETA', 'H-50 Hand-Wound',
  80, '80 hours',
  38, 9.5, 47, 20,
  'Sandblasted Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Matte Black', 'NATO Textile Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'field']::text[], 'https://www.hamiltonwatch.com/',
  '2026-12-04', 93, 'published', false
FROM public.brands b
WHERE b.slug = 'hamilton'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Big Bang Unico Titanium 42', 'hublot-big-bang-unico-titanium', '441.NX.1171.RX', '441.NX.1171.RX', 'Big Bang',
  'in_stock', 'chronograph', 1850000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Hublot Nyon', 'HUB1280 Unico Flyback',
  72, '72 hours',
  42, 14.5, 50, 24,
  'Grade 5 Titanium', 'titanium_ceramic', 'Sapphire Crystal', 'sapphire',
  'Matte Black Skeleton', 'Structured Natural Rubber', 100, '100 m (10 ATM)',
  NULL, ARRAY['Flyback Chronograph', 'Column Wheel']::text[], 'men', ARRAY['analog', 'chronograph', 'skeleton']::text[], 'https://www.hublot.com/',
  '2026-12-04', 90, 'published', false
FROM public.brands b
WHERE b.slug = 'hublot'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Classic Fusion Titanium 42', 'hublot-classic-fusion-titanium', '542.NX.1171.RX', '542.NX.1171.RX', 'Classic Fusion',
  'in_stock', 'everyday', 760000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Hublot', 'HUB1110',
  48, '48 hours',
  42, 9.85, 49, 23,
  'Satin Titanium', 'titanium_ceramic', 'Sapphire Crystal', 'sapphire',
  'Matte Black', 'Black Lined Rubber Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'everyday']::text[], 'https://www.hublot.com/',
  '2026-12-04', 89, 'published', false
FROM public.brands b
WHERE b.slug = 'hublot'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Pilot''s Watch Mark XX', 'iwc-pilots-watch-mark-xx', 'IW328201', 'IW328201', 'Pilot''s Watches',
  'in_stock', 'pilot', 515000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'IWC Schaffhausen', 'IWC 32111',
  120, '120 hours',
  40, 10.8, 49.2, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Matte Black', 'EasX-CHANGE Calfskin Strap', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'field']::text[], 'https://www.iwc.com/',
  '2026-12-04', 92, 'published', false
FROM public.brands b
WHERE b.slug = 'iwc-schaffhausen'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Reverso Classic Medium Duoface', 'jaeger-lecoultre-reverso-classic', 'Q2458422', 'Q2458422', 'Reverso',
  'in_stock', 'dress', 1120000, NULL, '2026-12-04',
  'manual', 'mechanical', 'Jaeger-LeCoultre', 'Calibre 854A/2',
  42, '42 hours',
  25.5, 9.6, 42.9, 19,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Silver Guilloche / Black', 'Fagliano Calfskin Strap', 30, '30 m (3 ATM)',
  NULL, ARRAY['Dual Time Duoface', 'Reversible Case']::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.jaeger-lecoultre.com/',
  '2026-12-04', 93, 'published', false
FROM public.brands b
WHERE b.slug = 'jaeger-lecoultre'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Max Bill Automatic 38', 'junghans-max-bill-automatic', '27/4700.02', '027/4700.02', 'Max Bill',
  'in_stock', 'dress', 138000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Junghans', 'J800.1',
  38, '38 hours',
  38, 10, 40, 20,
  'Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Matte Silver White', 'Calfskin Leather Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.junghans.de/en/',
  '2026-12-04', 88, 'published', false
FROM public.brands b
WHERE b.slug = 'junghans'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Spirit Zulu Time 39', 'longines-spirit-zulu-time-39', 'L3.802.4.53.6', 'L3.802.4.53.6', 'Spirit',
  'in_stock', 'gmt', 315000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Longines', 'L844.4 (COSC)',
  72, '72 hours',
  39, 13.5, 46.8, 21,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Anthracite Matte', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  'Ceramic Bidirectional 24h', ARRAY['Flyer GMT', 'Silicon Balance Spring']::text[], 'men', ARRAY['analog', 'gmt']::text[], 'https://www.longines.com/en-in/',
  '2026-12-04', 94, 'published', false
FROM public.brands b
WHERE b.slug = 'longines'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'HydroConquest Ceramic 41', 'longines-hydroconquest-41', 'L3.781.4.96.6', 'L3.781.4.96.6', 'HydroConquest',
  'in_stock', 'diver', 175000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Longines', 'L888',
  72, '72 hours',
  41, 11.9, 50, 21,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Sunray Blue', 'Stainless Steel Bracelet', 300, '300 m (30 ATM)',
  'Ceramic Unidirectional', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.longines.com/en-in/',
  '2026-12-04', 90, 'published', false
FROM public.brands b
WHERE b.slug = 'longines'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Aikon Automatic 42', 'maurice-lacroix-aikon-42', 'AI6008-SS002-430-1', 'AI6008-SS002-430-1', 'Aikon',
  'in_stock', 'everyday', 218000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Maurice Lacroix', 'ML115',
  38, '38 hours',
  42, 11, 48, 25,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Blue Clous de Paris', 'Integrated Steel Bracelet', 200, '200 m (20 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'everyday']::text[], 'https://www.mauricelacroix.com/',
  '2026-12-04', 86, 'published', false
FROM public.brands b
WHERE b.slug = 'maurice-lacroix'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Ocean Star 200C', 'mido-ocean-star-200c', 'M042.430.11.091.00', 'M0424301109100', 'Ocean Star',
  'in_stock', 'diver', 118000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Mido / ETA', 'Mido Calibre 80',
  80, '80 hours',
  42.5, 12.3, 49, 22,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Ripple Matte Green', 'Stainless Steel Bracelet', 200, '200 m (20 ATM)',
  'Ceramic Unidirectional', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.midowatches.com/',
  '2026-12-04', 87, 'published', false
FROM public.brands b
WHERE b.slug = 'mido'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, '1858 Iced Sea Automatic', 'montblanc-1858-iced-sea', '129371', 'MB129371', '1858',
  'in_stock', 'diver', 318000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Montblanc', 'MB 24.17',
  38, '38 hours',
  41, 12.9, 49, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Glacier Blue Gratte-Boise', 'Tapered Steel Bracelet', 300, '300 m (30 ATM)',
  'Bi-Color Ceramic', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.montblanc.com/en-in',
  '2026-12-04', 85, 'published', false
FROM public.brands b
WHERE b.slug = 'montblanc'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Tangente 38', 'nomos-tangente-38', '164', 'Ref. 164', 'Tangente',
  'in_stock', 'dress', 195000, NULL, '2026-12-04',
  'manual', 'mechanical', 'Nomos Glashutte', 'Nomos Alpha',
  43, '43 hours',
  37.5, 6.8, 47.7, 19,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Galvanized White Silver', 'Horween Shell Cordovan', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://nomos-glashuette.com/',
  '2026-12-04', 89, 'published', false
FROM public.brands b
WHERE b.slug = 'nomos-glashutte'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Speedmaster Moonwatch Professional', 'omega-speedmaster-moonwatch', '310.30.42.50.01.002', '310.30.42.50.01.002', 'Speedmaster',
  'in_stock', 'chronograph', 765000, NULL, '2026-12-04',
  'manual', 'mechanical', 'Omega', 'Co-Axial 3861 (METAS)',
  50, '50 hours',
  42, 13.2, 47.5, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Step Black', 'Brushed Steel Bracelet', 50, '50 m (5 ATM)',
  'Anodized Tachymeter', '{}'::text[], 'men', ARRAY['analog', 'chronograph']::text[], 'https://www.omegawatches.com/',
  '2026-12-04', 98, 'published', false
FROM public.brands b
WHERE b.slug = 'omega'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Seamaster Diver 300M', 'omega-seamaster-diver-300m', '210.30.42.20.03.001', '210.30.42.20.03.001', 'Seamaster',
  'in_stock', 'diver', 590000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Omega', 'Co-Axial 8800 (METAS)',
  55, '55 hours',
  42, 13.6, 49.9, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Laser-Engraved Wave Blue', 'Stainless Steel Bracelet', 300, '300 m (30 ATM)',
  'Ceramic Unidirectional', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.omegawatches.com/',
  '2026-12-04', 97, 'published', false
FROM public.brands b
WHERE b.slug = 'omega'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Kamasu 200m Automatic', 'orient-kamasu-ra-aa0002l', 'RA-AA0002L', 'RA-AA0002L19B', 'Mako / Kamasu',
  'in_stock', 'diver', 28500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Orient / Epson', 'Orient F6922',
  40, '40 hours',
  41.8, 12.8, 46.8, 22,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Sunburst Blue', 'Stainless Steel Bracelet', 200, '200 m (20 ATM)',
  '120-Click Unidirectional', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.orient-watch.com/',
  '2026-12-04', 92, 'published', false
FROM public.brands b
WHERE b.slug = 'orient'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Big Crown Pointer Date', 'oris-big-crown-pointer-date', '01 754 7741 4065', '01 754 7741 4065-07 5 20 63', 'Big Crown',
  'in_stock', 'pilot', 215000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Oris', 'Oris 754',
  41, '41 hours',
  40, 11.7, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Cervo Volante Blue', 'Deer Leather Strap', 50, '50 m (5 ATM)',
  NULL, ARRAY['Pointer Date']::text[], 'unisex', ARRAY['analog', 'field', 'retro_vintage']::text[], 'https://www.oris.ch/',
  '2026-12-04', 91, 'published', false
FROM public.brands b
WHERE b.slug = 'oris'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Aquis Date Calibre 400', 'oris-aquis-date-calibre-400', '01 400 7769 4135', '01 400 7769 4135-07 8 22 09PEB', 'Aquis',
  'in_stock', 'diver', 345000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Oris', 'Oris Calibre 400',
  120, '120 hours',
  41.5, 13.1, 48, 22,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Ocean Blue', 'Integrated Steel Bracelet', 300, '300 m (30 ATM)',
  'Ceramic Unidirectional', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.oris.ch/',
  '2026-12-04', 89, 'published', false
FROM public.brands b
WHERE b.slug = 'oris'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Luminor Marina PAM01312', 'panerai-luminor-marina-pam01312', 'PAM01312', 'PAM01312', 'Luminor',
  'in_stock', 'diver', 795000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Panerai', 'Calibre P.9010',
  72, '72 hours',
  44, 15.6, 53, 24,
  'AISI 316L Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Matte Black Sandwich', 'Alligator Leather Strap', 300, '300 m (30 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.panerai.com/',
  '2026-12-04', 89, 'published', false
FROM public.brands b
WHERE b.slug = 'panerai'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Calatrava Ref. 6119R', 'patek-philippe-calatrava-6119r', '6119R-001', '6119R-001', 'Calatrava',
  'in_stock', 'dress', 3150000, NULL, '2026-12-04',
  'manual', 'mechanical', 'Patek Philippe', 'Calibre 30-255 PS',
  65, '65 hours',
  39, 8.08, 46.9, 21,
  '18K Rose Gold', 'precious_metal', 'Sapphire Crystal', 'sapphire',
  'Silvery Grained', 'Alligator Leather Strap', 30, '30 m (3 ATM)',
  'Clous de Paris Hobnail', '{}'::text[], 'men', ARRAY['analog', 'dress']::text[], 'https://www.patek.com/',
  '2026-12-04', 94, 'published', false
FROM public.brands b
WHERE b.slug = 'patek-philippe'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Piaget Polo Date 42mm', 'piaget-polo-date-42', 'G0A41002', 'G0A41002', 'Piaget Polo',
  'in_stock', 'everyday', 1180000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Piaget', '1110P Manufacture',
  50, '50 hours',
  42, 9.4, 47, 22,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Guilloche Blue', 'Integrated Steel Bracelet', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'dress']::text[], 'https://www.piaget.com/',
  '2026-12-04', 86, 'published', false
FROM public.brands b
WHERE b.slug = 'piaget'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Captain Cook Automatic 42', 'rado-captain-cook-42', 'R32505203', 'R32505203', 'Captain Cook',
  'in_stock', 'diver', 229900, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Rado / ETA', 'Rado R763 (Nivachron)',
  80, '80 hours',
  42, 12.3, 48.6, 21,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Sunray Blue', 'Beads-of-Rice Steel Bracelet', 300, '300 m (30 ATM)',
  'High-Tech Ceramic', '{}'::text[], 'men', ARRAY['analog', 'diver', 'retro_vintage']::text[], 'https://www.rado.com/en_in/',
  '2026-12-04', 92, 'published', false
FROM public.brands b
WHERE b.slug = 'rado'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Millesime Automatic Small Seconds', 'raymond-weil-millesime-39', '2930-STC-65001', '2930-STC-65001', 'Millesime',
  'in_stock', 'dress', 199000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Raymond Weil', 'RW4251',
  41, '41 hours',
  39.5, 10.25, 46, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Silver Sector', 'Calfskin Leather Strap', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.raymond-weil.com/',
  '2026-12-04', 85, 'published', false
FROM public.brands b
WHERE b.slug = 'raymond-weil'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'RM 67-01 Extra Flat Automatic', 'richard-mille-rm67-01', 'RM 67-01', 'RM 67-01 TI', 'RM 67',
  'in_stock', 'everyday', 18500000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Richard Mille', 'CRMA6 Skeleton',
  50, '50 hours',
  38.7, 7.75, 47.5, 22,
  'Grade 5 Titanium', 'titanium_ceramic', 'Sapphire Crystal', 'sapphire',
  'Skeletonized Openworked', 'Technical Fabric / Rubber', 50, '50 m (5 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'skeleton']::text[], 'https://www.richardmille.com/',
  '2026-12-04', 91, 'published', false
FROM public.brands b
WHERE b.slug = 'richard-mille'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Submariner No-Date 124060', 'rolex-submariner-124060', '124060', '124060', 'Submariner',
  'in_stock', 'diver', 915000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Rolex Geneva', 'Rolex 3230 (COSC)',
  70, '70 hours',
  41, 12.3, 47.6, 21,
  'Oystersteel 904L', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Gloss Lacquered Black', 'Oyster Bracelet Glidelock', 300, '300 m (30 ATM)',
  'Cerachrom Ceramic', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.rolex.com/',
  '2026-12-04', 99, 'published', false
FROM public.brands b
WHERE b.slug = 'rolex'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Datejust 36 126234', 'rolex-datejust-36-126234', '126234', '126234', 'Datejust',
  'in_stock', 'everyday', 890000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Rolex Geneva', 'Rolex 3235 (COSC)',
  70, '70 hours',
  36, 11.7, 43.3, 20,
  'Oystersteel & White Gold', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Sunburst Bright Blue', 'Jubilee Steel Bracelet', 100, '100 m (10 ATM)',
  '18K White Gold Fluted', '{}'::text[], 'unisex', ARRAY['analog', 'dress']::text[], 'https://www.rolex.com/',
  '2026-12-04', 98, 'published', false
FROM public.brands b
WHERE b.slug = 'rolex'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Cosmograph Daytona 126500LN', 'rolex-daytona-126500ln', '126500LN', '126500LN', 'Cosmograph Daytona',
  'in_stock', 'chronograph', 1480000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Rolex Geneva', 'Rolex 4131 (COSC)',
  72, '72 hours',
  40, 11.9, 47.2, 20,
  'Oystersteel 904L', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'White Panda Black Rings', 'Oyster Bracelet', 100, '100 m (10 ATM)',
  'Cerachrom Tachymeter', '{}'::text[], 'men', ARRAY['analog', 'chronograph']::text[], 'https://www.rolex.com/',
  '2026-12-04', 99, 'published', false
FROM public.brands b
WHERE b.slug = 'rolex'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, '556 I Instrument Automatic', 'sinn-556-i', '556.010', '556.010', '556',
  'in_stock', 'field', 145000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Sellita', 'SW200-1 Top Grade',
  38, '38 hours',
  38.5, 11, 45.5, 20,
  'Satin Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Glossy Black', 'H-Link Steel Bracelet', 200, '200 m (20 ATM)',
  NULL, '{}'::text[], 'unisex', ARRAY['analog', 'field']::text[], 'https://www.sinn.de/en/',
  '2026-12-04', 90, 'published', false
FROM public.brands b
WHERE b.slug = 'sinn'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Sistem51 Irony', 'swatch-sistem51-irony', 'YIS401G', 'YIS401G', 'Sistem51',
  'in_stock', 'everyday', 21500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Swatch Group', 'Sistem51 51-Part Auto',
  90, '90 hours',
  42, 13.8, 50, 20,
  '316L Stainless Steel', 'steel_316l', 'Mineral Glass', 'hardlex_mineral',
  'Sunburst Blue', 'Stainless Steel Bracelet', 30, '30 m (3 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'everyday']::text[], 'https://www.swatch.com/en-in/',
  '2026-12-04', 84, 'published', false
FROM public.brands b
WHERE b.slug = 'swatch'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Carrera Chronograph Glassbox 39', 'tag-heuer-carrera-39', 'CBS2210.FC6534', 'CBS2210.FC6534', 'Carrera',
  'in_stock', 'chronograph', 645000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'TAG Heuer', 'TH20-00',
  80, '80 hours',
  39, 13.9, 46, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Reverse Panda Black', 'Perforated Calfskin Strap', 100, '100 m (10 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'chronograph']::text[], 'https://www.tagheuer.com/in/en/',
  '2026-12-04', 92, 'published', false
FROM public.brands b
WHERE b.slug = 'tag-heuer'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Aquaracer Professional 300', 'tag-heuer-aquaracer-300', 'WBP5110.BA0013', 'WBP5110.BA0013', 'Aquaracer',
  'in_stock', 'diver', 385000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'TAG Heuer', 'TH31-00 (COSC)',
  80, '80 hours',
  42, 12, 48, 21,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Wavy Black', 'Steel Bracelet Micro-Adjust', 300, '300 m (30 ATM)',
  '12-Facet Ceramic', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.tagheuer.com/in/en/',
  '2026-12-04', 90, 'published', false
FROM public.brands b
WHERE b.slug = 'tag-heuer'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Black Bay 58', 'tudor-black-bay-58', 'M79030N-0001', 'M79030N-0001', 'Black Bay',
  'in_stock', 'diver', 368000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Kenissi / Tudor', 'MT5402 (COSC)',
  70, '70 hours',
  39, 11.9, 47.7, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Gilt Matte Black', 'Riveted Steel Bracelet', 200, '200 m (20 ATM)',
  'Anodized Gilt Unidirectional', '{}'::text[], 'unisex', ARRAY['analog', 'diver', 'retro_vintage']::text[], 'https://www.tudorwatch.com/',
  '2026-12-04', 97, 'published', false
FROM public.brands b
WHERE b.slug = 'tudor'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Pelagos 39 Titanium', 'tudor-pelagos-39', 'M25407N-0001', 'M25407N-0001', 'Pelagos',
  'in_stock', 'diver', 428000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Kenissi / Tudor', 'MT5400 (COSC)',
  70, '70 hours',
  39, 11.8, 47, 21,
  'Grade 2 Titanium', 'titanium_ceramic', 'Sapphire Crystal', 'sapphire',
  'Sunray Satin Black', 'Titanium T-Fit Bracelet', 200, '200 m (20 ATM)',
  'Sunburst Ceramic', '{}'::text[], 'men', ARRAY['analog', 'diver']::text[], 'https://www.tudorwatch.com/',
  '2026-12-04', 95, 'published', false
FROM public.brands b
WHERE b.slug = 'tudor'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Marine Torpilleur 42', 'ulysse-nardin-marine-torpilleur', '1183-310-3/43', '1183-310-3/43', 'Marine',
  'in_stock', 'everyday', 810000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Ulysse Nardin', 'UN-118 Silicon',
  60, '60 hours',
  42, 11.1, 49.5, 21,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Marine Blue', 'Alligator Leather Strap', 50, '50 m (5 ATM)',
  NULL, ARRAY['Power Reserve Indicator', 'Small Seconds']::text[], 'men', ARRAY['analog', 'dress']::text[], 'https://www.ulysse-nardin.com/',
  '2026-12-04', 84, 'published', false
FROM public.brands b
WHERE b.slug = 'ulysse-nardin'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Overseas Self-Winding 4520V', 'vacheron-constantin-overseas-4520v', '4520V/210A-B128', '4520V/210A-B128', 'Overseas',
  'in_stock', 'everyday', 2450000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Vacheron Constantin', 'Calibre 5100 (Geneva Seal)',
  60, '60 hours',
  41, 10.69, 49, 23,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Translucent Lacquered Blue', 'Quick-Change Steel Bracelet', 150, '150 m (15 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'everyday']::text[], 'https://www.vacheron-constantin.com/',
  '2026-12-04', 96, 'published', false
FROM public.brands b
WHERE b.slug = 'vacheron-constantin'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'I.N.O.X. Mechanical 43', 'victorinox-inox-mechanical-43', '241835', '241835', 'I.N.O.X.',
  'in_stock', 'field', 76500, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Sellita', 'Sellita SW200-1',
  38, '38 hours',
  43, 13.7, 51, 21,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Guilloche Navy Blue', 'Stainless Steel Bracelet', 200, '200 m (20 ATM)',
  NULL, '{}'::text[], 'men', ARRAY['analog', 'field']::text[], 'https://www.victorinox.com/en-IN/',
  '2026-12-04', 85, 'published', false
FROM public.brands b
WHERE b.slug = 'victorinox'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Chronomaster Sport 41', 'zenith-chronomaster-sport-41', '03.3100.3600/69.M3100', '03.3100.3600/69.M3100', 'Chronomaster',
  'in_stock', 'chronograph', 1030000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'Zenith', 'El Primero 3600 (5 Hz)',
  60, '60 hours',
  41, 13.6, 47, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'White Tricolor Counters', 'Stainless Steel Bracelet', 100, '100 m (10 ATM)',
  'Ceramic 1/10th-Sec Scale', ARRAY['1/10th-Second Chronograph', '36,000 vph']::text[], 'men', ARRAY['analog', 'chronograph']::text[], 'https://www.zenith-watches.com/',
  '2026-12-04', 94, 'published', false
FROM public.brands b
WHERE b.slug = 'zenith'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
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
  bezel, complications, gender, watch_styles, official_url,
  last_verified_at, popularity_score, status, is_sample
)
SELECT
  b.id, 'Super Sea Wolf Compression 53', 'zodiac-super-sea-wolf-53', 'ZO9291', 'ZO9291', 'Super Sea Wolf',
  'in_stock', 'diver', 128000, NULL, '2026-12-04',
  'automatic', 'mechanical', 'STP', 'STP 1-11',
  44, '44 hours',
  40, 13.6, 48, 20,
  '316L Stainless Steel', 'steel_316l', 'Sapphire Crystal', 'sapphire',
  'Matte Black / Aquamarine', 'Jubilee Steel Bracelet', 200, '200 m (20 ATM)',
  'Mineral-Capped Dive Bezel', '{}'::text[], 'men', ARRAY['analog', 'diver', 'retro_vintage']::text[], 'https://www.zodiacwatches.com/',
  '2026-12-04', 86, 'published', false
FROM public.brands b
WHERE b.slug = 'zodiac'
ON CONFLICT (slug) DO UPDATE SET
  brand_id = EXCLUDED.brand_id,
  name = EXCLUDED.name,
  price_inr = COALESCE(public.watches.price_inr, EXCLUDED.price_inr),
  calibre = COALESCE(public.watches.calibre, EXCLUDED.calibre),
  case_diameter_mm = COALESCE(public.watches.case_diameter_mm, EXCLUDED.case_diameter_mm),
  lug_to_lug_mm = COALESCE(public.watches.lug_to_lug_mm, EXCLUDED.lug_to_lug_mm),
  water_resistance_m = COALESCE(public.watches.water_resistance_m, EXCLUDED.water_resistance_m),
  water_resistance_display = COALESCE(public.watches.water_resistance_display, EXCLUDED.water_resistance_display),
  status = 'published',
  is_sample = false;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
