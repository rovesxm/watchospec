import worldBrandsData from "@/data/worldBrands.json";

export interface BrandMilestone {
  year: string;
  title: string;
  detail: string;
}

export interface IconicModelRef {
  name: string;
  slug?: string;
  compareQuery: string;
  highlight: string;
}

export interface BrandStoryEntry {
  slug: string;
  name: string;
  country: string;
  foundingYear: number;
  founder?: string;
  specialty?: string;
  iconicCollections?: string[];
  tagline: string;
  officialUrl: string;
  summary: string;
  indiaConnect: string;
  signatureInnovations: string[];
  milestones: BrandMilestone[];
  iconicModels: IconicModelRef[];
}

export const BRAND_STORIES: BrandStoryEntry[] = [
  {
    slug: "alba",
    name: "Alba",
    country: "Japan · Tokyo",
    foundingYear: 1979,
    tagline: "Seiko Watch Corporation's Accessible Mechanical & Everyday Line",
    officialUrl: "https://www.alba-watches.com/",
    summary:
      "Launched by Seiko Watch Corporation in Tokyo in 1979, Alba brings Seiko-engineered mechanical and quartz reliability to clean, everyday wristwatches across Asia and India.",
    indiaConnect:
      "A gateway mechanical watch for young Indian collectors seeking genuine Seiko-derived automatic calibres under ₹12,000.",
    signatureInnovations: [
      "Seiko Y676 / 7S26-architecture automatic calibres",
      "Sunburst textured dials with exhibition casebacks",
      "High-durability stainless steel everyday sport cases",
    ],
    milestones: [
      { year: "1979", title: "Founded in Tokyo", detail: "Created by Seiko to serve style-driven everyday buyers across Asia." },
      { year: "1990s", title: "Alba Mechanical Expansion", detail: "Popularized affordable display-back automatics with Japanese movement QC." },
      { year: "2020s", title: "India Comeback", detail: "Re-emerged in India with AL4321X1 automatic dress-sport editions." },
    ],
    iconicModels: [
      { name: "Alba Mechanical Automatic", slug: "alba-mechanical-al4321x1", compareQuery: "Alba AL4321X1", highlight: "41mm · 100m · Y676 Auto" },
    ],
  },
  {
    slug: "argos",
    name: "Argos",
    country: "India · Mumbai",
    foundingYear: 2021,
    tagline: "Contemporary Indian Dress Automatics",
    officialUrl: "https://www.argoswatch.in/",
    summary:
      "Argos Watch Co. is an independent Indian microbrand focused on refined dress automatics pairing domed sapphire crystals, sweeping seconds, and compact 39–40mm silhouettes.",
    indiaConnect:
      "Designed for Indian formal wear and festive gifting with accessible automatic movements.",
    signatureInnovations: [
      "Domed sapphire glass in sub-₹15,000 dress automatics",
      "Suede-lined quick-release leather straps",
      "Compact 40mm dress-casual proportions",
    ],
    milestones: [
      { year: "2021", title: "Mumbai Launch", detail: "Debuted direct-to-collector Indian dress mechanicals." },
      { year: "2023", title: "Apollo III Release", detail: "Upgraded case finishing, sapphire crystal, and exhibition back." },
      { year: "2025", title: "Olympus Series", detail: "Added power-reserve indicator complication for Indian collectors." },
    ],
    iconicModels: [
      { name: "Argos Apollo III", slug: "argos-apollo-3", compareQuery: "Argos Apollo 3", highlight: "40mm · Sapphire · 40h Auto" },
    ],
  },
  {
    slug: "audemars-piguet",
    name: "Audemars Piguet",
    country: "Switzerland · Le Brassus",
    foundingYear: 1875,
    tagline: "Vallée de Joux Haute Horlogerie & Royal Oak Architect",
    officialUrl: "https://www.audemarspiguet.com/",
    summary:
      "Founded in 1875 by Jules Louis Audemars and Edward Auguste Piguet in Le Brassus, Audemars Piguet remains independent and family-owned. Its 1972 Gérald Genta-designed Royal Oak created the luxury steel integrated-bracelet genre.",
    indiaConnect:
      "Admired across India's collector circles for haute horlogerie finishing and the iconic octagonal Royal Oak silhouette.",
    signatureInnovations: [
      "1972 Royal Oak stainless steel luxury sport watch",
      "Ultra-thin Calibre 2121 and modern Calibre 4401 flyback chronograph",
      "Hand-tapisserie dial guilloché and integrated bracelet beveling",
    ],
    milestones: [
      { year: "1875", title: "Le Brassus Workshop", detail: "Audemars and Piguet partnered to craft grand complication movements." },
      { year: "1972", title: "Royal Oak Debut", detail: "Exposed white-gold screws and octagonal bezel revolutionized Swiss watchmaking." },
      { year: "1993", title: "Royal Oak Offshore", detail: "Pioneered oversized luxury sport chronographs." },
    ],
    iconicModels: [
      { name: "Royal Oak Selfwinding 15510ST", slug: "audemars-piguet-royal-oak-15510st", compareQuery: "Audemars Piguet Royal Oak 15510ST", highlight: "41mm · Calibre 4302 · 70h" },
    ],
  },
  {
    slug: "bangalore-watch-company",
    name: "Bangalore Watch Company",
    country: "India · Bengaluru",
    foundingYear: 2018,
    tagline: "India's Story-Driven Luxury Mechanical House",
    officialUrl: "https://www.bangalorewatchco.in/",
    summary:
      "Founded in 2018 in Bengaluru by Nirupesh Joshi and Mercy Amalraj, Bangalore Watch Company builds small-batch Swiss-powered mechanicals inspired by Indian aviation, cricket, and space exploration.",
    indiaConnect:
      "First modern Indian luxury watchmaker crafting original Type-21 aviation cases and space-grade materials.",
    signatureInnovations: [
      "Sellita SW200-1 Top-Grade & Elabore mechanical builds",
      "MIG-21 fuselage-derived dials and meteoritic/ceramic accents",
      "Hardened 1200 HV steel and sapphire AR treatment",
    ],
    milestones: [
      { year: "2018", title: "Bengaluru Studio Founded", detail: "Launched Renaissance Automatic paying tribute to 1960s India." },
      { year: "2020", title: "MACH 1 Aviation Series", detail: "Celebrated supersonic Indian Air Force heritage." },
      { year: "2022", title: "Apogee Space Watch", detail: "Honored ISRO and Indian orbital achievements." },
    ],
    iconicModels: [
      { name: "BWC MACH 1 Admiral", slug: "bangalore-watch-company-mach-1", compareQuery: "Bangalore Watch Company Mach 1", highlight: "40mm · Sapphire · 100m" },
    ],
  },
  {
    slug: "blancpain",
    name: "Blancpain",
    country: "Switzerland · Le Brassus",
    foundingYear: 1735,
    tagline: "World's Oldest Registered Watchmaker & Creator of the Fifty Fathoms",
    officialUrl: "https://www.blancpain.com/",
    summary:
      "Founded by Jehan-Jacques Blancpain in Villeret in 1735, Blancpain never produces quartz watches. In 1953 it introduced the Fifty Fathoms, establishing the blueprint for modern rotating-bezel mechanical dive watches.",
    indiaConnect:
      "Revered by Indian dive-watch enthusiasts for the Fifty Fathoms heritage and 120-hour twin-barrel movements.",
    signatureInnovations: [
      "1953 Fifty Fathoms lockable unidirectional dive bezel",
      "120-hour / 5-day power-reserve Calibre 1315",
      "Domed sapphire bezel inserts and silicon hairsprings",
    ],
    milestones: [
      { year: "1735", title: "Villeret Founding", detail: "Jehan-Jacques Blancpain registered his horological workshop." },
      { year: "1953", title: "Fifty Fathoms", detail: "Created for French Navy combat divers with 91m rating and anti-magnetic shield." },
      { year: "2013", title: "Bathyscaphe Revival", detail: "Introduced ceramic-cased 300m daily diver." },
    ],
    iconicModels: [
      { name: "Fifty Fathoms Bathyscaphe", slug: "blancpain-fifty-fathoms-bathyscaphe", compareQuery: "Blancpain Fifty Fathoms Bathyscaphe", highlight: "43mm · 300m · 120h Auto" },
    ],
  },
  {
    slug: "breguet",
    name: "Breguet",
    country: "Switzerland · L'Abbaye",
    foundingYear: 1775,
    tagline: "Inventor of the Tourbillon, Breguet Hands & Guilloché Dials",
    officialUrl: "https://www.breguet.com/",
    summary:
      "Founded by Abraham-Louis Breguet in Paris in 1775 and now based in Switzerland's Vallée de Joux, Breguet invented the tourbillon, overcoil balance spring, and timeless open-tipped Breguet hands.",
    indiaConnect:
      "Historical royal commissions from Indian princely states date back to the 19th century.",
    signatureInnovations: [
      "Tourbillon escapement (patented 1801)",
      "Breguet overcoil hairspring & silicon escapements",
      "Hand-turned engine-turned guilloché silvered gold dials",
    ],
    milestones: [
      { year: "1775", title: "Quai de l'Horloge", detail: "Abraham-Louis Breguet opened his Parisian atelier." },
      { year: "1801", title: "Tourbillon Patent", detail: "Counteracted gravity errors in pocket watch balance wheels." },
      { year: "1954", title: "Type XX Chronograph", detail: "Delivered flyback pilot chronographs to French Naval Aviation." },
    ],
    iconicModels: [
      { name: "Classique 5177", slug: "breguet-classique-5177", compareQuery: "Breguet Classique 5177", highlight: "38mm · Calibre 777Q · 55h" },
    ],
  },
  {
    slug: "breitling",
    name: "Breitling",
    country: "Switzerland · Grenchen",
    foundingYear: 1884,
    tagline: "Aviation Chronographs & Slide-Rule Navitimer",
    officialUrl: "https://www.breitling.com/",
    summary:
      "Founded by Léon Breitling in 1884, Breitling perfected the two-pusher wrist chronograph and launched the 1952 Navitimer with a circular flight-calculation slide rule—remaining COSC-certified across every watch.",
    indiaConnect:
      "A mainstay at Indian aviation clubs and luxury boutiques for Chronomat, Navitimer, and Superocean chronographs.",
    signatureInnovations: [
      "1934 dual-pusher chronograph reset architecture",
      "1952 Navitimer circular aviation slide rule bezel",
      "In-house B01 column-wheel vertical-clutch chronograph",
    ],
    milestones: [
      { year: "1884", title: "Saint-Imier Founding", detail: "Léon Breitling focused exclusively on precision timers and chronographs." },
      { year: "1952", title: "Navitimer Debut", detail: "Adopted by AOPA pilots for fuel, climb, and speed calculations." },
      { year: "2009", title: "Calibre B01", detail: "Launched 70-hour COSC in-house chronograph movement." },
    ],
    iconicModels: [
      { name: "Navitimer B01 Chronograph 41", slug: "breitling-navitimer-b01-41", compareQuery: "Breitling Navitimer B01 41", highlight: "41mm · B01 Auto · 70h" },
    ],
  },
  {
    slug: "bulova",
    name: "Bulova",
    country: "United States · New York",
    foundingYear: 1875,
    tagline: "Accutron Tuning-Fork & High-Frequency Lunar Precision",
    officialUrl: "https://www.bulova.com/",
    summary:
      "Founded by Joseph Bulova in New York in 1875, Bulova pioneered the 1960 tuning-fork Accutron, timed NASA Apollo missions including the 1971 Apollo 15 Lunar Pilot, and produces 262 kHz high-precision quartz chronographs.",
    indiaConnect:
      "Sought out in India for the 262 kHz Lunar Pilot chronograph and sweeping-seconds Precisionist calibres.",
    signatureInnovations: [
      "262 kHz ultra-high-frequency quartz sweeping seconds",
      "1960 Accutron tuning-fork electronic oscillation",
      "Lunar Pilot Apollo 15 spaceflight heritage",
    ],
    milestones: [
      { year: "1875", title: "New York Founding", detail: "Joseph Bulova opened his Maiden Lane jewelry and watch shop." },
      { year: "1960", title: "Accutron 214", detail: "First fully electronic watch using a 360 Hz tuning fork." },
      { year: "1971", title: "Apollo 15 Moonwalk", detail: "Commander Dave Scott wore a Bulova chronograph on the lunar surface." },
    ],
    iconicModels: [
      { name: "Lunar Pilot Chronograph 43.5", slug: "bulova-lunar-pilot-43", compareQuery: "Bulova Lunar Pilot 96K111", highlight: "43.5mm · 262kHz · Sapphire" },
    ],
  },
  {
    slug: "cartier",
    name: "Cartier",
    country: "France · Paris",
    foundingYear: 1847,
    tagline: "Master of Shaped Cases: Santos & Tank Icons",
    officialUrl: "https://www.cartier.com/",
    summary:
      "Founded by Louis-François Cartier in Paris in 1847, Cartier created the 1904 Santos—the first purpose-built men's wristwatch—and the 1917 Tank, establishing horological geometry still imitated globally.",
    indiaConnect:
      "Historic Maharajas including Bhupinder Singh of Patiala commissioned landmark Cartier pieces; Tank Must remains an Indian dress benchmark.",
    signatureInnovations: [
      "1904 Santos-Dumont pilot wristwatch architecture",
      "1917 Tank integrated lug-brancard dress geometry",
      "SmartLink tool-free bracelet sizing & QuickSwitch straps",
    ],
    milestones: [
      { year: "1847", title: "Paris Atelier", detail: "Louis-François Cartier founded the Maison on Rue Montorgueil." },
      { year: "1904", title: "Santos Wristwatch", detail: "Built for aviator Alberto Santos-Dumont to read time mid-flight." },
      { year: "1917", title: "Cartier Tank", detail: "Louis Cartier created the rectangular Tank norm." },
    ],
    iconicModels: [
      { name: "Santos de Cartier Medium", slug: "cartier-santos-medium", compareQuery: "Cartier Santos Medium WSSA0029", highlight: "35.1mm · 100m · Calibre 1847 MC" },
      { name: "Tank Must Large", slug: "cartier-tank-must-large", compareQuery: "Cartier Tank Must Large", highlight: "33.7x25.5mm · Sapphire · Dress" },
    ],
  },
  {
    slug: "casio",
    name: "Casio",
    country: "Japan · Tokyo",
    foundingYear: 1946,
    tagline: "Digital, Ana-Digi & Tough Solar Engineering Icons",
    officialUrl: "https://www.casio.com/in/watches/",
    summary:
      "Founded in Tokyo in 1946, Casio transformed global timekeeping with the Casiotron (1974), the indestructible F-91W (1989), and value champions like the Edifice sapphire and Duro 200m diver series.",
    indiaConnect:
      "India's highest-volume authentic watchmaker across schools, professionals, and collectors.",
    signatureInnovations: [
      "Long-life 7–10 year quartz & Tough Solar power",
      "Iconic F-91W & A158WA retro digital modules",
      "200m Duro & Sapphire Edifice value engineering",
    ],
    milestones: [
      { year: "1946", title: "Kashio Seisakujo Founded", detail: "Tadao Kashio established the Tokyo engineering workshop." },
      { year: "1974", title: "Casiotron Digital", detail: "World's first digital watch with automatic perpetual calendar." },
      { year: "1989", title: "F-91W Icon", detail: "Ultra-thin resin classic surpassing 100 million units." },
    ],
    iconicModels: [
      { name: "Casio F-91W", slug: "casio-f-91w", compareQuery: "Casio F-91W", highlight: "35mm · 7-Year Battery" },
      { name: "Casio Duro MDV-106", slug: "casio-duro-mdv-106", compareQuery: "Casio Duro MDV-106", highlight: "44mm · 200m Diver" },
    ],
  },
  {
    slug: "citizen",
    name: "Citizen",
    country: "Japan · Tokyo",
    foundingYear: 1918,
    tagline: "Pioneers of Eco-Drive Light-Powered Horology & Super Titanium",
    officialUrl: "https://www.citizenwatches.co.in/",
    summary:
      "Established in Tokyo in 1918, Citizen manufactures movements vertically—from its Eco-Drive solar technology (1976) to Duratect Super Titanium and Miyota 8210/9015 automatic calibres.",
    indiaConnect:
      "Hugely popular in India via Tsuyosa integrated automatics and Promaster Eco-Drive divers.",
    signatureInnovations: [
      "Eco-Drive light-powered quartz (6–12 month reserve)",
      "Super Titanium™ 5x harder and 40% lighter than steel",
      "Miyota 8210 & 9015 slim mechanical calibres",
    ],
    milestones: [
      { year: "1918", title: "Shokosha Institute", detail: "Founded in Tokyo to build watches accessible to every citizen." },
      { year: "1976", title: "Crystron Solar Cell", detail: "Introduced the world's first light-powered analog quartz watch." },
      { year: "2022", title: "Tsuyosa NJ0150", detail: "Sapphire integrated-bracelet automatic phenomenon." },
    ],
    iconicModels: [
      { name: "Citizen Tsuyosa NJ0150", slug: "citizen-tsuyosa-nj0150", compareQuery: "Citizen Tsuyosa NJ0150", highlight: "40mm · Sapphire · Cal 8210" },
      { name: "Promaster Marine BN0150", slug: "citizen-promaster-eco-drive", compareQuery: "Citizen Promaster BN0150", highlight: "44mm · 200m · Eco-Drive" },
    ],
  },
  {
    slug: "dwc",
    name: "DWC",
    country: "India · New Delhi",
    foundingYear: 2021,
    tagline: "Indian Microbrand Pairing Heritage Stories with Seiko Calibres",
    officialUrl: "https://delhiwatchcompany.com/",
    summary:
      "Founded in New Delhi in 2021, Delhi Watch Company pairs Indian cultural storytelling with Seiko NH35/NH34 and Miyota 8215 automatic calibres, sapphire crystals, and collector-friendly 37–40mm dimensions.",
    indiaConnect:
      "Sold exclusively in small website drops on delhiwatchcompany.com—releases such as Everest, Vayu, and Havelock frequently sell out shortly after launch.",
    signatureInnovations: [
      "Seiko NH35A hacking & hand-winding automatic calibres",
      "316L steel cases with sapphire glass under ₹10,000",
      "200m Havelock dive specs with ceramic bezels",
    ],
    milestones: [
      { year: "2021", title: "New Delhi Debut", detail: "Launched collector-first microbrand operations." },
      { year: "2023", title: "Everest & Vayu", detail: "Brought 38mm field and 40mm pilot automatics to India." },
      { year: "2024", title: "Havelock 200m Diver", detail: "Named after Swaraj Dweep with ISO-style dive rating." },
    ],
    iconicModels: [
      { name: "DWC Everest II", slug: "dwc-everest", compareQuery: "DWC Everest", highlight: "38mm · 100m · NH35A" },
      { name: "DWC Havelock", slug: "dwc-havelock", compareQuery: "DWC Havelock", highlight: "38mm · 200m · Sapphire" },
    ],
  },
  {
    slug: "favre-leuba",
    name: "Favre-Leuba",
    country: "Switzerland · Le Locle",
    foundingYear: 1737,
    tagline: "Second-Oldest Swiss Watchmaker with Deep Indian Roots",
    officialUrl: "https://www.favre-leuba.com/",
    summary:
      "Founded by Abraham Favre in Le Locle in 1737, Favre-Leuba pioneered the 1962 Bivouac mechanical altimeter and 1968 Bathy depth-gauge diver, forged closely with Indian and Himalayan expeditions.",
    indiaConnect:
      "A household Swiss heritage name in India since the 19th century—Sea King and Raider pieces remain prized heirlooms.",
    signatureInnovations: [
      "1962 Bivouac mechanical aneroid barometer altimeter",
      "1968 Bathy underwater pressure-membrane depth gauge",
      "Twin-barrel 65-hour automatic calibres",
    ],
    milestones: [
      { year: "1737", title: "Le Locle Registry", detail: "Abraham Favre registered as an independent watchmaker." },
      { year: "1865", title: "India Presence", detail: "Opened official offices in Bombay and Calcutta." },
      { year: "2024", title: "Chief & Sea Sky Revival", detail: "Reintroduced cushion-case Raider and Sea Sky chronographs." },
    ],
    iconicModels: [
      { name: "Raider Sea King", slug: "favre-leuba-raider-sea-king", compareQuery: "Favre-Leuba Raider Sea King", highlight: "41mm · 300m · Sapphire" },
    ],
  },
  {
    slug: "fossil",
    name: "Fossil",
    country: "United States · Richardson",
    foundingYear: 1984,
    tagline: "American Retro-Modern Heritage & Skeleton Mechanicals",
    officialUrl: "https://www.fossil.com/en-in/",
    summary:
      "Founded in 1984 by Tom and Kosta Kartsotis in Texas, Fossil revived mid-century American tin-box dial aesthetics and offers accessible Japanese-powered Heritage and Townsman automatics globally.",
    indiaConnect:
      "Widely retailed across Indian malls and online platforms with accessible automatic and chronograph references.",
    signatureInnovations: [
      "Miyota-powered Heritage 38mm & Townsman skeleton automatics",
      "Signature mid-century Americana dial typography",
      "Quick-release interchangeable strap ecosystem",
    ],
    milestones: [
      { year: "1984", title: "Texas Founding", detail: "Introduced retro-inspired fashion wristwatches in collectible tins." },
      { year: "2010s", title: "Mechanical Revival", detail: "Expanded Townsman and Grant exhibition-back automatics." },
      { year: "2023", title: "Fossil Heritage Automatic", detail: "Added sapphire crystal and Miyota automatic movements." },
    ],
    iconicModels: [
      { name: "Fossil Heritage Automatic", slug: "fossil-heritage-automatic", compareQuery: "Fossil Heritage Automatic ME3263", highlight: "38mm · Sapphire · Miyota Auto" },
    ],
  },
  {
    slug: "franck-muller",
    name: "Franck Muller",
    country: "Switzerland · Genthod, Geneva",
    foundingYear: 1991,
    tagline: "Master of Complications & Cintrée Curvex Tonneau Cases",
    officialUrl: "https://www.franckmuller.com/",
    summary:
      "Founded in 1991 in Geneva by master watchmaker Franck Muller and Vartan Sirmakes, the maison redefined modern watchmaking with its curved Cintrée Curvex tonneau case and playful Crazy Hours complications.",
    indiaConnect:
      "Recognized across India's luxury horology scene for Vanguard and Casablanca tonneau statements.",
    signatureInnovations: [
      "Ergonomic 3D-curved Cintrée Curvex tonneau geometry",
      "Crazy Hours non-sequential jumping-hour complication",
      "Multi-axis Giga Tourbillon horology",
    ],
    milestones: [
      { year: "1991", title: "Geneva Founding", detail: "Franck Muller and Vartan Sirmakes established Watchland in Genthod." },
      { year: "1992", title: "Cintrée Curvex Case", detail: "Introduced curved tonneau case fitting snugly on the wrist." },
      { year: "2014", title: "Vanguard Debut", detail: "Launched bold sport tonneau architecture with integrated strap." },
    ],
    iconicModels: [
      { name: "Vanguard V41 Automatic", slug: "franck-muller-vanguard-v41", compareQuery: "Franck Muller Vanguard V41", highlight: "41mm · FM 0800 · Tonneau" },
    ],
  },
  {
    slug: "frederique-constant",
    name: "Frederique Constant",
    country: "Switzerland · Plan-les-Ouates, Geneva",
    foundingYear: 1988,
    tagline: "Accessible Geneva Manufacture & Heart Beat Dials",
    officialUrl: "https://frederiqueconstant.com/",
    summary:
      "Founded in 1988 by Aletta Bax and Peter Stas in Geneva, Frederique Constant democratizes Swiss classical watchmaking with in-house Manufacture movements, moonphases, and its signature Heart Beat dial aperture.",
    indiaConnect:
      "Favored by Indian professionals for slim Geneva dress watches, Highlife integrated bracelets, and Classic Index automatics.",
    signatureInnovations: [
      "1994 Heart Beat open-balance dial aperture",
      "In-house FC-700 series Manufacture moonphase & worldtimer calibres",
      "Monolithic silicon oscillator innovation",
    ],
    milestones: [
      { year: "1988", title: "Geneva Founding", detail: "Peter and Aletta Stas set out to offer classical Swiss luxury fairly." },
      { year: "2004", title: "First In-House Calibre", detail: "Released Heart Beat Manufacture FC-910." },
      { year: "2020", title: "Highlife Integrated", detail: "Revived integrated steel sport watch with interchangeable straps." },
    ],
    iconicModels: [
      { name: "Highlife Automatic COSC", slug: "frederique-constant-highlife-cosc", compareQuery: "Frederique Constant Highlife COSC", highlight: "41mm · COSC · Sapphire" },
    ],
  },
  {
    slug: "g-shock",
    name: "G-Shock",
    country: "Japan · Tokyo",
    foundingYear: 1983,
    tagline: "Triple-10 Shock-Resistant Watch Architecture",
    officialUrl: "https://www.casio.com/in/watches/gshock/",
    summary:
      "Born in 1983 from Kikuo Ibe's Triple-10 vision—10m drop resistance, 10-bar water resistance, and 10-year battery—G-Shock pioneered hollow-structure shock protection from the DW-5000C to the CasiOak GA-2100.",
    indiaConnect:
      "Top everyday sport & utility watch in India across riders, travelers, and military personnel.",
    signatureInnovations: [
      "Hollow floating-module shock protection",
      "Carbon Core Guard & Full-Metal 2100/5000 cases",
      "200m water resistance across all core squares",
    ],
    milestones: [
      { year: "1983", title: "DW-5000C Debut", detail: "Launched after 200+ drop prototypes in Hamura." },
      { year: "1987", title: "DW-5600 Square", detail: "Became NASA-flight-qualified workhorse." },
      { year: "2019", title: "GA-2100 CasiOak", detail: "Octagonal carbon-core analog-digital icon." },
    ],
    iconicModels: [
      { name: "G-Shock GA-2100 CasiOak", slug: "g-shock-ga-2100-casioak", compareQuery: "G-Shock GA-2100", highlight: "45.4mm · 200m · Carbon Core" },
      { name: "G-Shock DW-5600E", slug: "g-shock-dw-5600", compareQuery: "G-Shock DW-5600E", highlight: "42.8mm · 200m · Square" },
    ],
  },
  {
    slug: "girard-perregaux",
    name: "Girard-Perregaux",
    country: "Switzerland · La Chaux-de-Fonds",
    foundingYear: 1791,
    tagline: "Three Gold Bridges & 1975 Laureato Integrated Pioneer",
    officialUrl: "https://www.girard-perregaux.com/",
    summary:
      "Tracing its origins to 1791 in Geneva and founded under Constant Girard and Marie Perregaux in 1856, Girard-Perregaux invented the iconic Three Gold Bridges tourbillon and introduced the octagonal Laureato in 1975.",
    indiaConnect:
      "Collected in India for the 42mm Laureato integrated bracelet and haute horlogerie bridge architecture.",
    signatureInnovations: [
      "1889 Three Gold Bridges pocket tourbillon",
      "1975 Laureato octagonal-bezel integrated sport watch",
      "High-frequency Gyromax & Constant Escapement L.M.",
    ],
    milestones: [
      { year: "1791", title: "Jean-François Bautte", detail: "Established Geneva manufacture merged into Girard-Perregaux." },
      { year: "1889", title: "Paris Universal Gold Medal", detail: "Won top prize for the Three Gold Bridges Tourbillon." },
      { year: "1975", title: "Laureato Debut", detail: "Paired octagonal polished bezel with cushion tonneau case." },
    ],
    iconicModels: [
      { name: "Laureato 42mm", slug: "girard-perregaux-laureato-42", compareQuery: "Girard-Perregaux Laureato 42", highlight: "42mm · 100m · GP01800" },
    ],
  },
  {
    slug: "glashutte-original",
    name: "Glashütte Original",
    country: "Germany · Glashütte",
    foundingYear: 1845,
    tagline: "Saxon Fine Watchmaking, Panorama Date & Three-Quarter Plates",
    officialUrl: "https://www.glashuette-original.com/",
    summary:
      "Rooted in Ferdinand Adolph Lange's 1845 Saxon guild and established in its modern form in 1994, Glashütte Original hand-crafts 95% of every component including dials, three-quarter plates, and Panorama Dates.",
    indiaConnect:
      "Prized by discerning Indian collectors for the asymmetrical PanoMaticLunar and SeaQ 200m German diver.",
    signatureInnovations: [
      "Coplanar Panorama Date twin-disc display without divider bar",
      "Duplex swan-neck fine adjustment & hand-engraved balance cocks",
      "Glashütte striped three-quarter movement plates",
    ],
    milestones: [
      { year: "1845", title: "Saxon Horology Guild", detail: "Ferdinand Adolph Lange launched independent Glashütte watchmaking." },
      { year: "1994", title: "Glashütte Original Reborn", detail: "Unified Saxon watchmakers into a fully vertical manufacture." },
      { year: "2002", title: "PanoMaticLunar", detail: "Introduced iconic off-center dial and big Panorama Date." },
    ],
    iconicModels: [
      { name: "PanoMaticLunar 40mm", slug: "glashutte-original-panomaticlunar", compareQuery: "Glashutte Original PanoMaticLunar", highlight: "40mm · Calibre 90-02 · Sapphire" },
    ],
  },
  {
    slug: "grand-seiko",
    name: "Grand Seiko",
    country: "Japan · Shizukuishi & Shinshu",
    foundingYear: 1960,
    tagline: "Zaratsu Distortion-Free Polishing, Hi-Beat 36,000 & Spring Drive",
    officialUrl: "https://www.grand-seiko.com/in-en",
    summary:
      "Created in 1960 to build the ideal wristwatch, Grand Seiko pairs Zaratsu blade-mirror polishing and nature-inspired Iwate/Snowflake dials with 9S Hi-Beat mechanicals and zero-tick Spring Drive calibres.",
    indiaConnect:
      "Celebrated by Indian collectors for Snowflake SBGA211 and Heritage Shunbun models matching Swiss luxury finishing.",
    signatureInnovations: [
      "9R Spring Drive tri-synchro glide-motion movement (+1 sec/day)",
      "9SA5 Dual Impulse 36,000 vph Hi-Beat 80-hour mechanical",
      "Hand-executed Zaratsu distortion-free mirror polishing",
    ],
    milestones: [
      { year: "1960", title: "First Grand Seiko", detail: "Debuted chronometer-grade hand-wound 3180 calibre." },
      { year: "2004", title: "9R65 Spring Drive", detail: "Combined mainspring torque with quartz crystal accuracy." },
      { year: "2017", title: "Independent Brand", detail: "Separated from Seiko to stand as Japan's flagship luxury maison." },
    ],
    iconicModels: [
      { name: "Heritage Snowflake SBGA211", slug: "grand-seiko-snowflake-sbga211", compareQuery: "Grand Seiko SBGA211 Snowflake", highlight: "41mm · Titanium · Spring Drive" },
    ],
  },
  {
    slug: "hamilton",
    name: "Hamilton",
    country: "Switzerland · Biel/Bienne (Founded USA)",
    foundingYear: 1892,
    tagline: "American Railroad Heritage & Swiss Khaki Field Legends",
    officialUrl: "https://www.hamiltonwatch.com/",
    summary:
      "Founded in Lancaster, Pennsylvania in 1892 and now crafted in Switzerland, Hamilton timed American railroads, pioneered the 1957 electric Ventura, and builds cinema's favorite Khaki Field Mechanical and Murph watches.",
    indiaConnect:
      "One of the top imported field-watch choices for Indian collectors wanting 80-hour H-50 hand-wound reliability.",
    signatureInnovations: [
      "80-hour H-10 / H-50 Nivachron-haired calibres",
      "Authentic military Khaki Field 38mm architecture",
      "1957 Ventura triangular watch & Interstellar Murph",
    ],
    milestones: [
      { year: "1892", title: "Lancaster Founding", detail: "Built pocket watches to eradicate US railroad timing crashes." },
      { year: "1957", title: "Ventura Electric", detail: "World's first battery-powered electric wristwatch." },
      { year: "2018", title: "Khaki Field Mechanical 38", detail: "Revived matte-blasted steel hand-wound field standard." },
    ],
    iconicModels: [
      { name: "Khaki Field Mechanical 38mm", slug: "hamilton-khaki-field-mechanical", compareQuery: "Hamilton Khaki Field Mechanical 38", highlight: "38mm · H-50 · 80h Manual" },
    ],
  },
  {
    slug: "hmt",
    name: "HMT",
    country: "India · Bengaluru",
    foundingYear: 1961,
    tagline: "India's Mechanical Watchmaking Pioneer",
    officialUrl: "https://www.hmtwatches.in/",
    summary:
      "Founded in 1961 in Bengaluru as Hindustan Machine Tools in technical collaboration with Citizen Japan, HMT democratized mechanical timekeeping across India with the hand-wound Calibre 0231.",
    indiaConnect:
      "Earned the title 'Timekeeper to the Nation'—gifted at graduations and weddings across generations.",
    signatureInnovations: [
      "HMT Calibre 0231 17-jewel hand-wound mechanical",
      "Parashock balance protection",
      "Sunburst Janata & Kohinoor dress dials",
    ],
    milestones: [
      { year: "1961", title: "Bengaluru Factory", detail: "Established India's first indigenous mechanical watch factory." },
      { year: "1962", title: "HMT Janata", detail: "35mm slim hand-wound dress watch praised by Prime Minister Nehru." },
      { year: "1970s", title: "Pilot & Kohinoor Era", detail: "Became icons of Indian office and aviation wrists." },
    ],
    iconicModels: [
      { name: "HMT Janata Mechanical", slug: "hmt-janata-mechanical", compareQuery: "HMT Janata", highlight: "35mm · Cal 0231 · Manual" },
      { name: "HMT Kohinoor", slug: "hmt-kohinoor-mechanical", compareQuery: "HMT Kohinoor", highlight: "36mm · Sunburst · Manual" },
    ],
  },
  {
    slug: "hublot",
    name: "Hublot",
    country: "Switzerland · Nyon",
    foundingYear: 1980,
    tagline: "Pioneers of the 'Art of Fusion' & Big Bang Manufacture",
    officialUrl: "https://www.hublot.com/",
    summary:
      "Founded in 1980 by Carlo Crocco, Hublot broke Swiss tradition by pairing a nautical porthole gold case with a natural rubber strap. Under Jean-Claude Biver in 2005, the Big Bang launched the 'Art of Fusion' era in Nyon.",
    indiaConnect:
      "High visibility among Indian luxury collectors, sports icons, and special-edition Classic Fusion & Big Bang Unico buyers.",
    signatureInnovations: [
      "1980 fusion of precious metals with natural vulcanized rubber straps",
      "In-house Unico HUB1280 flyback column-wheel chronograph",
      "Proprietary Magic Gold (18K scratch-resistant alloy) and colored sapphire cases",
    ],
    milestones: [
      { year: "1980", title: "Carlo Crocco's Disruption", detail: "Introduced the first luxury gold porthole watch on a natural rubber strap." },
      { year: "2005", title: "Big Bang Launch", detail: "Jean-Claude Biver unveiled the Big Bang in Basel, defining the Art of Fusion." },
      { year: "2010", title: "Nyon Manufacture & Unico", detail: "Opened vertical manufacture and launched the Unico in-house chronograph." },
    ],
    iconicModels: [
      { name: "Big Bang Unico Titanium 42", slug: "hublot-big-bang-unico-titanium", compareQuery: "Hublot Big Bang Unico 42", highlight: "42mm · HUB1280 · 72h Flyback" },
      { name: "Classic Fusion Titanium 42", slug: "hublot-classic-fusion-titanium", compareQuery: "Hublot Classic Fusion Titanium 42", highlight: "42mm · Sapphire · Titanium" },
    ],
  },
  {
    slug: "iwc-schaffhausen",
    name: "IWC Schaffhausen",
    country: "Switzerland · Schaffhausen",
    foundingYear: 1868,
    tagline: "German-Swiss Engineering, Pilot's Mark XX & Portugieser",
    officialUrl: "https://www.iwc.com/",
    summary:
      "Founded in 1868 by American watchmaker Florentine Ariosto Jones on the Rhine in Schaffhausen, IWC blends Swiss craftsmanship with industrial engineering across Pilot's Watches, Portugieser, and Ingenieur collections.",
    indiaConnect:
      "Favored by Indian aviation enthusiasts and collectors for the Pilot's Mark XX (120h) and Portugieser Chronograph.",
    signatureInnovations: [
      "Pellaton bidirectional pawl-winding system",
      "Soft-iron inner cage Faraday anti-magnetic pilot shields",
      "Kurt Klaus perpetual calendar synchronized via a single crown",
    ],
    milestones: [
      { year: "1868", title: "Schaffhausen Founding", detail: "F.A. Jones harnessed Rhine hydropower to build precision pocket calibres." },
      { year: "1936", title: "Special Pilot's Watch", detail: "Introduced luminous hands and anti-magnetic escapement." },
      { year: "1939", title: "Portugieser Debut", detail: "Adapted pocket-watch calibres into crisp oversized wristwatches." },
    ],
    iconicModels: [
      { name: "Pilot's Watch Mark XX", slug: "iwc-pilots-watch-mark-xx", compareQuery: "IWC Pilot Mark XX", highlight: "40mm · 100m · 120h Auto" },
    ],
  },
  {
    slug: "jaeger-lecoultre",
    name: "Jaeger-LeCoultre",
    country: "Switzerland · Le Sentier",
    foundingYear: 1833,
    tagline: "The Watchmaker's Watchmaker & Reversible Polo Icon",
    officialUrl: "https://www.jaeger-lecoultre.com/",
    summary:
      "Founded by Antoine LeCoultre in 1833 in the Vallée de Joux, Jaeger-LeCoultre has developed over 1,400 calibres—supplying movements to Patek, AP, and Vacheron—and created the iconic Art Deco Reverso for polo players in India in 1931.",
    indiaConnect:
      "Deep historic Indian bond: the Reverso was originally invented for British Army officers playing polo in India in 1931.",
    signatureInnovations: [
      "1931 Reverso flip-case protection engineered for Indian polo matches",
      "Calibre 101 smallest mechanical movement & Atmos air-powered clocks",
      "1,000 Hours Control chronometric & endurance testing",
    ],
    milestones: [
      { year: "1833", title: "Le Sentier Workshop", detail: "Antoine LeCoultre invented the Millionometre micron gauge." },
      { year: "1931", title: "Reverso Born in India", detail: "Designed so polo players in India could flip the dial face away from mallets." },
      { year: "1956", title: "Memovox Alarm", detail: "Introduced the world's first automatic alarm wristwatch." },
    ],
    iconicModels: [
      { name: "Reverso Classic Medium Duoface", slug: "jaeger-lecoultre-reverso-classic", compareQuery: "Jaeger-LeCoultre Reverso Classic", highlight: "42.9x25.5mm · Manual · Sapphire" },
    ],
  },
  {
    slug: "junghans",
    name: "Junghans",
    country: "Germany · Schramberg",
    foundingYear: 1861,
    tagline: "Bauhaus Minimalism & Max Bill Design Purity",
    officialUrl: "https://www.junghans.de/en/",
    summary:
      "Founded in Schramberg in 1861 by Erhard Junghans, Germany's storied Black Forest watchmaker partnered with Bauhaus alumnus Max Bill in 1961 to craft one of horology's purest minimalist dial designs.",
    indiaConnect:
      "Adored by Indian architects and minimalist collectors for the Max Bill Automatic sapphire edition.",
    signatureInnovations: [
      "1961 Max Bill Bauhaus typography and domed crystal proportions",
      "1990 MEGA radio-controlled precision engineering",
      "Slim curved dial edges eliminating wasted bezel thickness",
    ],
    milestones: [
      { year: "1861", title: "Schramberg Founded", detail: "Started manufacturing precision clock components in the Black Forest." },
      { year: "1961", title: "Max Bill Wristwatches", detail: "Bauhaus designer Max Bill created minimalist dress classics." },
      { year: "2020", title: "Sapphire Upgrade", detail: "Added scratch-resistant sapphire crystal across Max Bill models." },
    ],
    iconicModels: [
      { name: "Max Bill Automatic 38", slug: "junghans-max-bill-automatic", compareQuery: "Junghans Max Bill Automatic", highlight: "38mm · Sapphire · Bauhaus" },
    ],
  },
  {
    slug: "longines",
    name: "Longines",
    country: "Switzerland · Saint-Imier",
    foundingYear: 1832,
    tagline: "Winged Hourglass Heritage, Conquest & Zulu Time GMT",
    officialUrl: "https://www.longines.com/en-in/",
    summary:
      "Founded in 1832 in Saint-Imier, Longines holds the oldest unchanged registered watch trademark (1889 winged hourglass). It pioneered the 1925 dual-time Zulu Time watch and chronographs for aviation and sport.",
    indiaConnect:
      "A cornerstone Swiss luxury brand across India's flagship boutiques for HydroConquest, Master Collection, and Spirit Zulu Time.",
    signatureInnovations: [
      "72-hour silicon-balance-spring L888 / L844 COSC calibres",
      "1925 dual-time Zulu Time flyer GMT lineage",
      "1913 Calibre 13.33Z wrist chronograph heritage",
    ],
    milestones: [
      { year: "1832", title: "Saint-Imier Comptoir", detail: "Auguste Agassiz entered watchmaking in the Jura mountains." },
      { year: "1925", title: "Zulu Time Debut", detail: "Produced early dual-time-zone wristwatches with flag motifs." },
      { year: "2022", title: "Spirit Zulu Time", detail: "Introduced 72h COSC flyer GMT with ceramic bezel." },
    ],
    iconicModels: [
      { name: "Spirit Zulu Time 39mm", slug: "longines-spirit-zulu-time-39", compareQuery: "Longines Spirit Zulu Time 39", highlight: "39mm · COSC GMT · 72h" },
      { name: "HydroConquest 41mm", slug: "longines-hydroconquest-41", compareQuery: "Longines HydroConquest 41", highlight: "41mm · 300m · Ceramic" },
    ],
  },
  {
    slug: "maurice-lacroix",
    name: "Maurice Lacroix",
    country: "Switzerland · Saignelégier",
    foundingYear: 1975,
    tagline: "Jura Manufacture & Urban Aikon Integrated Sport",
    officialUrl: "https://www.mauricelacroix.com/",
    summary:
      "Founded in 1975 in the Swiss Jura village of Saignelégier, Maurice Lacroix builds in-house Masterpiece complications alongside the urban Aikon Automatic featuring signature six-claw bezel riders.",
    indiaConnect:
      "Popular in India's metro luxury segment as a Swiss integrated-bracelet sport alternative.",
    signatureInnovations: [
      "Aikon six-arm bezel claws with EasyChange quick-release bracelet",
      "Masterpiece retrogrades and square-wheel gears",
      "Clous de Paris textured dials with 200m sport sealing",
    ],
    milestones: [
      { year: "1975", title: "First Watch Launched", detail: "Desco von Schulthess debuted Maurice Lacroix in Austria and Switzerland." },
      { year: "1990", title: "Calypso Era", detail: "Created the two-tone integrated sport precedent for the Aikon." },
      { year: "2018", title: "Aikon Automatic", detail: "Refined 200m integrated-bracelet sport watch." },
    ],
    iconicModels: [
      { name: "Aikon Automatic 42mm", slug: "maurice-lacroix-aikon-42", compareQuery: "Maurice Lacroix Aikon 42", highlight: "42mm · 200m · Sapphire" },
    ],
  },
  {
    slug: "mido",
    name: "Mido",
    country: "Switzerland · Le Locle",
    foundingYear: 1918,
    tagline: "Architecture-Inspired Cases & Multifort / Ocean Star Durability",
    officialUrl: "https://www.midowatches.com/",
    summary:
      "Founded by Georges Schaeren in 1918—taking its name from Spanish 'Yo mido' ('I measure')—Mido pioneered Aquadura cork crown gaskets in the 1930s and crafts COSC-value Ocean Star divers and Multifort TV Big Dates.",
    indiaConnect:
      "Admired by enthusiasts importing Multifort TV Big Date and Ocean Star 200C titanium/ceramic divers.",
    signatureInnovations: [
      "1934 Multifort anti-magnetic, shock-resistant, waterproof pioneer",
      "80-hour Nivachron & silicon Powermatic Calibre 80 movements",
      "Architectural case designs inspired by Sydney Harbour & Big Ben",
    ],
    milestones: [
      { year: "1918", title: "Founded in Biel", detail: "Georges Schaeren launched Mido on Armistice Day 1918." },
      { year: "1934", title: "Multifort Launched", detail: "One of the first automatic waterproof anti-magnetic wristwatches." },
      { year: "2023", title: "Multifort TV Big Date", detail: "Revisited 1973 TV-shaped cushion case with instant big date." },
    ],
    iconicModels: [
      { name: "Ocean Star 200C", slug: "mido-ocean-star-200c", compareQuery: "Mido Ocean Star 200C", highlight: "42.5mm · 200m · Ceramic 80h" },
    ],
  },
  {
    slug: "montblanc",
    name: "Montblanc",
    country: "Germany / Switzerland · Villeret",
    foundingYear: 1906,
    tagline: "Minerva Villeret Heritage & 1858 Geosphere Mountaineering",
    officialUrl: "https://www.montblanc.com/en-in",
    summary:
      "Founded in Hamburg in 1906 and expanded into Swiss horology in 1997, Montblanc owns historic manufacture Minerva (est. 1858 in Villeret), pairing classic chronograph heritage with iced-sea divers and dual-hemisphere Geosphere models.",
    indiaConnect:
      "Widely carried across Indian luxury boutiques for Star Legacy, 1858 Iced Sea, and Geosphere chronographs.",
    signatureInnovations: [
      "Minerva Villeret hand-finished monopusher chronographs",
      "Zero Oxygen mountaineering sealed cases preventing fogging",
      "1858 Geosphere rotating northern & southern hemisphere globes",
    ],
    milestones: [
      { year: "1906", title: "Hamburg Founding", detail: "Established precision craftsmanship heritage under the six-point star." },
      { year: "1997", title: "Montblanc Montre Le Locle", detail: "Opened Swiss watchmaking maison in Le Locle." },
      { year: "2007", title: "Minerva Acquisition", detail: "Integrated 1858 Villeret chronograph manufacture into Montblanc." },
    ],
    iconicModels: [
      { name: "1858 Iced Sea Automatic", slug: "montblanc-1858-iced-sea", compareQuery: "Montblanc 1858 Iced Sea", highlight: "41mm · 300m · Ceramic" },
    ],
  },
  {
    slug: "nomos-glashutte",
    name: "Nomos Glashütte",
    country: "Germany · Glashütte",
    foundingYear: 1990,
    tagline: "Independent Bauhaus In-House Calibres from Glashütte",
    officialUrl: "https://nomos-glashuette.com/",
    summary:
      "Founded in 1990 by Roland Schwertner two months after the fall of the Berlin Wall, Nomos Glashütte builds slim in-house Alpha and Neomatik calibres inside clean Bauhaus-inspired German cases.",
    indiaConnect:
      "A cult favorite among Indian designers and mechanical purists seeking slim 6.9–8.5mm German dress watches.",
    signatureInnovations: [
      "Proprietary Swing System escapement engineered in Glashütte",
      "Ultra-thin 3.2mm Neomatik DUW 3001 automatic calibre",
      "100m–200m Club Campus everyday mechanical versatility",
    ],
    milestones: [
      { year: "1990", title: "Glashütte Founding", detail: "Established immediately after German reunification." },
      { year: "1992", title: "Tangente & Orion", detail: "Introduced enduring Bauhaus dress silhouettes." },
      { year: "2014", title: "Nomos Swing System", detail: "Achieved escapement independence with in-house balance assembly." },
    ],
    iconicModels: [
      { name: "Tangente 38", slug: "nomos-tangente-38", compareQuery: "Nomos Tangente 38", highlight: "37.5mm · Alpha Manual · 6.8mm" },
    ],
  },
  {
    slug: "omega",
    name: "Omega",
    country: "Switzerland · Biel/Bienne",
    foundingYear: 1848,
    tagline: "The Moonwatch, Co-Axial Master Chronometer & Seamaster",
    officialUrl: "https://www.omegawatches.com/",
    summary:
      "Founded by Louis Brandt in 1848, Omega earned NASA flight qualification in 1965 for the Speedmaster—the first watch worn on the Moon in 1969—and leads magnetic resistance with 15,000-gauss METAS Co-Axial calibres.",
    indiaConnect:
      "Cornerstone Swiss icon in India; Speedmaster Professional and Seamaster Diver 300M anchor serious collections.",
    signatureInnovations: [
      "George Daniels Co-Axial escapement reducing friction",
      "METAS Master Chronometer 15,000-gauss anti-magnetic standard",
      "NASA Apollo Moonwatch chronograph architecture",
    ],
    milestones: [
      { year: "1848", title: "La Chaux-de-Fonds", detail: "Louis Brandt established his pocket-watch assembly workshop." },
      { year: "1948", title: "Seamaster Born", detail: "Launched O-ring gasket waterproof sport watches." },
      { year: "1969", title: "First Watch on the Moon", detail: "Buzz Aldrin wore Speedmaster ST 105.012 on Apollo 11." },
    ],
    iconicModels: [
      { name: "Speedmaster Moonwatch Professional", slug: "omega-speedmaster-moonwatch", compareQuery: "Omega Speedmaster Moonwatch", highlight: "42mm · Cal 3861 · METAS" },
      { name: "Seamaster Diver 300M", slug: "omega-seamaster-diver-300m", compareQuery: "Omega Seamaster Diver 300M", highlight: "42mm · 300m · Co-Axial" },
    ],
  },
  {
    slug: "orient",
    name: "Orient",
    country: "Japan · Tokyo",
    foundingYear: 1950,
    tagline: "True In-House Japanese Mechanical Value: Bambino & Kamasu",
    officialUrl: "https://www.orient-watch.com/",
    summary:
      "Founded in 1950 in Tokyo (tracing roots to Shogoro Yoshida's 1901 shop), Orient designs and manufactures mechanical calibres in-house in Japan—celebrated worldwide for the domed Bambino dress line and Kamasu 200m divers.",
    indiaConnect:
      "Gold standard for Indian collectors seeking an in-house mechanical dress or dive watch under ₹30,000.",
    signatureInnovations: [
      "In-house F6724 & F6922 hacking/hand-winding automatics",
      "Domed dials with sculpted dauphine hands on Bambino",
      "200m Kamasu & Mako sapphire divers",
    ],
    milestones: [
      { year: "1950", title: "Tama Keiki Founded", detail: "Established modern Orient Watch Co. in Hino, Tokyo." },
      { year: "1967", title: "Fineness Ultra-Thin", detail: "Created one of Japan's thinnest day-date automatics." },
      { year: "2012", title: "Orient Bambino", detail: "Became the benchmark entry mechanical dress watch." },
    ],
    iconicModels: [
      { name: "Orient Bambino Version 2", slug: "orient-bambino-v2", compareQuery: "Orient Bambino V2", highlight: "40.5mm · F6724 Auto" },
      { name: "Orient Kamasu 200m", slug: "orient-kamasu-ra-aa0002l", compareQuery: "Orient Kamasu RA-AA0002L", highlight: "41.8mm · 200m · Sapphire" },
    ],
  },
  {
    slug: "oris",
    name: "Oris",
    country: "Switzerland · Hölstein",
    foundingYear: 1904,
    tagline: "Independent Swiss Mechanicals: Big Crown Pointer Date & Aquis",
    officialUrl: "https://www.oris.ch/",
    summary:
      "Founded in Hölstein in 1904, Oris remains proudly independent and 100% mechanical—famous for its 1938 Big Crown Pointer Date, red rotor trademark, and 5-day anti-magnetic in-house Calibre 400.",
    indiaConnect:
      "Loved by Indian enthusiasts for the warm retro Big Crown Pointer Date and rugged Aquis 300m divers.",
    signatureInnovations: [
      "In-house Calibre 400 with 120-hour (5-day) reserve & 10-year warranty",
      "1938 Big Crown oversized crown & pointer-date complication",
      "ProPilot Altimeter mechanical barometric gauge",
    ],
    milestones: [
      { year: "1904", title: "Hölstein Founding", detail: "Paul Cattin and Georges Christian opened the Oris watch factory." },
      { year: "1938", title: "Big Crown Pointer Date", detail: "Built oversized glove-friendly crown for aviation." },
      { year: "2020", title: "Calibre 400", detail: "Launched 5-day twin-barrel non-magnetic automatic." },
    ],
    iconicModels: [
      { name: "Big Crown Pointer Date", slug: "oris-big-crown-pointer-date", compareQuery: "Oris Big Crown Pointer Date", highlight: "40mm · Sapphire · Oris 754" },
      { name: "Aquis Date Calibre 400", slug: "oris-aquis-date-calibre-400", compareQuery: "Oris Aquis Date Calibre 400", highlight: "41.5mm · 300m · 120h Auto" },
    ],
  },
  {
    slug: "panerai",
    name: "Panerai",
    country: "Italy / Switzerland · Florence & Neuchâtel",
    foundingYear: 1860,
    tagline: "Italian Naval Design, Crown-Protecting Bridge & Luminor",
    officialUrl: "https://www.panerai.com/",
    summary:
      "Founded in Florence in 1860 by Giovanni Panerai, the maison supplied luminous Radiomir and Luminor dive instruments to Italian naval commandos—combining bold sandwich dials with its trademark lever crown guard.",
    indiaConnect:
      "Instant wrist presence in India's luxury collector community via Luminor Marina 44mm and Quaranta 40mm.",
    signatureInnovations: [
      "Patented lever-locking crown-protecting bridge (1956)",
      "Multi-layer sandwich luminous dial construction",
      "In-house P.9010 & Carbotech composite cases",
    ],
    milestones: [
      { year: "1860", title: "Florence Workshop", detail: "Giovanni Panerai opened his watch shop and school on Ponte alle Grazie." },
      { year: "1936", title: "Radiomir Prototype", detail: "Delivered cushion-cased waterproof watch for Regia Marina." },
      { year: "1950", title: "Luminor Crown Guard", detail: "Introduced tritium lume and iconic half-moon bridge lock." },
    ],
    iconicModels: [
      { name: "Luminor Marina PAM01312", slug: "panerai-luminor-marina-pam01312", compareQuery: "Panerai Luminor Marina PAM01312", highlight: "44mm · 300m · P.9010 72h" },
    ],
  },
  {
    slug: "patek-philippe",
    name: "Patek Philippe",
    country: "Switzerland · Plan-les-Ouates, Geneva",
    foundingYear: 1839,
    tagline: "Pinnacle of Geneva Haute Horlogerie: Calatrava & Nautilus",
    officialUrl: "https://www.patek.com/",
    summary:
      "Founded in 1839 in Geneva by Antoni Patek and Adrien Philippe (inventor of keyless stem winding), Patek Philippe is the last family-owned independent Geneva manufacture—creator of the 1932 Calatrava and 1976 Nautilus.",
    indiaConnect:
      "Historic auctions and royal Indian commissions cemented Patek Philippe as the pinnacle of heirloom collecting.",
    signatureInnovations: [
      "1845 keyless stem winding & setting crown",
      "1925 first wristwatch perpetual calendar & Patek Philippe Seal",
      "Gyromax balance & Spiromax silicon hairspring",
    ],
    milestones: [
      { year: "1839", title: "Geneva Founding", detail: "Patek, Czapek & Cie founded before partnering with Adrien Philippe in 1845." },
      { year: "1932", title: "Calatrava Ref. 96", detail: "Established timeless Bauhaus round dress proportions." },
      { year: "1976", title: "Nautilus Ref. 3700", detail: "Gérald Genta porthole steel sport icon." },
    ],
    iconicModels: [
      { name: "Calatrava Ref. 6119R", slug: "patek-philippe-calatrava-6119r", compareQuery: "Patek Philippe Calatrava 6119R", highlight: "39mm · Cal 30-255 PS · 65h" },
    ],
  },
  {
    slug: "piaget",
    name: "Piaget",
    country: "Switzerland · La Côte-aux-Fées",
    foundingYear: 1874,
    tagline: "Masters of Ultra-Thin Movements & Piaget Polo",
    officialUrl: "https://www.piaget.com/",
    summary:
      "Founded in 1874 by Georges-Édouard Piaget in the Swiss Jura, Piaget holds historic world records for ultra-thin hand-wound and micro-rotor automatic movements alongside the luxury sporty-chic Piaget Polo.",
    indiaConnect:
      "Celebrated among Indian luxury dress buyers for razor-thin Altiplano profiles and Polo S steel models.",
    signatureInnovations: [
      "1957 Calibre 9P (2mm ultra-thin) & 1960 Calibre 12P micro-rotor",
      "Altiplano Ultimate Concept sub-2mm integrated case architecture",
      "Guilloché horizontal-ribbed Polo dials",
    ],
    milestones: [
      { year: "1874", title: "La Côte-aux-Fées", detail: "Georges-Édouard Piaget began building precision escapements." },
      { year: "1957", title: "Ultra-Thin Revolution", detail: "Calibre 9P set a new benchmark for slimness." },
      { year: "1979", title: "Piaget Polo", detail: "Created an integrated luxury sports statement." },
    ],
    iconicModels: [
      { name: "Piaget Polo Date 42mm", slug: "piaget-polo-date-42", compareQuery: "Piaget Polo Date 42mm", highlight: "42mm · 100m · Cal 1110P" },
    ],
  },
  {
    slug: "rado",
    name: "Rado",
    country: "Switzerland · Lengnau",
    foundingYear: 1917,
    tagline: "Master of High-Tech Ceramic & Captain Cook Heritage",
    officialUrl: "https://www.rado.com/en_in/",
    summary:
      "Founded as Schlup & Co. in Lengnau in 1917 and launched as Rado in 1957, the brand pioneered scratchproof tungsten-carbide in 1962 (DiaStar) and plasma high-tech ceramic cases.",
    indiaConnect:
      "Deep cultural prestige in India for DiaStar Original, Centrix ceramic bracelets, and Captain Cook 300m divers.",
    signatureInnovations: [
      "1962 DiaStar hardmetal scratchproof bezel pioneer",
      "Monobloc plasma & high-tech ceramic case engineering",
      "80-hour Nivachron Rado Calibre R763",
    ],
    milestones: [
      { year: "1917", title: "Schlup & Co.", detail: "Three brothers began making watch movements in Lengnau." },
      { year: "1962", title: "Rado DiaStar 1", detail: "World's first scratch-resistant tungsten carbide & sapphire watch." },
      { year: "2017", title: "Captain Cook Revival", detail: "Reissued 1962 diver with concave ceramic bezel and 80h reserve." },
    ],
    iconicModels: [
      { name: "Captain Cook Automatic 42", slug: "rado-captain-cook-42", compareQuery: "Rado Captain Cook 42", highlight: "42mm · 300m · 80h Auto" },
    ],
  },
  {
    slug: "raymond-weil",
    name: "Raymond Weil",
    country: "Switzerland · Geneva",
    foundingYear: 1976,
    tagline: "Independent Geneva Family House Inspired by Music",
    officialUrl: "https://www.raymond-weil.com/",
    summary:
      "Founded in 1976 by Raymond Weil during the quartz crisis, this independent family-run Geneva house crafts Maestro, Freelancer, and the GPHG-winning Millesime small-seconds sector dress watch.",
    indiaConnect:
      "Widely stocked at Ethos and Indian boutiques for accessible Swiss automatic dress chronographs and sector dials.",
    signatureInnovations: [
      "Millesime sector-dial heritage winning 2023 GPHG Challenge Prize",
      "Freelancer skeleton & diver Swiss mechanicals",
      "Calibre RW1212 open-balance collaboration with Sellita",
    ],
    milestones: [
      { year: "1976", title: "Geneva Founding", detail: "Raymond Weil launched his independent Swiss maison amid the quartz crisis." },
      { year: "2007", title: "Freelancer Series", detail: "Introduced contemporary mechanical sport-dress line." },
      { year: "2023", title: "Millesime GPHG Win", detail: "Won Challenge Watch Prize in Geneva." },
    ],
    iconicModels: [
      { name: "Millesime Automatic Small Seconds", slug: "raymond-weil-millesime-39", compareQuery: "Raymond Weil Millesime 39.5", highlight: "39.5mm · RW4251 · Sapphire" },
    ],
  },
  {
    slug: "richard-mille",
    name: "Richard Mille",
    country: "Switzerland · Les Breuleux",
    foundingYear: 2001,
    tagline: "Formula 1 Materials, Carbon TPT & Skeletonized Engineering",
    officialUrl: "https://www.richardmille.com/",
    summary:
      "Founded in 2001 by Richard Mille and Dominique Guenat in the Swiss Jura, the maison treats watches like F1 chassis—crafting ultra-lightweight shock-resistant skeletonized movements in Titanium, Quartz TPT, and Carbon TPT.",
    indiaConnect:
      "Seen on top Indian cricketers and collectors; synonymous with ultra-light skeletonized sports haute horlogerie.",
    signatureInnovations: [
      "Spline-screwed tonneau tri-partite Carbon TPT & Quartz TPT cases",
      "Free-sprung titanium bridges absorbing 10,000+ Gs of shock",
      "Variable-geometry rotor adjusting winding inertia",
    ],
    milestones: [
      { year: "2001", title: "RM 001 Tourbillon", detail: "Launched with curved titanium tonneau case and torque indicator." },
      { year: "2010", title: "RM 027 Nadal", detail: "Demonstrated sub-20g mechanical durability during Grand Slam tennis." },
      { year: "2016", title: "RM 67-01 Extra Flat", detail: "Delivered ultra-thin 7.75mm skeleton automatic tonneau." },
    ],
    iconicModels: [
      { name: "RM 67-01 Extra Flat Automatic", slug: "richard-mille-rm67-01", compareQuery: "Richard Mille RM 67-01", highlight: "38.7x47.5mm · Titanium · 7.75mm" },
    ],
  },
  {
    slug: "rolex",
    name: "Rolex",
    country: "Switzerland · Geneva",
    foundingYear: 1905,
    tagline: "Oyster Waterproof Architecture, Perpetual Rotor & Chronometer Standard",
    officialUrl: "https://www.rolex.com/",
    summary:
      "Founded in 1905 by Hans Wilsdorf (with Alfred Davis in London before moving to Geneva), Rolex created the 1926 Oyster waterproof case and 1931 Perpetual full-rotor self-winding system. Owned by the Hans Wilsdorf Foundation in Geneva, it builds the Submariner, Daytona, and Datejust benchmarks.",
    indiaConnect:
      "The global benchmark among Indian collectors—Datejust, Submariner, Explorer, and Cosmograph Daytona lead heirloom demand.",
    signatureInnovations: [
      "1926 Oyster hermetically sealed case & Twinlock/Triplock screw-down crowns",
      "1931 Perpetual 360-degree self-winding rotor",
      "Superlative Chronometer (-2/+2 sec/day) with Chronergy escapement & Parachrom hairspring",
    ],
    milestones: [
      { year: "1905", title: "Wilsdorf & Davis", detail: "Hans Wilsdorf founded the firm in London and registered 'Rolex' in 1908." },
      { year: "1926", title: "Oyster Waterproof Case", detail: "Proved waterproofness on Mercedes Gleitze's 1927 English Channel swim." },
      { year: "1931", title: "Perpetual Rotor", detail: "Patented full-rotation self-winding rotor mechanism." },
      { year: "1953", title: "Submariner & Explorer", detail: "Conquered Mount Everest and pioneered 100m–300m dive watches." },
    ],
    iconicModels: [
      { name: "Submariner No-Date 124060", slug: "rolex-submariner-124060", compareQuery: "Rolex Submariner 124060", highlight: "41mm · 300m · Cal 3230" },
      { name: "Datejust 36 126234", slug: "rolex-datejust-36-126234", compareQuery: "Rolex Datejust 126234", highlight: "36mm · 100m · Cal 3235" },
      { name: "Cosmograph Daytona 126500LN", slug: "rolex-daytona-126500ln", compareQuery: "Rolex Daytona 126500LN", highlight: "40mm · 100m · Cal 4131" },
    ],
  },
  {
    slug: "seiko",
    name: "Seiko",
    country: "Japan · Tokyo",
    foundingYear: 1881,
    tagline: "Tokyo Vertical Manufacture: Seiko 5, Prospex & Presage",
    officialUrl: "https://www.seikowatches.com/in-en",
    summary:
      "Founded in Ginza in 1881 by Kintaro Hattori, Seiko pioneered Japan's first wristwatch (1913 Laurel), the 1969 Astron quartz watch, and the mechanical Seiko 5, Prospex diver, and Presage craft lines.",
    indiaConnect:
      "Cornerstone enthusiast brand across India for Seiko 5 SRPD, GMT SSK003, and Presage Cocktail Time.",
    signatureInnovations: [
      "Magic Lever bidirectional automatic winding",
      "Diashock protection & proprietary Hardlex / Sapphire",
      "Vertical manufacture across 4R36, 4R34 GMT, and 6R35 calibres",
    ],
    milestones: [
      { year: "1881", title: "K. Hattori Shop", detail: "Kintaro Hattori opened his watch store in Ginza, Tokyo." },
      { year: "1963", title: "Seiko 5 Born", detail: "Combined automatic winding, day-date, water resistance, and recessed crown." },
      { year: "1969", title: "Astron Quartz", detail: "Launched the world's first production quartz wristwatch." },
    ],
    iconicModels: [
      { name: "Seiko 5 Sports SRPD55", slug: "seiko-5-sports-srpd", compareQuery: "Seiko 5 SRPD55", highlight: "42.5mm · 100m · 4R36 Auto" },
      { name: "Seiko 5 GMT SSK003", slug: "seiko-5-gmt-ssk003", compareQuery: "Seiko SSK003", highlight: "42.5mm · GMT · 4R34" },
    ],
  },
  {
    slug: "sinn",
    name: "Sinn",
    country: "Germany · Frankfurt am Main",
    foundingYear: 1961,
    tagline: "German Instrument Tool Watches & Tegimented Submarine Steel",
    officialUrl: "https://www.sinn.de/en/",
    summary:
      "Founded in 1961 by pilot and flight instructor Helmut Sinn in Frankfurt, Sinn Spezialuhren builds uncompromising instrument watches featuring Ar-Dehumidifying capsules, Tegiment surface hardening, and submarine steel cases.",
    indiaConnect:
      "Prized by Indian tool-watch purists for the clean Sinn 556i and U50 500m submarine-steel diver.",
    signatureInnovations: [
      "Tegiment surface hardening (1200+ Vickers scratch resistance)",
      "Ar-Dehumidifying copper-sulfate moisture capsule & HYDRO oil-filled diving",
      "German U-Boat submarine steel cases",
    ],
    milestones: [
      { year: "1961", title: "Frankfurt Founding", detail: "Helmut Sinn launched direct-to-pilot navigation chronographs." },
      { year: "1995", title: "Ar-Dehumidifying Tech", detail: "Eliminated crystal fogging and oil degradation." },
      { year: "2005", title: "Submarine Steel U-Series", detail: "Introduced non-magnetic seawater-resistant cases." },
    ],
    iconicModels: [
      { name: "Sinn 556 I", slug: "sinn-556-i", compareQuery: "Sinn 556 I", highlight: "38.5mm · 200m · Sapphire" },
    ],
  },
  {
    slug: "swatch",
    name: "Swatch",
    country: "Switzerland · Biel/Bienne",
    foundingYear: 1983,
    tagline: "Savior of Swiss Watchmaking & Sistem51 51-Part Automatics",
    officialUrl: "https://www.swatch.com/en-in/",
    summary:
      "Launched in 1983 under Nicolas G. Hayek, Swatch streamlined Swiss quartz construction from 91 parts to 51, saving the Swiss industry and later introducing the 2013 Sistem51 automated mechanical calibre.",
    indiaConnect:
      "Iconic mall presence across India, further boosted by Bioceramic MoonSwatch and Scuba Fifty Fathoms releases.",
    signatureInnovations: [
      "1983 51-component Swiss quartz ultrasonic construction",
      "2013 Sistem51 single-central-screw 90-hour automatic movement",
      "Bioceramic ceramic-bioplastic composite cases",
    ],
    milestones: [
      { year: "1983", title: "First Swatch Collection", detail: "Debuted 12 bold Swiss-made watches in Zurich." },
      { year: "2013", title: "Sistem51", detail: "First fully robotically assembled 90-hour mechanical watch." },
      { year: "2022", title: "MoonSwatch Phenomenon", detail: "Sparked global queues pairing Omega and Swatch design." },
    ],
    iconicModels: [
      { name: "Swatch Sistem51 Irony", slug: "swatch-sistem51-irony", compareQuery: "Swatch Sistem51 Irony", highlight: "42mm · 90h Auto · Steel" },
    ],
  },
  {
    slug: "tag-heuer",
    name: "TAG Heuer",
    country: "Switzerland · La Chaux-de-Fonds",
    foundingYear: 1860,
    tagline: "Motorsport Chronographs: Carrera, Monaco & Aquaracer",
    officialUrl: "https://www.tagheuer.com/in/en/",
    summary:
      "Founded by Edouard Heuer in 1860, the maison invented the 1887 oscillating pinion, launched the 1963 Carrera and 1969 square Monaco (first automatic chronograph calibre 11), and leads Swiss motorsport timing.",
    indiaConnect:
      "Top Swiss luxury chronograph choice in India across Carrera, Monaco, and Aquaracer Professional 300.",
    signatureInnovations: [
      "1887 oscillating pinion clutch still used in modern chronographs",
      "1969 Calibre 11 Chronomatic automatic square waterproof Monaco",
      "TH20-00 80-hour column-wheel chronograph",
    ],
    milestones: [
      { year: "1860", title: "Saint-Imier Workshop", detail: "Edouard Heuer established precision pocket-chronograph production." },
      { year: "1963", title: "Heuer Carrera", detail: "Jack Heuer built an ultra-legible dashboard-inspired driver's watch." },
      { year: "1969", title: "Square Monaco", detail: "First water-resistant square automatic chronograph worn by Steve McQueen." },
    ],
    iconicModels: [
      { name: "Carrera Chronograph 39mm", slug: "tag-heuer-carrera-39", compareQuery: "TAG Heuer Carrera Glassbox 39", highlight: "39mm · TH20-00 · 80h" },
      { name: "Aquaracer Professional 300", slug: "tag-heuer-aquaracer-300", compareQuery: "TAG Heuer Aquaracer 300", highlight: "42mm · 300m · Ceramic" },
    ],
  },
  {
    slug: "timex",
    name: "Timex",
    country: "United States · Middlebury",
    foundingYear: 1854,
    tagline: "Waterbury Heritage, Indiglo & Marlin Mechanical Revivals",
    officialUrl: "https://shop.timexindia.com/",
    summary:
      "Tracing roots to Waterbury Clock Company in 1854, Timex created Indiglo electroluminescence (1992) and today delivers beloved Marlin hand-wound/automatic reissues and Q Timex retro sport divers.",
    indiaConnect:
      "Deep Indian presence for decades—Marlin, Q Timex, and Expedition Scout remain top affordable gifts.",
    signatureInnovations: [
      "1992 Indiglo full-dial uniform night illumination",
      "1960s Marlin curved-dial dress reissue",
      "Q Timex 1979 woven steel bracelet & GMT",
    ],
    milestones: [
      { year: "1854", title: "Waterbury Clock Co.", detail: "Founded in Connecticut's Brass Valley." },
      { year: "1950", title: "Timex Name Born", detail: "Launched shock-resistant V-Conic movement watches." },
      { year: "2017", title: "Marlin Mechanical", detail: "Revived hand-wound and automatic heritage collections." },
    ],
    iconicModels: [
      { name: "Timex Marlin Automatic", slug: "timex-marlin-automatic", compareQuery: "Timex Marlin Automatic", highlight: "40mm · Miyota Auto" },
      { name: "Q Timex 1979 Reissue", slug: "timex-q-reissue", compareQuery: "Q Timex Reissue", highlight: "38mm · 50m · Retro" },
    ],
  },
  {
    slug: "titan",
    name: "Titan",
    country: "India · Hosur",
    foundingYear: 1984,
    tagline: "India's Watchmaking Giant & Edge Ultra-Slim Pioneers",
    officialUrl: "https://www.titan.co.in/",
    summary:
      "Established in 1984 as a Tata Group and TIDCO joint venture in Hosur, Titan transformed Indian horology with ultra-reliable quartz watches, the record-slim 1.15mm Edge movement, and contemporary mechanical skeleton pieces.",
    indiaConnect:
      "India's most widely trusted modern watchmaker with service centres nationwide.",
    signatureInnovations: [
      "Titan Edge 1.15mm ultra-thin calibre (3.5mm total case height)",
      "Sapphire crystal formal & Octane chronograph lines",
      "In-house Tata-engineered mechanical skeleton calibres",
    ],
    milestones: [
      { year: "1984", title: "Hosur Factory Established", detail: "Partnered Tata Group with TIDCO to revolutionize Indian quartz." },
      { year: "2002", title: "Titan Edge Launch", detail: "Created one of the world's slimmest commercially produced watches." },
      { year: "2020s", title: "Mechanical Revival", detail: "Introduced skeletal automatic and ceramic dress editions." },
    ],
    iconicModels: [
      { name: "Titan Edge Slim Dress", slug: "titan-edge-slim-dress", compareQuery: "Titan Edge", highlight: "40mm · Sapphire · 3.6mm Slim" },
      { name: "Titan Mechanical Skeleton", slug: "titan-mechanical-skeleton", compareQuery: "Titan Mechanical Skeleton", highlight: "42mm · Sapphire · Auto" },
    ],
  },
  {
    slug: "tissot",
    name: "Tissot",
    country: "Switzerland · Le Locle",
    foundingYear: 1853,
    tagline: "Swiss Heritage Since 1853 & PRX Powermatic 80",
    officialUrl: "https://www.tissotwatches.com/en-in/",
    summary:
      "Founded in Le Locle in 1853, Tissot introduced the 1930 Antimagnétique wristwatch and powers modern icons like the PRX Powermatic 80 and Gentleman with 80-hour Nivachron/silicon movements.",
    indiaConnect:
      "India's #1 gateway Swiss watchmaker—PRX Powermatic 80 and Le Locle anchor collections nationwide.",
    signatureInnovations: [
      "80-hour Powermatic 80 calibre with Nivachron/silicon hairspring",
      "1978 PRX integrated-bracelet tonneau architecture",
      "1930 first anti-magnetic wristwatch",
    ],
    milestones: [
      { year: "1853", title: "Le Locle Founding", detail: "Charles-Félicien Tissot & son began crafting pocket watches." },
      { year: "1978", title: "Tissot Seastar Quartz", detail: "Integrated tonneau design later reborn as the PRX." },
      { year: "2021", title: "PRX Powermatic 80", detail: "Waffle-dial integrated automatic global smash." },
    ],
    iconicModels: [
      { name: "Tissot PRX Powermatic 80", slug: "tissot-prx-powermatic-80", compareQuery: "Tissot PRX Powermatic 80", highlight: "40mm · 100m · 80h Auto" },
      { name: "Tissot Gentleman Powermatic 80", slug: "tissot-gentleman-powermatic-80", compareQuery: "Tissot Gentleman Powermatic 80", highlight: "40mm · 100m · Silicon 80h" },
    ],
  },
  {
    slug: "tudor",
    name: "Tudor",
    country: "Switzerland · Geneva",
    foundingYear: 1926,
    tagline: "Hans Wilsdorf's Tool-Watch Sister: Black Bay & Pelagos",
    officialUrl: "https://www.tudorwatch.com/",
    summary:
      "Registered in 1926 by Rolex founder Hans Wilsdorf to deliver Oyster reliability at attainable luxury pricing, Tudor crafts METAS Master Chronometer in-house Kenissi calibres across Black Bay, Pelagos, and Ranger.",
    indiaConnect:
      "Massive waiting-list & enthusiast demand in India for the Black Bay 58, Black Bay 54, and Pelagos 39 titanium diver.",
    signatureInnovations: [
      "Snowflake hands (1969) & 70-hour weekend-proof Kenissi MT5402/MT5602",
      "METAS Master Chronometer certification on Black Bay 41 & 58 GMT",
      "T-Fit rapid micro-adjust bracelet clasp",
    ],
    milestones: [
      { year: "1926", title: "Trademark Registered", detail: "Hans Wilsdorf registered 'The Tudor' in Geneva." },
      { year: "1954", title: "Oyster Prince Submariner", detail: "Adopted by French Marine Nationale and US Navy." },
      { year: "2018", title: "Black Bay 58", detail: "39mm slim vintage-proportioned dive benchmark." },
    ],
    iconicModels: [
      { name: "Black Bay 58", slug: "tudor-black-bay-58", compareQuery: "Tudor Black Bay 58", highlight: "39mm · 200m · MT5402 70h" },
      { name: "Pelagos 39 Titanium", slug: "tudor-pelagos-39", compareQuery: "Tudor Pelagos 39", highlight: "39mm · Titanium · 200m" },
    ],
  },
  {
    slug: "ulysse-nardin",
    name: "Ulysse Nardin",
    country: "Switzerland · Le Locle",
    foundingYear: 1846,
    tagline: "Marine Chronometers, Silicon Pioneer & The Freak",
    officialUrl: "https://www.ulysse-nardin.com/",
    summary:
      "Founded in 1846 in Le Locle, Ulysse Nardin won over 4,300 marine chronometer prizes and shocked haute horlogerie in 2001 with The Freak—horology's first watch using silicon escapement wheels with no hands or dial.",
    indiaConnect:
      "Admired by Indian technical horology collectors for the Marine Torpilleur and Freak X.",
    signatureInnovations: [
      "2001 Freak first silicon escapement & rotating movement-as-minute-hand",
      "DiamonSil synthetic diamond-coated silicon",
      "Admiralty Marine Chronometer power-reserve gauges",
    ],
    milestones: [
      { year: "1846", title: "Le Locle Founding", detail: "23-year-old Ulysse Nardin built marine navigation chronometers." },
      { year: "1996", title: "Marine Chronometer 1846", detail: "Translated naval deck clocks to the wrist." },
      { year: "2001", title: "The Freak", detail: "Ushered in silicon watchmaking across Switzerland." },
    ],
    iconicModels: [
      { name: "Marine Torpilleur 42mm", slug: "ulysse-nardin-marine-torpilleur", compareQuery: "Ulysse Nardin Marine Torpilleur", highlight: "42mm · UN-118 · Silicon 60h" },
    ],
  },
  {
    slug: "vacheron-constantin",
    name: "Vacheron Constantin",
    country: "Switzerland · Geneva",
    foundingYear: 1755,
    tagline: "Oldest Continuously Operating Watchmaker & Overseas Icon",
    officialUrl: "https://www.vacheron-constantin.com/",
    summary:
      "Founded in Geneva in 1755 by Jean-Marc Vacheron, Vacheron Constantin holds 270+ uninterrupted years of Geneva Seal haute horlogerie—from the 1977 Reference 222 to the modern Overseas and Historiques 1921.",
    indiaConnect:
      "Long history with Indian royalty—notably bespoke 1930s Maharaja pocket watches—and strong demand for the Overseas.",
    signatureInnovations: [
      "Geneva Seal (Poinçon de Genève) across flagship calibres",
      "Overseas quick-swap steel, rubber, and alligator strap system",
      "Maltese Cross tourbillon cage & ultra-complex Grand Complications",
    ],
    milestones: [
      { year: "1755", title: "Jean-Marc Vacheron", detail: "Signed his first apprentice contract in Geneva on September 17, 1755." },
      { year: "1819", title: "Francois Constantin Joins", detail: "Coined motto 'Do better if possible, and that is always possible'." },
      { year: "1996", title: "Overseas Born", detail: "Built luxury 150m travel sport watch with Maltese Cross bezel." },
    ],
    iconicModels: [
      { name: "Overseas Self-Winding 4520V", slug: "vacheron-constantin-overseas-4520v", compareQuery: "Vacheron Constantin Overseas 4520V", highlight: "41mm · 150m · Cal 5100 60h" },
    ],
  },
  {
    slug: "victorinox",
    name: "Victorinox",
    country: "Switzerland · Ibach & Delémont",
    foundingYear: 1884,
    tagline: "Swiss Army Ruggedness & 130-Test I.N.O.X. Toughness",
    officialUrl: "https://www.victorinox.com/en-IN/",
    summary:
      "Founded by Karl Elsener in 1884 as the maker of the Original Swiss Army Knife, Victorinox launched Swiss Army Watches in 1989 and engineered the I.N.O.X. series—tested to survive 130 extreme shock, thermal, and 8-ton crush trials.",
    indiaConnect:
      "Strong retail footprint in India via I.N.O.X. Mechanical and FieldForce Swiss field watches.",
    signatureInnovations: [
      "130-test I.N.O.X. extreme durability certification",
      "ISO 6425 I.N.O.X. Professional Diver anti-magnetic sealing",
      "Recycled steel & forged carbon outdoor cases",
    ],
    milestones: [
      { year: "1884", title: "Ibach Cutlery Founded", detail: "Karl Elsener established his Swiss workshop." },
      { year: "1989", title: "Swiss Army Watches", detail: "Entered horology with rugged field instrumentation." },
      { year: "2014", title: "I.N.O.X. Debut", detail: "Survived 10m drops, freezing, and tank treads." },
    ],
    iconicModels: [
      { name: "I.N.O.X. Mechanical 43", slug: "victorinox-inox-mechanical-43", compareQuery: "Victorinox INOX Mechanical", highlight: "43mm · 200m · Sellita SW200-1" },
    ],
  },
  {
    slug: "zenith",
    name: "Zenith",
    country: "Switzerland · Le Locle",
    foundingYear: 1865,
    tagline: "1969 El Primero 36,000 VpH 1/10th-Second Chronograph",
    officialUrl: "https://www.zenith-watches.com/",
    summary:
      "Founded by Georges Favre-Jacot in Le Locle in 1865, Zenith built one of Switzerland's first fully integrated manufactures and unveiled the legendary 1969 El Primero—the world's first high-frequency 5 Hz integrated automatic chronograph.",
    indiaConnect:
      "Sought after by Indian mechanical chronograph connoisseurs for the Chronomaster Sport and Defy Skyline.",
    signatureInnovations: [
      "1969 El Primero 36,000 vph (5 Hz) 1/10th-second chronograph",
      "El Primero 3600 visible 10-second central sweep hand",
      "Defy Skyline 1/10th-second subdial escapement",
    ],
    milestones: [
      { year: "1865", title: "Georges Favre-Jacot", detail: "Unified all watchmaking trades under one roof in Le Locle." },
      { year: "1969", title: "El Primero Debut", detail: "First integrated automatic high-beat chronograph; saved by Charles Vermot." },
      { year: "2021", title: "Chronomaster Sport", detail: "Ceramic bezel 1/10th-second El Primero 3600 flagship." },
    ],
    iconicModels: [
      { name: "Chronomaster Sport 41", slug: "zenith-chronomaster-sport-41", compareQuery: "Zenith Chronomaster Sport", highlight: "41mm · 5Hz El Primero 3600" },
    ],
  },
  {
    slug: "zodiac",
    name: "Zodiac",
    country: "Switzerland · Le Locle",
    foundingYear: 1882,
    tagline: "1953 Sea Wolf Diver & Colorful Swiss Tool Heritage",
    officialUrl: "https://www.zodiacwatches.com/",
    summary:
      "Founded by Ariste Calame in Le Locle in 1882, Zodiac unveiled the Sea Wolf alongside Rolex and Blancpain in 1953—making civilian 200m diving accessible—and later pioneered colorful Aerospace GMTs and STP-powered skin divers.",
    indiaConnect:
      "A cult retro-diver favorite imported by Indian collectors for Super Sea Wolf Compression 53 and Watermelon colorways.",
    signatureInnovations: [
      "1953 Sea Wolf early purpose-built mechanical dive watch",
      "Swiss Technology Production (STP 1-11 / STP 1-21) in-group automatic calibres",
      "Mineral-crystal-capped vivid bi-color dive bezels",
    ],
    milestones: [
      { year: "1882", title: "Calame Workshop", detail: "Ariste Calame founded the Le Locle manufacture." },
      { year: "1953", title: "Zodiac Sea Wolf", detail: "Introduced at Basel Fair as one of the earliest dive watches." },
      { year: "2015", title: "Super Sea Wolf Revival", detail: "Reissued 1953/1960s skin divers with STP automatic movements." },
    ],
    iconicModels: [
      { name: "Super Sea Wolf Compression 53", slug: "zodiac-super-sea-wolf-53", compareQuery: "Zodiac Super Sea Wolf 53", highlight: "40mm · 200m · STP 1-11" },
    ],
  },
];

