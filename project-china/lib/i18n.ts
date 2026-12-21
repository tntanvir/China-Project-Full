export type Locale =
  | "en"
  | "zh"
  | "bn"
  | "de"
  | "ja"
  | "ko"
  | "hi"
  | "ur"
  | "fr"
  | "it"
  | "es"
  | "ru"
  | "pt"
  | "ar"
  | "tr"
  | "af";

export type CountryCode =
  | "US"
  | "GB"
  | "CA"
  | "AU"
  | "CN"
  | "BD"
  | "DE"
  | "JP"
  | "KR"
  | "IN"
  | "PK"
  | "FR"
  | "IT"
  | "ES"
  | "RU"
  | "BR"
  | "SA"
  | "AE"
  | "TR"
  | "ZA";

export type CountryOption = {
  countryCode: CountryCode;
  locale: Locale;
  label: string;
  nativeLabel: string;
  shortLabel: string;
};

export const countryGoogleLangMap: Record<CountryCode, string> = {
  CN: "zh-CN", // China -> Chinese
  US: "en",    // United States -> English
  GB: "en",    // United Kingdom -> English
  DE: "de",    // Germany -> German
  JP: "ja",    // Japan -> Japanese
  KR: "ko",    // South Korea -> Korean
  CA: "en",    // Canada -> English
  AU: "en",    // Australia -> English
  BD: "bn",    // Bangladesh -> Bangla
  IN: "hi",    // India -> Hindi
  PK: "ur",    // Pakistan -> Urdu
  FR: "fr",    // France -> French
  IT: "it",    // Italy -> Italian
  ES: "es",    // Spain -> Spanish
  RU: "ru",    // Russia -> Russian
  BR: "pt",    // Brazil -> Portuguese
  SA: "ar",    // Saudi Arabia -> Arabic
  AE: "ar",    // United Arab Emirates -> Arabic
  TR: "tr",    // Turkey -> Turkish
  ZA: "af",    // South Africa -> Afrikaans
};

export type NavItem = {
  title: string;
  items: string[];
};

