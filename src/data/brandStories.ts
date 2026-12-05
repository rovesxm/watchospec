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
    slug: "hmt",
    name: "HMT",
    country: "India",
    foundingYear: 1961,
    tagline: "India's Mechanical Watchmaking Pioneer",
    officialUrl: "https://www.hmtwatches.in/",
    summary:
      "Founded in 1961 in Bengaluru as Hindustan Machine Tools in technical collaboration with Citizen Watch Co. of Japan, HMT democratized mechanical timekeeping across independent India with the legendary hand-wound HMT 0231 calibre.",
    indiaConnect:
      "Earned the affectionate title 'Timekeeper to the Nation'—gifted at graduations, weddings, and retirements across four generations of Indian households.",
    signatureInnovations: [
      "HMT Calibre 0231 17-jewel hand-wound mechanical workhorse",
      "Shock-resistant Parashock balance protection",
      "Iconic minimalist Bauhaus-inspired Indian sunburst dials",
    ],
    milestones: [
      {
        year: "1961",
        title: "Bengaluru Factory Inaugurated",
        detail:
          "Established India's first indigenous mechanical watch factory with Citizen Japan.",
      },
      {
        year: "1962",
        title: "HMT Janata Launched",
        detail:
          "35mm slim hand-wound dress watch praised by Prime Minister Jawaharlal Nehru.",
      },
      {
        year: "1970s",
        title: "Pilot & Kohinoor Era",
        detail:
          "Introduced luminous Pilot dial for IAF personnel and faceted-crystal Kohinoor.",
      },
    ],
    iconicModels: [
      {
        name: "HMT Janata",
        slug: "hmt-janata-mechanical",
        compareQuery: "HMT Janata",
        highlight: "35mm · Calibre 0231 Manual",
      },
      {
        name: "HMT Kohinoor",
        slug: "hmt-kohinoor-mechanical",
        compareQuery: "HMT Kohinoor",
        highlight: "35.5mm · Sunburst Dial",
      },
      {
        name: "HMT Pilot",
        slug: "hmt-pilot-mechanical",
        compareQuery: "HMT Pilot",
        highlight: "36mm · Luminous Numerals",
      },
      {
        name: "HMT Tareeq",
        slug: "hmt-tareeq-quartz",
        compareQuery: "HMT Tareeq",
        highlight: "36mm · Sunray Blue Quartz",
      },
    ],
  },
  {
    slug: "titan",
    name: "Titan",
    country: "India",
    foundingYear: 1984,
    tagline: "Architect of India's Modern Quartz & Slim Dress Era",
    officialUrl: "https://www.titan.co.in/",
    summary:
      "Established in 1984 as a joint venture between the Tata Group and TIDCO in Hosur, Titan transformed Indian horology with ultra-reliable quartz precision, sapphire dress icons, and contemporary skeleton automatics.",
    indiaConnect:
      "Grew into one of the world's largest integrated watch manufacturers from its Hosur, Tamil Nadu campus with nationwide service centers.",
    signatureInnovations: [
      "Titan Edge Calibre T9081 — wafer-thin 1.15mm quartz movement",
      "In-house skeletonized automatic dress calibres",
      "Precision CNC case finishing across Edge & Octane series",
    ],
    milestones: [
      {
        year: "1984",
        title: "Tata-TIDCO Partnership Signed",
        detail:
          "Founded to bring international quartz accuracy and design to India.",
      },
      {
        year: "2002",
        title: "Titan Edge World Record",
        detail:
          "Unveiled the world's slimmest commercially produced water-resistant quartz watch at 3.5mm case thickness.",
      },
      {
        year: "2020s",
        title: "Mechanical Revival",
        detail:
          "Expanded flagship Automatic Skeleton and Stellar horology collections.",
      },
    ],
    iconicModels: [
      {
        name: "Titan Edge",
        slug: "titan-edge-slim-dress",
        compareQuery: "Titan Edge",
        highlight: "3.5mm Ultra-Slim · Sapphire",
      },
      {
        name: "Titan Octane Chronograph",
        slug: "titan-octane-chronograph",
        compareQuery: "Titan Octane Chronograph",
        highlight: "43mm · 100m Sport Chrono",
      },
      {
        name: "Titan Mechanical Skeleton",
        slug: "titan-mechanical-skeleton",
        compareQuery: "Titan Mechanical Skeleton",
        highlight: "Open-Work Automatic",
      },
    ],
  },
  {
    slug: "dwc",
    name: "DWC",
    country: "India",
    foundingYear: 2021,
    tagline: "Delhi Watch Company — Indian Enthusiast Microbrand",
    officialUrl: "https://delhiwatchcompany.in/",
    summary:
      "Founded in New Delhi in 2021, DWC (Delhi Watch Company) bridges heritage Indian storytelling with proven Japanese Seiko NH35 automatic calibres, sapphire crystals, and collector-friendly 38–39.5mm proportions under ₹10,000.",
    indiaConnect:
      "Limited-batch drops celebrate Indian mountaineering (Everest), aviation (Vayu), and naval diving heritage (Havelock).",
    signatureInnovations: [
      "Sapphire crystal + 316L steel + NH35A specs under ₹9,000",
      "Compact collector-focused 38mm–39.5mm case sizing",
      "Exhibition casebacks & Hindi/Devanagari limited-edition accents",
    ],
    milestones: [
      {
        year: "2021",
        title: "Founded in New Delhi",
        detail:
          "Started with small-batch heritage watches crafted for Indian enthusiasts.",
      },
      {
        year: "2023",
        title: "Everest II & Vayu Aviation",
        detail:
          "Sold out rapid collector drops featuring NH35 automatic and sapphire specs.",
      },
      {
        year: "2024",
        title: "Havelock 200m Diver",
        detail:
          "Delivered true 200m ISO-grade diving capability in an accessible 38mm footprint.",
      },
    ],
    iconicModels: [
      {
        name: "DWC Everest",
        slug: "dwc-everest",
        compareQuery: "DWC Everest",
        highlight: "38mm · NH35 · 100m Sapphire",
      },
      {
        name: "DWC Vayu",
        slug: "dwc-vayu",
        compareQuery: "DWC Vayu",
        highlight: "39.5mm Pilot Automatic",
      },
      {
        name: "DWC Havelock",
        slug: "dwc-havelock",
        compareQuery: "DWC Havelock",
        highlight: "38mm · 200m Tool Diver",
      },
    ],
  },
  {
    slug: "argos",
    name: "Argos",
    country: "India",
    foundingYear: 2021,
    tagline: "Attainable Indian Mechanical Dress Horology",
    officialUrl: "https://www.argoswatch.in/",
    summary:
      "Argos Watch Co. is an independent Indian microbrand focused on refined dress automatics pairing domed sapphire crystals, sweeping seconds, and compact 39mm silhouettes with attainable Indian pricing.",
    indiaConnect:
      "Engineered around urban Indian wrist sizes (39mm case, 46mm lug-to-lug) with domestic warranty support.",
    signatureInnovations: [
      "Sapphire crystal & exhibition caseback on sub-₹10,000 automatics",
      "Compact 39mm dress proportions with 46mm lug-to-lug",
      "Suede and quick-release Italian leather straps",
    ],
    milestones: [
      {
        year: "2021",
        title: "Brand Debut",
        detail:
          "Introduced direct-to-collector automatic dress watches in India.",
      },
      {
        year: "2023",
        title: "Apollo Series Launch",
        detail:
          "Became a popular gateway automatic for Indian first-time mechanical buyers.",
      },
      {
        year: "2024",
        title: "Apollo 3 Refinement",
        detail:
          "Upgraded crystal to sapphire and slimmed profile to 10.5mm.",
      },
    ],
    iconicModels: [
      {
        name: "Argos Apollo 3",
        slug: "argos-apollo-3",
        compareQuery: "Argos Apollo 3",
        highlight: "39mm · Sapphire · Automatic",
      },
    ],
  },
  {
    slug: "bangalore-watch-company",
    name: "Bangalore Watch Company",
    country: "India",
    foundingYear: 2018,
    tagline: "Boutique Indian Luxury Watchmaking Inspired by Flight & Space",
    officialUrl: "https://www.bangalorewatchco.in/",
    summary:
      "Founded in 2018 in Bengaluru by Nirupesh Joshi and Mercy Amalraj, Bangalore Watch Company builds small-batch Swiss-powered luxury mechanicals celebrating Indian aviation, space exploration, and modern culture.",
    indiaConnect:
      "First modern luxury Indian watchmaker using reclaimed MiG-21 metal, Halcyon cricket pitch leather, and meteorite space tributes.",
    signatureInnovations: [
      "Swiss Sellita SW200-1 automatic movements cased in limited series",
      "Mach 1 MiG-21 Type 77 aviation fuselage bezel accents",
      "Cerakote titanium & multi-layer architectural dials",
    ],
    milestones: [
      {
        year: "2018",
        title: "Founded in Bengaluru",
        detail:
          "Launched the Renaissance Automatic dress watch before pivoting to aviation.",
      },
      {
        year: "2019",
        title: "Mach 1 Aviation Series",
        detail:
          "Paid homage to the Indian Air Force with Type 77 supersonic cues.",
      },
      {
        year: "2022",
        title: "Apogee Space Program",
        detail:
          "Introduced India's first titanium-cased automatic watch tribute to ISRO.",
      },
    ],
    iconicModels: [
      {
        name: "BWC Mach 1",
        slug: "bangalore-watch-company-mach-1",
        compareQuery: "Bangalore Watch Company Mach 1",
        highlight: "40mm · Sellita SW200 · 100m",
      },
    ],
  },
  {
    slug: "casio",
    name: "Casio",
    country: "Japan",
    foundingYear: 1946,
    tagline: "Digital Precision & Indestructible Everyday Value",
    officialUrl: "https://www.casio.com/in/watches/",
    summary:
      "Founded in Tokyo in 1946 by Tadao Kashio, Casio revolutionized global wristwatches in 1974 with the Casiotron auto-calendar digital watch, culminating in legends like the F-91W, Royale AE-1200, and Duro 200m diver.",
    indiaConnect:
      "Casio F-91W and A158WA remain among India's longest-running school, engineering-college, and daily-wear horological icons.",
    signatureInnovations: [
      "Calibre Module 593 ultra-efficient 7-year digital architecture",
      "Multi-mission World Time LC displays (AE-1200)",
      "200m diver engineering at entry-level pricing (MDV-106 Duro)",
    ],
    milestones: [
      {
        year: "1974",
        title: "Casiotron QW02",
        detail:
          "World's first digital wristwatch with full automatic calendar leap-year logic.",
      },
      {
        year: "1989",
        title: "F-91W Introduced",
        detail:
          "Designed by Ryusuke Moriai; became one of the most iconic wristwatches in history.",
      },
      {
        year: "2011",
        title: "Duro Marlin MDV-106",
        detail:
          "Delivered screw-down crown and 200m rating at unmatched value.",
      },
    ],
    iconicModels: [
      {
        name: "Casio F-91W",
        slug: "casio-f-91w",
        compareQuery: "Casio F-91W",
        highlight: "Iconic Retro Digital",
      },
      {
        name: "Casio A158WA",
        slug: "casio-a158wa-vintage",
        compareQuery: "Casio A158WA Vintage",
        highlight: "Chrome Vintage Steel",
      },
      {
        name: "Casio Duro MDV-106",
        slug: "casio-duro-mdv-106",
        compareQuery: "Casio Duro MDV-106",
        highlight: "44mm · 200m Screw-Down",
      },
    ],
  },
  {
    slug: "g-shock",
    name: "G-Shock",
    country: "Japan",
    foundingYear: 1983,
    tagline: "Triple 10 Toughness — Engineered Never to Break",
    officialUrl: "https://www.casio.com/in/watches/gshock/",
    summary:
      "Conceived by Casio engineer Kikuo Ibe in 1983 after dropping his father's heirloom watch, G-Shock introduced hollow-structure floating modules satisfying 'Triple 10': 10-meter drop survival, 10 bar water resistance, and 10-year battery vision.",
    indiaConnect:
      "The octagonal GA-2100 'CasiOak' and classic square DW-5600 define rugged tool-watch culture across India.",
    signatureInnovations: [
      "Hollow-structure urethane shock absorption",
      "Carbon Core Guard reinforced slim bezel architecture (GA-2100)",
      "Tough Solar + Multi-Band 6 atomic timekeeping",
    ],
    milestones: [
      {
        year: "1983",
        title: "DW-5000C Debut",
        detail:
          "First G-Shock forged after 200+ drop prototypes.",
      },
      {
        year: "1987",
        title: "DW-5600 Square Born",
        detail:
          "NASA-qualified square silhouette still produced nearly unchanged.",
      },
      {
        year: "2019",
        title: "GA-2100 'CasiOak'",
        detail:
          "Ultra-slim 11.8mm octagonal Carbon Core Guard blockbuster.",
      },
    ],
    iconicModels: [
      {
        name: "G-Shock GA-2100 CasiOak",
        slug: "g-shock-ga-2100-casioak",
        compareQuery: "G-Shock GA-2100",
        highlight: "11.8mm Slim · 200m Carbon Core",
      },
      {
        name: "G-Shock DW-5600E",
        slug: "g-shock-dw-5600",
        compareQuery: "G-Shock DW-5600",
        highlight: "Classic 200m Square",
      },
    ],
  },
  {
    slug: "timex",
    name: "Timex",
    country: "United States",
    foundingYear: 1854,
    tagline: "Takes a Licking and Keeps on Ticking Since Waterbury 1854",
    officialUrl: "https://www.timexindia.com/",
    summary:
      "Tracing its roots to the Waterbury Clock Company in Connecticut in 1854, Timex brought affordable mass mechanical engineering, Indiglo electroluminescent backlighting, and faithful retro reissues like the Marlin and Q Timex.",
    indiaConnect:
      "Enjoys deep heritage across India since Titan-Timex collaborations in the 1990s alongside strong authorized retail availability.",
    signatureInnovations: [
      "Indiglo full-dial electroluminescent night illumination (1992)",
      "Accessible mid-century 1960s Marlin mechanical/automatic revivals",
      "1979 Q Timex top-loading battery hatch & Pepsi bezel design",
    ],
    milestones: [
      {
        year: "1854",
        title: "Waterbury Clock Company",
        detail:
          "Founded in Connecticut, pioneering industrial watch affordability.",
      },
      {
        year: "1992",
        title: "Indiglo Invented",
        detail:
          "Revolutionized night legibility across quartz field and sport watches.",
      },
      {
        year: "2017",
        title: "Marlin Mechanical Revival",
        detail:
          "Sparked modern demand for compact vintage-proportioned dress mechanicals.",
      },
    ],
    iconicModels: [
      {
        name: "Timex Marlin Automatic",
        slug: "timex-marlin-automatic",
        compareQuery: "Timex Marlin Automatic",
        highlight: "40mm · Miyota Auto · Exhibition",
      },
      {
        name: "Timex Q Reissue",
        slug: "timex-q-reissue",
        compareQuery: "Q Timex 1979 Reissue",
        highlight: "38mm · Retro Woven Bracelet",
      },
      {
        name: "Timex Expedition Scout",
        slug: "timex-expedition-scout",
        compareQuery: "Timex Expedition Scout",
        highlight: "40mm Field · Indiglo",
      },
    ],
  },
  {
    slug: "seiko",
    name: "Seiko",
    country: "Japan",
    foundingYear: 1881,
    tagline: "True Vertically Integrated Japanese Manufactory",
    officialUrl: "https://www.seikowatches.com/in-en",
    summary:
      "Founded in Ginza, Tokyo in 1881 by Kintaro Hattori, Seiko produces everything from hairsprings and synthetic Hardlex/sapphire crystals to the legendary Magic Lever automatic winding system, Spring Drive, and 4R/6R mechanical calibres.",
    indiaConnect:
      "Seiko 5 Sports, Presage Cocktail Time, and Prospex divers form the backbone of Indian enthusiast collections.",
    signatureInnovations: [
      "Magic Lever bi-directional automatic winding (1959)",
      "Diafix shock protection & Hardlex tempered mineral crystal",
      "Quartz Astron 35SQ (1969) & Spring Drive tri-synchro regulator",
    ],
    milestones: [
      {
        year: "1881",
        title: "K. Hattori Shop Opened",
        detail:
          "Kintaro Hattori begins watch repair and clockmaking in Tokyo.",
      },
      {
        year: "1963",
        title: "Seiko 5 Launched",
        detail:
          "Defined five essential mechanical pillars including Diaflex mainspring & 100m durability.",
      },
      {
        year: "1969",
        title: "Quartz Astron & Calibre 6139",
        detail:
          "Simultaneously pioneered world's first quartz watch and vertical-clutch automatic chronograph.",
      },
    ],
    iconicModels: [
      {
        name: "Seiko 5 Sports SRPD55",
        slug: "seiko-5-sports-srpd",
        compareQuery: "Seiko 5 SRPD55",
        highlight: "Calibre 4R36 · 100m Hardlex",
      },
      {
        name: "Seiko 5 GMT SSK003",
        slug: "seiko-5-gmt-ssk003",
        compareQuery: "Seiko 5 GMT SSK003",
        highlight: "4R34 Caller GMT · 100m",
      },
      {
        name: "Seiko Presage Cocktail Time",
        slug: "seiko-presage-cocktail-srpb41",
        compareQuery: "Seiko Presage Cocktail Time SRPB41",
        highlight: "Sunray Ice-Blue Dress Dial",
      },
    ],
  },
  {
    slug: "citizen",
    name: "Citizen",
    country: "Japan",
    foundingYear: 1918,
    tagline: "Eco-Drive Solar Mastery & Mechanical Precision",
    officialUrl: "https://www.citizenwatches.co.in/",
    summary:
      "Founded in 1918 in Tokyo as Shokosha Watch Research Institute and named 'Citizen' in 1930, Citizen builds Eco-Drive watches powered by any light source plus integrated-bracelet mechanical hits like the Miyota-powered Tsuyosa.",
    indiaConnect:
      "Assisted India in launching HMT Watches in 1961 via technology transfer of Citizen's reliable manual-wind movement architecture.",
    signatureInnovations: [
      "Eco-Drive solar cell technology running months in darkness",
      "Super Titanium with Duratect surface hardening",
      "Miyota 8210 / 9015 high-beat mechanical calibre family",
    ],
    milestones: [
      {
        year: "1918",
        title: "Shokosha Founded",
        detail:
          "Began Swiss-level pocket and wristwatch manufacturing in Japan.",
      },
      {
        year: "1976",
        title: "Crystron Solar Cell",
        detail:
          "World's first light-powered analog quartz watch, ancestor of Eco-Drive.",
      },
      {
        year: "2022",
        title: "Tsuyosa Automatic Hit",
        detail:
          "Paired 40mm integrated steel bracelet and sapphire crystal with Miyota 8210.",
      },
    ],
    iconicModels: [
      {
        name: "Citizen Tsuyosa NJ0150",
        slug: "citizen-tsuyosa-nj0150",
        compareQuery: "Citizen Tsuyosa",
        highlight: "40mm · Sapphire · Integrated Steel",
      },
      {
        name: "Citizen Promaster Eco-Drive",
        slug: "citizen-promaster-eco-drive",
        compareQuery: "Citizen Promaster Eco-Drive",
        highlight: "200m ISO Solar Diver",
      },
    ],
  },
  {
    slug: "orient",
    name: "Orient",
    country: "Japan",
    foundingYear: 1950,
    tagline: "Pure In-House Mechanical Dress & Dive Value",
    officialUrl: "https://www.orientwatchusa.com/",
    summary:
      "Descending from Shogoro Yoshida's 1901 Tokyo watch shop and incorporated in 1950, Orient exclusively crafts in-house mechanical movements—treasured globally for the domed Bambino dress line and sapphire-equipped Kamasu divers.",
    indiaConnect:
      "A cult favorite among Indian mechanical collectors for combining in-house automatic calibres with classic mid-century finishing.",
    signatureInnovations: [
      "In-house F6724 hacking/hand-winding automatic calibre",
      "Signature box-domed crystals and radially brushed Roman dials",
      "40-hour power-reserve dial indicators on classic series",
    ],
    milestones: [
      {
        year: "1950",
        title: "Orient Watch Co. Established",
        detail:
          "Launched mechanical wristwatch production in Hino, Tokyo.",
      },
      {
        year: "1967",
        title: "Fineness Ultra-Thin Auto",
        detail:
          "Achieved one of the slimmest day-date automatic watches of its decade.",
      },
      {
        year: "2012",
        title: "Orient Bambino Series",
        detail:
          "Defined the gold standard for entry-level mechanical dress watches worldwide.",
      },
    ],
    iconicModels: [
      {
        name: "Orient Bambino Version 2",
        slug: "orient-bambino-v2",
        compareQuery: "Orient Bambino",
        highlight: "40.5mm · F6724 Auto · Domed Glass",
      },
    ],
  },
  {
    slug: "tissot",
    name: "Tissot",
    country: "Switzerland",
    foundingYear: 1853,
    tagline: "Innovators by Tradition — Le Locle Since 1853",
    officialUrl: "https://www.tissotwatches.com/en-in/",
    summary:
      "Founded in 1853 by Charles-Felicien Tissot and Charles-Emile Tissot in Le Locle, Switzerland, Tissot pairs Swiss heritage with modern anti-magnetic Nivachron Powermatic 80 calibres and the iconic 1978-inspired integrated PRX.",
    indiaConnect:
      "One of Switzerland's most accessible flagship Swiss Made brands in India across boutiques and authorized luxury dealers.",
    signatureInnovations: [
      "Powermatic 80 automatic calibre with 80-hour power reserve & Nivachron hairspring",
      "1978 Seastar-inspired integrated PRX tonneau steel bracelet",
      "First mass-produced dual-time & antimagnetic wristwatches (1930)",
    ],
    milestones: [
      {
        year: "1853",
        title: "Le Locle Founding",
        detail:
          "Opened in Jura mountains, launching world's first dual-zone pocket watch.",
      },
      {
        year: "1978",
        title: "Original PRX Silhouette",
        detail:
          "Slim integrated-bracelet sports design meaning Precise, Robust, X (10 ATM).",
      },
      {
        year: "2021",
        title: "PRX Powermatic 80",
        detail:
          "Paired waffle tapisserie dial and 80h calibre into an instant modern classic.",
      },
    ],
    iconicModels: [
      {
        name: "Tissot PRX Powermatic 80",
        slug: "tissot-prx-powermatic-80",
        compareQuery: "Tissot PRX",
        highlight: "40mm · 80h Reserve · Sapphire",
      },
      {
        name: "Tissot Gentleman Powermatic 80",
        compareQuery: "Tissot Gentleman Powermatic 80",
        highlight: "40mm · Silicon/Nivachron · 100m",
      },
    ],
  },
  {
    slug: "omega",
    name: "Omega",
    country: "Switzerland",
    foundingYear: 1848,
    tagline: "Precision Master Chronometers & The First Watch on the Moon",
    officialUrl: "https://www.omegawatches.com/",
    summary:
      "Founded in La Chaux-de-Fonds in 1848 by Louis Brandt, Omega holds NASA flight qualification for Apollo lunar missions with the Speedmaster Professional and pioneers George Daniels' low-friction Co-Axial escapement.",
    indiaConnect:
      "Worn by discerning Indian collectors and featured across official boutiques in Mumbai, New Delhi, and Bengaluru.",
    signatureInnovations: [
      "Co-Axial escapement reducing sliding friction and service intervals",
      "METAS Master Chronometer 15,000-gauss magnetic resistance",
      "Speedmaster Calibre 321 / 3861 NASA moonwalk chronograph heritage",
    ],
    milestones: [
      {
        year: "1894",
        title: "19-Ligne 'Omega' Calibre",
        detail:
          "So precise and interchangeable it gave the company its permanent name.",
      },
      {
        year: "1969",
        title: "Apollo 11 Lunar Landing",
        detail:
          "Speedmaster Professional became the first watch worn on the Moon.",
      },
      {
        year: "1999",
        title: "Co-Axial Calibre 2500",
        detail:
          "Industrialized the first major new mechanical escapement in 250 years.",
      },
    ],
    iconicModels: [
      {
        name: "Omega Speedmaster Moonwatch",
        compareQuery: "Omega Speedmaster Professional",
        highlight: "42mm · Calibre 3861",
      },
      {
        name: "Omega Seamaster Diver 300M",
        compareQuery: "Omega Seamaster Diver 300M",
        highlight: "42mm · Co-Axial 8800",
      },
    ],
  },
  {
    slug: "rolex",
    name: "Rolex",
    country: "Switzerland",
    foundingYear: 1905,
    tagline: "Oyster Waterproof Architecture & Perpetual Precision",
    officialUrl: "https://www.rolex.com/",
    summary:
      "Founded in 1905 by Hans Wilsdorf and Alfred Davis in London before moving to Geneva in 1919, Rolex invented the hermetically sealed Oyster case (1926) and bidirectional Perpetual rotor (1931), setting modern luxury sports watch standards.",
    indiaConnect:
      "Longstanding symbol of horological achievement in India with storied vintage Datejust and Explorer provenance.",
    signatureInnovations: [
      "Oyster twin-lock & triplock screw-down waterproof case architecture (1926)",
      "Perpetual 360-degree self-winding rotor mechanism (1931)",
      "Superlative Chronometer (-2/+2 seconds/day) Parachrom hairspring",
    ],
    milestones: [
      {
        year: "1926",
        title: "First Waterproof Oyster",
        detail:
          "Proven across a 10-hour English Channel swim by Mercedes Gleitze.",
      },
      {
        year: "1953",
        title: "Submariner & Explorer Era",
        detail:
          "Reached Mount Everest summit and pioneered 100m+ civilian dive watches.",
      },
      {
        year: "1956",
        title: "Day-Date Reference 6511",
        detail:
          "First wristwatch spelling the day of the week in full alongside date.",
      },
    ],
    iconicModels: [
      {
        name: "Rolex Submariner 124060",
        compareQuery: "Rolex Submariner 124060",
        highlight: "41mm · 300m · Calibre 3230",
      },
      {
        name: "Rolex Explorer 36",
        compareQuery: "Rolex Explorer 124270",
        highlight: "36mm · Oystersteel · 100m",
      },
    ],
  },
];

export function findBrandStory(brandNameOrSlug: string): BrandStoryEntry | null {
  const key = brandNameOrSlug.trim().toLowerCase();
  if (!key) return null;
  return (
    BRAND_STORIES.find(
      (b) =>
        b.slug === key ||
        b.name.toLowerCase() === key ||
        key.includes(b.slug) ||
        b.name.toLowerCase().includes(key)
    ) ?? null
  );
}