function normalizeBrandLookup(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

interface RawWorldBrandEntry {
  slug: string;
  name: string;
  country: string;
  founding_year: number;
  founder?: string;
  specialty?: string;
  iconic_collections?: string[];
  official_url: string;
  tagline: string;
  story: string;
  india_connect: string;
  signature_innovations?: string[];
  milestones?: BrandMilestone[];
  iconic_models?: IconicModelRef[];
}

const WORLD_BRAND_RAW = worldBrandsData as RawWorldBrandEntry[];
const WORLD_BY_SLUG = new Map(WORLD_BRAND_RAW.map((b) => [b.slug, b]));

// Enrich curated BRAND_STORIES in-place with founder, specialty, and iconicCollections metadata
for (const curated of BRAND_STORIES) {
  const match = WORLD_BY_SLUG.get(curated.slug);
  if (match) {
    if (!curated.founder && match.founder) curated.founder = match.founder;
    if (!curated.specialty && match.specialty) curated.specialty = match.specialty;
    if (!curated.iconicCollections && match.iconic_collections) {
      curated.iconicCollections = match.iconic_collections;
    }
  }
}

const CURATED_STORY_BY_SLUG = new Map(BRAND_STORIES.map((b) => [b.slug, b]));

export const ALL_BRAND_STORIES: BrandStoryEntry[] = [
  ...BRAND_STORIES,
  ...WORLD_BRAND_RAW.filter((w) => !CURATED_STORY_BY_SLUG.has(w.slug)).map(
    (w): BrandStoryEntry => ({
      slug: w.slug,
      name: w.name,
      country: w.country,
      foundingYear: w.founding_year,
      founder: w.founder,
      specialty: w.specialty,
      iconicCollections: w.iconic_collections,
      tagline: w.tagline,
      officialUrl: w.official_url,
      summary: w.story,
      indiaConnect: w.india_connect,
      signatureInnovations: w.signature_innovations ?? [],
      milestones: w.milestones ?? [],
      iconicModels: w.iconic_models ?? [],
    })
  ),
].sort((a, b) => a.name.localeCompare(b.name));

export function findBrandStory(brandNameOrSlug: string): BrandStoryEntry | null {
  const raw = brandNameOrSlug.trim().toLowerCase();
  const normalized = normalizeBrandLookup(brandNameOrSlug);
  if (!normalized) return null;

  const exact = ALL_BRAND_STORIES.find(
    (b) =>
      b.slug === raw ||
      normalizeBrandLookup(b.slug) === normalized ||
      normalizeBrandLookup(b.name) === normalized
  );
  if (exact) return exact;

  if (normalized.length < 3) return null;
  return (
    ALL_BRAND_STORIES.find(
      (b) =>
        normalized.includes(normalizeBrandLookup(b.slug)) ||
        normalized.includes(normalizeBrandLookup(b.name)) ||
        normalizeBrandLookup(b.name).includes(normalized)
    ) ?? null
  );
}