export type Dictionary = {
  navbar: {
    companyName: string;
    logoAlt: string;
    badge: string;
    countries: string;
    selectCountry: string;
    navigation: string;
    explore: string;
    login: string;
    homePanelTitle: string;
    homePanelDescription: string;
    navItems: NavItem[];
    homeHighlights: {
      label: string;
      description: string;
    }[];
    theme: {
      toggle: string;
      light: string;
      dark: string;
      system: string;
    };
  };
  home: {
    title: string;
    description: string;
    selectedLanguage: string;
  };
  sections: {
    hero: {
      eyebrow: string;
      title: string;
      description: string;
      quoteBtn: string;
      productsBtn: string;
      badges: string[];
    };
    about: {
      eyebrow: string;
      title: string;
      description: string;
      videoTitle: string;
    };
    products: {
      eyebrow: string;
      title: string;
      description: string;
      allLink: string;
      videoTitle: string;
      items: string[];
    };
    capability: {
      eyebrow: string;
      title: string;
      description: string;
      videoTitle: string;
      items: string[];
    };
    assembly: {
      eyebrow: string;
      title: string;
      description: string;
      videoTitle: string;
      items: string[];
    };
    quality: {
      eyebrow: string;
      title: string;
      description: string;
      videoTitle: string;
      steps: string[];
    };
    industries: {
      eyebrow: string;
      title: string;
      description: string;
      videoTitle: string;
      items: string[];
    };
    factory: {
      eyebrow: string;
      title: string;
      description: string;
      videoTitle: string;
    };
    contact: {
      eyebrow: string;
      title: string;
      description: string;
      salesBtn: string;
      supportBtn: string;
      videoTitle: string;
    };
    network: {
      badge: string;
      title: string;
      description: string;
    };
    testimonials: {
      badge: string;
      title: string;
      description: string;
    };
  };
  footer: {
    description: string;
    aboutTitle: string;
    productsTitle: string;
    capabilitiesTitle: string;
    contactTitle: string;
    addressLabel: string;
    addressVal: string;
    phoneLabel: string;
    phoneVal: string;
    emailLabel: string;
    emailVal: string;
    copyright: string;
  };
  heroSlider: {
    badge: string;
    quoteTitle: string;
    tabPcb: string;
    tabPcba: string;
    boardType: string;
    layers: string;
    quantity: string;
    dimensions: string;
    material: string;
    surfaceFinish: string;
    instantPrice: string;
    calculateBtn: string;
    uploadGerber: string;
    badges: string[];
  };
  stats: {
    items: { value: string; label: string; desc: string }[];
  };
  advantages: {
    eyebrow: string;
    title: string;
    description: string;
    items: { title: string; desc: string }[];
  };
  processSteps: {
    eyebrow: string;
    title: string;
    description: string;
    items: { step: string; title: string; desc: string }[];
  };
  facility: {
    badge: string;
    title: string;
    description: string;
    liveVideo: string;
    zones: {
      title: string;
      subtitle: string;
      badge: string;
      tagline: string;
      specs: { label: string; val: string }[];
      highlights: string[];
    }[];
  };
  inquiryForm: {
    title: string;
    description: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    boardTypeLabel: string;
    requirementLabel: string;
    submitBtn: string;
    submitting: string;
  };
  productCategories?: {
    eyebrow: string;
    title: string;
    description: string;
    viewGrid: string;
    viewMatrix: string;
    categories: {
      all: string;
      rigid: string;
      flex: string;
      advanced: string;
      pcba: string;
    };
    labels: {
      turnaround: string;
      specs: string;
      bestFor: string;
      instantQuote: string;
      viewSpecs: string;
      matrixHeaderProduct: string;
      matrixHeaderArch: string;
      matrixHeaderTurn: string;
      matrixHeaderApps: string;
      matrixHeaderAction: string;
    };
    customTrack: {
      title: string;
      description: string;
      uploadBtn: string;
      supportPill: string;
    };
    items?: Record<string, {
      title: string;
      subtitle: string;
      description: string;
      turnaround: string;
      bestFor: string;
    }>;
  };
  networkGlobe?: {
    badge: string;
    title: string;
    description: string;
    telemetry: {
      coverageLabel: string;
      coverageValue: string;
      coverageSub: string;
      airTransitLabel: string;
      airTransitValue: string;
      airTransitSub: string;
      customsLabel: string;
      customsValue: string;
      customsSub: string;
    };
    corridorTitle: string;
    corridorSubtitle: string;
    panel: {
      title: string;
      originLabel: string;
      originValue: string;
      hubLabel: string;
      hubValue: string;
      carrierLabel: string;
      leadTimeLabel: string;
      customsLabel: string;
      customsValue: string;
      calculateBtn: string;
    };
    carrierTicker: {
      insured: string;
    };
    routes?: Record<string, {
      destCity: string;
      transitTime: string;
      carrier: string;
      notes: string;
    }>;
  };
  testimonialsHub?: {
    eyebrow: string;
    title: string;
    description: string;
    kpis: {
      reviewsValue: string;
      reviewsLabel: string;
      reviewsSub: string;
      deliveryValue: string;
      deliveryLabel: string;
      deliverySub: string;
      impedanceValue: string;
      impedanceLabel: string;
      impedanceSub: string;
      turnaroundValue: string;
      turnaroundLabel: string;
      turnaroundSub: string;
    };
    scrubberTitle: string;
    tabs: {
      stackup: string;
      inspection: string;
      logistics: string;
      oscilloscope: string;
    };
    warranty: {
      badge: string;
      title: string;
      description: string;
      ctaBtn: string;
      uploadBtn: string;
    };
  };
  aboutPage?: {
    hero: {
      badge: string;
      title: string;
      highlight: string;
      description: string;
      downloadPdf: string;
      browseSlides: string;
      requestQuote: string;
      camReview: string;
      rapidBuild: string;
      iatfStandard: string;
      directFactory: string;
    };
    section1: {
      badge: string;
      title: string;
      description: string;
      downloadBtn: string;
      dossierTitle: string;
      dossierBadge: string;
    };
    section2: {
      badge: string;
      title: string;
      description: string;
      connectBtn: string;
    };
    section3: {
      badge: string;
      title: string;
      description: string;
      dfmBtn: string;
      tableTitle: string;
      tableBadge: string;
      colParameter: string;
      colDirectFactory: string;
      colBroker: string;
    };
    section4: {
      badge: string;
      title: string;
      description: string;
      quoteBtn: string;
      surfaceFinishesTitle: string;
    };
    section5: {
      badge: string;
      title: string;
      description: string;
    };
    section6: {
      badge: string;
      title: string;
      description: string;
      lockRatesBtn: string;
      faqTitle: string;
    };
    section7: {
      badge: string;
      title: string;
      description: string;
      startProjectBtn: string;
    };
    cta: {
      badge: string;
      title: string;
      description: string;
      uploadBtn: string;
      downloadBtn: string;
      contactBtn: string;
    };
  };
};

export const defaultLocale = "en" as const;

export const countryOptions: CountryOption[] = [
  {
    countryCode: "CN",
    locale: "zh",
    label: "China",
    nativeLabel: "中文 (Chinese)",
    shortLabel: "CN",
  },
  {
    countryCode: "US",
    locale: "en",
    label: "United States",
    nativeLabel: "English (US)",
    shortLabel: "US",
  },
  {
    countryCode: "GB",
    locale: "en",
    label: "United Kingdom",
    nativeLabel: "English (UK)",
    shortLabel: "UK",
  },
  {
    countryCode: "DE",
    locale: "de",
    label: "Germany",
    nativeLabel: "German (Deutsch)",
    shortLabel: "DE",
  },
  {
    countryCode: "JP",
    locale: "ja",
    label: "Japan",
    nativeLabel: "Japanese (日本語)",
    shortLabel: "JP",
  },
  {
    countryCode: "KR",
    locale: "ko",
    label: "South Korea",
    nativeLabel: "Korean (한국어)",
    shortLabel: "KR",
  },
  {
    countryCode: "CA",
    locale: "en",
    label: "Canada",
    nativeLabel: "English (CA)",
    shortLabel: "CA",
  },
  {
    countryCode: "AU",
    locale: "en",
    label: "Australia",
    nativeLabel: "English (AU)",
    shortLabel: "AU",
  },
  {
    countryCode: "BD",
    locale: "bn",
    label: "Bangladesh",
    nativeLabel: "Bangla (বাংলা)",
    shortLabel: "BD",
  },
  {
    countryCode: "IN",
    locale: "hi",
    label: "India",
    nativeLabel: "Hindi (हिन्दी)",
    shortLabel: "IN",
  },
  {
    countryCode: "PK",
    locale: "ur",
    label: "Pakistan",
    nativeLabel: "Urdu (اردو)",
    shortLabel: "PK",
  },
  {
    countryCode: "FR",
    locale: "fr",
    label: "France",
    nativeLabel: "French (Français)",
    shortLabel: "FR",
  },
  {
    countryCode: "IT",
    locale: "it",
    label: "Italy",
    nativeLabel: "Italian (Italiano)",
    shortLabel: "IT",
  },
  {
    countryCode: "ES",
    locale: "es",
    label: "Spain",
    nativeLabel: "Spanish (Español)",
    shortLabel: "ES",
  },
  {
    countryCode: "RU",
    locale: "ru",
    label: "Russia",
    nativeLabel: "Russian (Русский)",
    shortLabel: "RU",
  },
  {
    countryCode: "BR",
    locale: "pt",
    label: "Brazil",
    nativeLabel: "Portuguese (Português)",
    shortLabel: "BR",
  },
  {
    countryCode: "SA",
    locale: "ar",
    label: "Saudi Arabia",
    nativeLabel: "Arabic (العربية)",
    shortLabel: "SA",
  },
  {
    countryCode: "AE",
    locale: "ar",
    label: "United Arab Emirates",
    nativeLabel: "Arabic (العربية)",
    shortLabel: "AE",
  },
  {
    countryCode: "TR",
    locale: "tr",
    label: "Turkey",
    nativeLabel: "Turkish (Türkçe)",
    shortLabel: "TR",
  },
  {
    countryCode: "ZA",
    locale: "af",
    label: "South Africa",
    nativeLabel: "Afrikaans",
    shortLabel: "ZA",
  },
];

export const sourceDictionary: Dictionary = {
  navbar: {
    companyName: "FT PCB (Feitian Electronic Technology)",
    logoAlt: "FT PCB Logo",
    badge: "Direct Factory PCB  Partner",
    countries: "Global Region",
    selectCountry: "Select Country / Language",
    navigation: "Navigation",
    explore: "Explore",
    login: "Login",
    homePanelTitle: "Explore FT PCB at a Glance",
    homePanelDescription: "Direct manufacturing factory, cleanroom capabilities, and customer support.",
    navItems: [
      {
        title: "Home",
        items: ["Welcome", "News & Updates", "Careers"],
      },
      {
        title: "About FT PCB",
        items: [
          "Company Profile",
          "How It Works",
          "Partnership",
          "Privacy Policy",
          "Terms of Service",
        ],
      },
      {
        title: "Products",
        items: ["PCB Products", "PCBA Products"],
      },
      {
        title: "PCB Manufacture",
        items: [
          "Overview",
          "Process Flowchart",
          "Equipments",
          "Material",
          "Impedance PCB",
          "Testing",
          "Prototype",
          "FAQ",
        ],
      },
      {
        title: "PCB Assembly",
        items: [
          "Overview",
          "Equipments",
          "Prototype Assembly",
          "Low Volume",
          "High Volume",
          "Fast Turn",
          "Turnkey",
          "Partial Turnkey",
          "FAQ",
        ],
      },
      {
        title: "Capability",
        items: [
          "Rigid PCB",
          "SMT",
          "Metal Core",
          "Flex PCB",
          "Testing",
          "Quality Control",
        ],
      },
      {
        title: "Value Add Service",
        items: [
          "Components Sourcing",
          "Cable Harness",
          "Coating",
          "Programming",
          "Stencil",
        ],
      },
      {
        title: "Contact",
        items: ["Sales Inquiry", "Support Team", "Office Address"],
      },
    ],
    homeHighlights: [
      {
        label: "Welcome",
        description: "Direct manufacturing from our 18,000 m² cleanroom factory.",
      },
      {
        label: "News & Updates",
        description: "Latest production line expansions and monthly capacity updates.",
      },
      {
        label: "Careers",
        description: "Join our electronics hardware engineering team in Fujian and Shenzhen.",
      },
    ],
    theme: {
      toggle: "Toggle Theme",
      light: "Light",
      dark: "Dark",
      system: "System",
    },
  },
  home: {
    title: "Welcome to Feitian PCB",
    description: "Choose a country from the navbar to translate the entire website dynamically.",
    selectedLanguage: "Current Language",
  },
  sections: {
    hero: {
      eyebrow: "Direct PCB & PCBA Factory",
      title: "Precision PCB Production & Turnkey SMT Assembly",
      description: "Bare circuit board fabrication, automated SMT assembly, and global express delivery across 60+ countries.",
      quoteBtn: "Instant PCB Quote",
      productsBtn: "Explore Products",
      badges: ["1-32 Layers", "100% E-Testing", "IPC Class 2/3"],
    },
    about: {
      eyebrow: "Engineering Advantage",
      title: "Direct Factory Control from Gerber to Delivery",
      description: "Factory-direct pricing, ISO 9001:2015 quality control, and fast CAM review.",
      videoTitle: "Smart Factory Tour Video",
    },
    products: {
      eyebrow: "Product Families",
      title: "PCB Product Categories",
      description: "Explore our bare PCB and turnkey assembly capabilities.",
      allLink: "All Products",
      videoTitle: "Product Showcase Video",
      items: [
        "Rigid Multi-Layer PCB",
        "Flexible Circuits (FPC)",
        "Rigid-Flex PCB",
        "Aluminum MCPCB",
        "High-Frequency Rogers PCB",
        "Any-Layer HDI Microvia",
      ],
    },
    capability: {
      eyebrow: "Capability",
      title: "Advanced PCB & SMT Manufacturing Capabilities",
      description: "1-32 layers, 0201 SMT passives, 0.4mm BGA, ±5% impedance, and heavy copper up to 6oz.",
      videoTitle: "Factory Capability Walkthrough",
      items: [
        "1-32 Layers Multilayer Rigid & HDI",
        "Controlled Impedance & Microstrip Matching",
        "Fast Prototype & High-Volume Production",
        "ENIG 2u\", Immersion Silver/Tin, HASL Finish",
        "100% AOI, Flying Probe & X-Ray Testing",
        "Free Engineering DFM Review Before Production",
      ],
    },
    assembly: {
      eyebrow: "Turnkey PCBA",
      title: "Full Turnkey PCB Assembly Services",
      description: "Automated Yamaha SMT lines, wave soldering, genuine sourcing, and functional testing.",
      videoTitle: "Automated SMT Assembly Process",
      items: [
        "High-Speed SMT Pick & Place",
        "Through-Hole Selective Soldering",
        "100% Genuine Component Sourcing",
        "24h-48h Quick-Turn Assembly",
        "Box Build & Enclosure Integration",
        "Complete Functional Testing (FCT)",
      ],
    },
    quality: {
      eyebrow: "Quality Assurance",
      title: "Zero-Defect Quality Control",
      description: "Compliant with IPC-A-600/610 Class 2/3, ISO 9001:2015, UL 94V-0, and RoHS/REACH.",
      videoTitle: "Quality Control Laboratory",
      steps: [
        "Incoming Raw Material Chemical Verification",
        "Laser Direct Imaging (LDI) Inner/Outer Layer Check",
        "Automated Optical Inspection (AOI)",
        "100% Electrical Flying Probe Netlist Testing",
        "X-Ray BGA Voiding & Solder Joint Verification",
        "Vacuum Moisture-Barrier Packaging with Desiccant",
      ],
    },
    industries: {
      eyebrow: "Industries Served",
      title: "Trusted by Mission-Critical Electronics Teams",
      description: "Industrial automation, automotive EV, medical devices, 5G telecom, and aerospace.",
      videoTitle: "Industry Applications Video",
      items: [
        "Industrial Automation & Robotics",
        "Automotive & EV Power Electronics",
        "Wireless & 5G Telecom Infrastructure",
        "Medical Wearables & Surgical Devices",
        "IoT Gateways & Smart Sensors",
        "Clean Energy & Power Inverters",
      ],
    },
    factory: {
      eyebrow: "Smart Cleanroom Facility",
      title: "Automated Cleanroom Manufacturing Plant",
      description: "Automated bare PCB cleanroom production lines, LDI laser imaging, high-speed CNC drilling, VCP ENIG gold plating, and 100% flying probe testing.",
      videoTitle: "Factory Live Tour Video",
    },
    contact: {
      eyebrow: "Instant Quote",
      title: "Ready to Start Your PCB or PCBA Build?",
      description: "Upload Gerber files for instant pricing and free DFM review.",
      salesBtn: "Contact Sales Engineering",
      supportBtn: "24/7 Technical Support",
      videoTitle: "Customer Communication Video",
    },
    network: {
      badge: "Global Air Express",
      title: "Global Precision PCB Supply Chain",
      description: "Direct air freight connecting our Wuping campus to 60+ countries via DHL, FedEx, and UPS.",
    },
    testimonials: {
      badge: "Verified Reviews",
      title: "What Global Hardware Teams Say",
      description: "Production feedback and test reports from engineers across 60+ countries.",
    },
  },
  footer: {
    description: "Precision PCB fabrication and turnkey PCBA manufacturing from prototype to volume.",
    aboutTitle: "About Us",
    productsTitle: "Product Families",
    capabilitiesTitle: "Capabilities",
    contactTitle: "Contact Factory",
    addressLabel: "Factory Address",
    addressVal: "Yanqian Industrial Cluster, Wuping County, Longyan City, Fujian Province, China | Shenzhen Center: Fenghuang Zhi Gu, Baoan District, Shenzhen, China",
    phoneLabel: "Direct Phone",
    phoneVal: "+86 189 2742 6587",
    emailLabel: "Engineering Email",
    emailVal: "ft-osr@feitianpcb.com",
    copyright: "© 2026 Feitian PCB (Wuping Feitian Electronic Technology Co., Ltd.). All rights reserved.",
  },
  heroSlider: {
    badge: "1-32 Layers • Rigid FR4",
    quoteTitle: "Fast PCB  Instant Quote",
    tabPcb: "Standard PCB",
    tabPcba: "SMT Assembly",
    boardType: "Board Type",
    layers: "Layers",
    quantity: "Quantity",
    dimensions: "Dimensions",
    material: "Material",
    surfaceFinish: "Surface Finish",
    instantPrice: "Est. Price",
    calculateBtn: "Quote Now",
    uploadGerber: "Drop or browse your Gerber zip file",
    badges: ["100% E-Tested", "24H Turnaround", "Free DFM Review", "Direct Factory"],
  },
  stats: {
    items: [
      { value: "15+", label: "Years Manufacturing Experience", desc: "Trusted by 10,000+ engineers globally" },
      { value: "18,000 m²", label: "Automated Production Facility", desc: "Fujian & Shenzhen smart factories" },
      { value: "50,000 m²", label: "Monthly PCB Capacity", desc: "From fast prototype to volume runs" },
      { value: "60+", label: "Global Export Regions", desc: "Express delivery via DHL, FedEx, UPS" },
    ],
  },
  advantages: {
    eyebrow: "Factory Advantages",
    title: "Why Hardware Teams Choose Feitian PCB",
    description: "End-to-end manufacturing precision with transparent factory direct pricing.",
    items: [
      { title: "Guaranteed High Quality", desc: "100% E-test, flying probe testing, AOI visual inspection, and cross-section analysis." },
      { title: "24h Quick-Turn Delivery", desc: "Fast prototyping and responsive production scheduling built for urgent deadlines." },
      { title: "Factory Direct Pricing", desc: "Transparent quotation with zero hidden markups from our own manufacturing plants." },
      { title: "Cutting-Edge Technology", desc: "Any-layer HDI, blind/buried vias, heavy copper (up to 6oz), and controlled impedance." },
      { title: "Global Express Logistics", desc: "Worldwide insured door-to-door courier shipping via DHL, FedEx, and UPS." },
    ],
  },
  processSteps: {
    eyebrow: "Production Workflow",
    title: "7-Step Precision Manufacturing Process",
    description: "From Gerber design to dispatch, our automated line delivers consistent reliability.",
    items: [
      { step: "01", title: "Online Quote", desc: "Select board specs or upload Gerber files for instant pricing." },
      { step: "02", title: "DFM Review", desc: "Free engineering design rule check before fabrication begins." },
      { step: "03", title: "CAM & Tooling", desc: "High-precision photo tooling, drilling, and laser setup." },
      { step: "04", title: "Fabrication", desc: "Copper plating, etching, solder mask, silkscreen, and surface finish." },
      { step: "05", title: "Quality Control", desc: "100% flying probe testing, AOI inspection, and dimensional checks." },
      { step: "06", title: "Vacuum Packing", desc: "Moisture-barrier ESD packing with desiccant and protective carton." },
      { step: "07", title: "Express Delivery", desc: "Dispatched with real-time tracking via DHL, FedEx, or UPS." },
    ],
  },
  facility: {
    badge: "Smart Cleanroom Facility",
    title: "Automated Cleanroom Manufacturing Plant",
    description: "Step inside our ISO Class 7 bare PCB manufacturing plant — from Laser Direct Imaging and UV microvia drilling to automated ENIG gold plating and 100% netlist e-testing.",
    liveVideo: "Live Video Tour: Bare PCB Fabrication",
    zones: [
      {
        title: "LDI Cleanroom Imaging & Photolithography",
        subtitle: "Laser Direct Imaging • Sub-3mil Traces",
        badge: "ISO Class 7 Cleanroom",
        tagline: "Yellow-lit ISO Class 7 cleanroom equipped with Laser Direct Imaging (LDI) to expose razor-sharp sub-3mil copper traces directly onto bare FR-4 panels without film distortion.",
        specs: [
          { label: "Imaging Res", val: "25 μm (1 mil)" },
          { label: "Min Trace/Space", val: "3/3 mil (0.075mm)" },
          { label: "Optical Align", val: "±15 μm" },
          { label: "Environment", val: "Class 10,000" },
        ],
        highlights: [
          "Laser Direct Imaging eliminating phototool expansion errors",
          "Strict positive-pressure yellow cleanroom with HEPA filtration",
          "Precision inner-layer AOI verification before lamination",
          "Automated dry-film lamination for uniform resist adhesion",
        ],
      },
      {
        title: "High-Speed CNC & UV Laser Drilling",
        subtitle: "250k RPM Spindles • Laser Microvias",
        badge: "Any-Layer HDI",
        tagline: "Air-bearing 250,000 RPM CNC mechanical drills and UV laser ablation machines engineered for clean burr-free hole walls and stacked blind/buried microvias.",
        specs: [
          { label: "Spindle Speed", val: "250,000 RPM" },
          { label: "Min Mech Hole", val: "0.15 mm (6 mil)" },
          { label: "Laser Microvia", val: "0.075 mm (3 mil)" },
          { label: "Aspect Ratio", val: "12:1 Deep-Hole" },
        ],
        highlights: [
          "Dual-spindle CNC drilling with automatic broken-bit detection",
          "UV laser microvia ablation for 1+N+1 and Any-Layer HDI stacks",
          "Controlled-depth routing for rigid-flex and edge cavities",
          "Plasma desmear conditioning for reliable copper adhesion",
        ],
      },
      {
        title: "VCP Copper & ENIG Gold Plating",
        subtitle: "Vertical Continuous Plating • Surface Finish",
        badge: "IPC-4552A ENIG",
        tagline: "Automated Vertical Continuous Plating (VCP) and chemical ENIG immersion lines delivering uniform copper barrels and mirror-flat 24K gold bare-board pads.",
        specs: [
          { label: "Hole Copper", val: "≥ 20–25 μm" },
          { label: "ENIG Gold", val: "2–3 μin Au" },
          { label: "Nickel Barrier", val: "120–200 μin Ni" },
          { label: "Dosing Control", val: "Online Auto-Dose" },
        ],
        highlights: [
          "Uniform pulse plating for filled VIPPO microvia structures",
          "IPC-4552A ENIG immersion gold with zero black-pad defects",
          "Closed-loop chemical monitoring with automated dosing pumps",
          "Compliant RoHS lead-free HASL, OSP, and Immersion Silver lines",
        ],
      },
      {
        title: "100% AOI & Flying Probe E-Test Lab",
        subtitle: "Bare-Board Netlist Test • Polar TDR",
        badge: "Zero-Defect QA",
        tagline: "Every finished bare PCB undergoes 100% CAD netlist electrical continuity testing, high-resolution AOI optical scan, and TDR impedance validation before packing.",
        specs: [
          { label: "Test Coverage", val: "100% Netlist" },
          { label: "Impedance TDR", val: "±5% Polar Si9000" },
          { label: "Isolation Test", val: "100 MΩ @ 250V" },
          { label: "Microsection", val: "1000x Optical" },
        ],
        highlights: [
          "High-speed flying probe 4-wire Kelvin continuity verification",
          "Automated optical inspection checking trace width and mask dams",
          "Polar Si9000 & TDR coupon testing for controlled impedance",
          "Cross-section metallurgical analysis for barrel copper thickness",
        ],
      },
    ],
  },
  inquiryForm: {
    title: "Ready to Start Your PCB or PCBA Build?",
    description: "Upload your Gerber files for instant pricing and free DFM engineering review, or consult with our CAM engineers.",
    nameLabel: "Your Name",
    emailLabel: "Work Email",
    phoneLabel: "Phone Number",
    boardTypeLabel: "PCB Type",
    requirementLabel: "Project Requirement",
    submitBtn: "Send Inquiry & Request DFM Review",
    submitting: "Sending Inquiry...",
  },
  productCategories: {
    eyebrow: "PCB Product Families",
    title: "Core Electronics Manufacturing Catalog",
    description: "Explore our core PCB capabilities, tolerances, and turnkey assembly services.",
    viewGrid: "Card Grid",
    viewMatrix: "Spec Matrix",
    categories: {
      all: "All Products",
      rigid: "Rigid & Multilayer PCB",
      flex: "Flex & Rigid-Flex PCB",
      advanced: "Advanced & RF Substrates",
      pcba: "Turnkey PCBA & Assembly",
    },
    labels: {
      turnaround: "Turnaround",
      specs: "Specifications",
      bestFor: "Best For",
      instantQuote: "Instant Quote",
      viewSpecs: "View Specs",
      matrixHeaderProduct: "Product Family",
      matrixHeaderArch: "Key Architecture",
      matrixHeaderTurn: "Turnaround",
      matrixHeaderApps: "Typical Applications",
      matrixHeaderAction: "Action",
    },
    customTrack: {
      title: "Need a custom stackup or non-standard laminate?",
      description: "Upload your CAD / Gerber archive or speak directly with our senior CAM engineering desk in Fujian.",
      uploadBtn: "Upload Gerber File",
      supportPill: "Live DFM Support",
    },
    items: {
      "rigid-multilayer": {
        title: "Standard & High-TG Rigid PCB",
        subtitle: "High-Density FR-4 Multilayer Fabrication",
        description: "High-precision 1 to 32 layer rigid circuit boards built with Shengyi/KB high-TG170 laminates, controlled differential impedance, and laser microvias.",
        turnaround: "⚡ 24h Quick Turn",
        bestFor: "Industrial controllers, computing gateways, IoT & consumer electronics",
      },
      "hdi-microvia": {
        title: "Any-Layer HDI Microvia PCB",
        subtitle: "Laser-Drilled Via-in-Pad Interconnects",
        description: "Fine-line laser microvias, stacked/staggered via-in-pad (VIPPO), and high-density interconnect routing for ultra-miniaturized electronics.",
        turnaround: "⚡ 4-5 Days Dispatch",
        bestFor: "Smartphones, portable medical monitors, drone avionics, FPGA boards",
      },
      "heavy-copper": {
        title: "Heavy Copper High-Power PCB",
        subtitle: "Thermal Power Dissipation & Busbars",
        description: "High-current circuit boards with up to 6oz (210µm) inner and outer copper weights designed for extreme current loads and rapid thermal transfer.",
        turnaround: "⚡ 3-4 Days Turn",
        bestFor: "EV motor inverters, power supply busbars, solar charge controllers",
      },
      "flexible-fpc": {
        title: "Flexible Polyimide FPC",
        subtitle: "Ultra-Thin Dynamic Bending Circuits",
        description: "Single, double, and multilayer flexible circuits using DuPont Kapton polyimide films with adhesiveless copper foils for repeated flexing.",
        turnaround: "⚡ 3-5 Days Turn",
        bestFor: "Wearables, camera modules, automotive headlights, folding devices",
      },
      "rigid-flex": {
        title: "Rigid-Flex Hybrid Solutions",
        subtitle: "Integrated 3D Interconnect Assemblies",
        description: "Hybrid boards combining rigid FR-4 zones with polyimide dynamic flex layers, eliminating ribbon cables, connectors, and weight.",
        turnaround: "⚡ 5-7 Days Dispatch",
        bestFor: "Aerospace avionics, robotic joints, medical endoscopes, defense tech",
      },
      "rogers-rf": {
        title: "High-Frequency & RF Microwave",
        subtitle: "Low-Loss Rogers / Taconic / Teflon",
        description: "Engineered microwave RF substrates with tightly controlled dielectric constants (Dk 2.2-10.2) and ultra-low loss dissipation factor.",
        turnaround: "⚡ 3-5 Days Turn",
        bestFor: "5G base stations, radar sensors, phased-array antennas, satellite comms",
      },
      "aluminum-mcpcb": {
        title: "Metal Core Aluminum PCB",
        subtitle: "High Thermal Conductivity Substrates",
        description: "Thermally optimized metal-backed circuit boards featuring 1-3 W/m-K dielectric layers for rapid heat extraction away from active components.",
        turnaround: "⚡ 48h Rapid Turn",
        bestFor: "High-power LED luminaires, automotive headlights, power regulators",
      },
      "turnkey-pcba": {
        title: "Turnkey SMT & Box-Build Assembly",
        subtitle: "High-Speed SMT + 100% Genuine BOM Sourcing",
        description: "Complete electronics manufacturing services: 45,000 CPH surface-mount placement down to 0201 passives, BGA X-ray, ICT, and firmware flashing.",
        turnaround: "⚡ 24-48h SMT Turn",
        bestFor: "Complete end-to-end prototypes, pilot production runs, OEM mass builds",
      },
    },
  },
  networkGlobe: {
    badge: "Worldwide Air Express • Direct Connecting Flight Links",
    title: "Global Precision PCB  Supply Chain",
    description: "Direct 3D flight routes connecting our Wuping manufacturing campus to over 60 countries. Seamless DHL, FedEx, and UPS air express networks with real-time tracking.",
    telemetry: {
      coverageLabel: "Coverage",
      coverageValue: "60+",
      coverageSub: "Countries",
      airTransitLabel: "Air Transit",
      airTransitValue: "2-3 D",
      airTransitSub: "DHL/FedEx Air",
      customsLabel: "Customs",
      customsValue: "99.8%",
      customsSub: "Direct Clearance",
    },
    corridorTitle: "Select Flight Corridor",
    corridorSubtitle: "Click any country corridor to focus the 3D globe and inspect lead times:",
    panel: {
      title: "Air Corridor Telemetry",
      originLabel: "Origin Campus",
      originValue: "Yanqian Industrial Hub, Wuping",
      hubLabel: "Flight Hub",
      hubValue: "Xiamen (XMN) & Shenzhen (SZX)",
      carrierLabel: "Carrier Network",
      leadTimeLabel: "Estimated Delivery",
      customsLabel: "Duty & Customs",
      customsValue: "Direct Airport Customs Dispatch",
      calculateBtn: "Calculate Route Shipping",
    },
    carrierTicker: {
      insured: "100% Insured Air Transit",
    },
  },
  testimonialsHub: {
    eyebrow: "Client Reviews",
    title: "Trusted by Global Hardware Teams",
    description: "Verified production feedback and test reports from engineering teams worldwide.",
    kpis: {
      reviewsValue: "4,850+",
      reviewsLabel: "Verified Orders",
      reviewsSub: "Global hardware teams",
      deliveryValue: "99.4%",
      deliveryLabel: "On-Time Delivery",
      deliverySub: "DHL & FedEx Express",
      impedanceValue: "±3%",
      impedanceLabel: "Impedance Tolerance",
      impedanceSub: "TDR tested accuracy",
      turnaroundValue: "2.4h",
      turnaroundLabel: "CAM DFM Review",
      turnaroundSub: "Average engineering reply",
    },
    scrubberTitle: "Client Projects",
    tabs: {
      stackup: "Layer Stackup",
      inspection: "QA Test Report",
      logistics: "Dispatch",
      oscilloscope: "Signal Integrity",
    },
    warranty: {
      badge: "IPC Class 2 & 3 Certified",
      title: "Quality & Workmanship Guarantee",
      description: "Every batch includes free DFM review, 100% flying-probe electrical test, AOI inspection, and our zero-defect remake guarantee.",
      ctaBtn: "Start PCB Quote",
      uploadBtn: "Free DFM Check",
    },
  },
  aboutPage: {
    hero: {
      badge: "FT PCB • National Specialized 'Little Giant' • Direct Factory",
      title: "FT PCB",
      highlight: "Precision Manufacturing",
      description: "Founded in 1997, FT PCB operates a 15,000m² manufacturing campus in the Wuping High-Tech Zone. Backed by Shenzhen University doctoral R&D and 45+ in-house CAM engineers, FT PCB delivers 100,000m²/mo of precision 2L-30L PCBs, automotive IATF 16949 modules, and turnkey SMT assemblies.",
      downloadPdf: "Download Profile PDF (6.9 MB)",
      browseSlides: "Browse 42 Slides",
      requestQuote: "Request Factory Quote",
      camReview: "2-Hour CAM Review",
      rapidBuild: "24H - 48H Rapid Build",
      iatfStandard: "IATF 16949 Certified",
      directFactory: "Direct Source Factory",
    },
    section1: {
      badge: "Section 01 • Executive Monograph & Archive",
      title: "Official FT PCB Profile & 28-Year Chronology",
      description: "Review our complete corporate dossier, 28-year timeline from 1997 to 2026, and all 42 slides of the official company presentation with high-resolution slide inspection.",
      downloadBtn: "Download 42 Slides PDF",
      dossierTitle: "Corporate Due Diligence & Registration Record",
      dossierBadge: "Little Giant Certified",
    },
    section2: {
      badge: "Section 02 • Academic R&D & Executive Board",
      title: "The Engineering Minds Behind FT PCB",
      description: "Founded by Prof. Chen Jingqiu (Doctor of Engineering, Shenzhen University). Explore the FT PCB executive board, 30+ invention patents, and the Shenzhen University Joint Microwave Laboratory.",
      connectBtn: "Connect with CAM Board",
    },
    section3: {
      badge: "Section 03 • Technical Benchmarks & 3D Lab",
      title: "FT PCB Core Advantages & Interactive 3D Inspection",
      description: "Inspect multi-layer solder mask finishes, SMT components, and internal traces in our real-time Three.js WebGL laboratory, then review our head-to-head engineering comparison.",
      dfmBtn: "Request DFM Review",
      tableTitle: "Head-to-Head Technical Benchmark: FT PCB vs. Ordinary PCB Brokers",
      tableBadge: "Audited Standards",
      colParameter: "Engineering Parameter",
      colDirectFactory: "FT PCB (Direct Factory)",
      colBroker: "Standard Broker / Prototype Shop",
    },
    section4: {
      badge: "Section 04 • Turnkey Manufacturing Conveyor",
      title: "FT PCB 7-Stage Precision Manufacturing Pipeline",
      description: "Click through each automated station from Gerber ingestion and laser direct imaging to continuous VCP plating, optical AVI scanning, and 4-wire Kelvin continuity testing.",
      quoteBtn: "Quote Turnkey PCBA",
      surfaceFinishesTitle: "Available PCB Surface Finishes & Thickness Specs",
    },
    section5: {
      badge: "15,000m² Wuping Production Campus",
      title: "FT PCB Virtual Factory Tour & Machinery Park",
      description: "Take a self-guided walkthrough of Building 1, 2, and 3, and inspect our automated VCP plating, high-speed CNC drilling, and Class 10,000 cleanroom equipment with real scanning reticles.",
    },
    section6: {
      badge: "Section 05 • Direct Factory Trust & Warranties",
      title: "Why Hardware Teams Choose FT PCB Directly",
      description: "Eliminate the 15% - 35% middleman broker surcharge. Use our interactive volume calculator to calculate direct factory savings and review our 3 Ironclad Warranties.",
      lockRatesBtn: "Lock In Direct Rates",
      faqTitle: "Frequently Asked Questions from Hardware Engineers",
    },
    section7: {
      badge: "Section 06 • Global Case Studies & Reviews",
      title: "FT PCB Worldwide Engineering Case Studies",
      description: "Inspect actual engineering case studies from Germany (Automotive LED), USA (6 oz Heavy Copper), Japan (Ku-Band PTFE), Sweden (48h Prototypes), and France (Turnkey SMT).",
      startProjectBtn: "Start Your Project",
    },
    cta: {
      badge: "Direct Factory Turnaround • 2-Hour Free DFM Review",
      title: "Ready to Build Your Circuits at Source Factory Rates?",
      description: "Upload your Gerber files or contact our engineering team directly. You will receive an official quotation and detailed CAM DFM analysis within 2 hours.",
      uploadBtn: "Upload Gerber Files Now",
      downloadBtn: "Download Company PDF",
      contactBtn: "Contact CAM Engineers",
    },
  },
};

import {
  localeOverrides,
  localizedNavItems,
  type PartialDictionary,
  type PartialDictionaryObject,
} from "./locales/index";

export type { PartialDictionary, PartialDictionaryObject };
export { localizedNavItems, localeOverrides };

function mergeDictionary<T extends Record<string, unknown>>(base: T, override?: PartialDictionaryObject<T>): T {
  if (!override) {
    return structuredClone(base);
  }

  const output = structuredClone(base) as Record<string, unknown>;

  Object.entries(override).forEach(([key, value]) => {
    if (value === undefined) {
      return;
    }

    const currentValue = output[key];
    const shouldMergeObject =
      value &&
      currentValue &&
      typeof value === "object" &&
      typeof currentValue === "object" &&
      !Array.isArray(value) &&
      !Array.isArray(currentValue);

    output[key] = shouldMergeObject
      ? mergeDictionary(currentValue as Record<string, unknown>, value as PartialDictionaryObject<Record<string, unknown>>)
      : value;
  });

  return output as T;
}

import { getAboutPageLocale } from "./about-translations";

export function getDictionary(locale: Locale): Dictionary {
  let dict: Dictionary;
  if (locale === "en") {
    dict = structuredClone(sourceDictionary);
  } else {
    const override = localeOverrides[locale];
    dict = override
      ? (mergeDictionary(
          sourceDictionary as unknown as Record<string, unknown>,
          override as unknown as PartialDictionaryObject<Record<string, unknown>>
        ) as Dictionary)
      : structuredClone(sourceDictionary);
  }

  const aboutOverride = getAboutPageLocale(locale);
  if (aboutOverride) {
    dict.aboutPage = aboutOverride;
  }

  return dict;
}
