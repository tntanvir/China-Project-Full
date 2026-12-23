import { getBackendOrigin } from "@/lib/api-config";

export type ReviewThemeKey = "purple" | "emerald" | "amber" | "sky" | "rose";

export interface HomepageStatItem {
  value: string;
  label: string;
  desc: string;
}

export interface HomepageCleanroomZone {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  tagline: string;
  image: string;
  specs: Array<{ label: string; val: string }>;
  highlights: string[];
}

export interface HomepageCleanroomConfig {
  badge: string;
  title: string;
  description: string;
  metrics: Array<{ val: string; label: string }>;
  zones: HomepageCleanroomZone[];
}

export interface HomepageAdvantagesConfig {
  eyebrow: string;
  title: string;
  description: string;
  items: Array<{ title: string; desc: string }>;
  certifications: string[];
}

export interface HomepageProcessConfig {
  eyebrow: string;
  title: string;
  description: string;
  steps: Array<{ step: string; title: string; desc: string }>;
}

export interface HomepageReviewItem {
  id: string;
  badgeLabel: string;
  theme: ReviewThemeKey;
  name: string;
  initials: string;
  role: string;
  company: string;
  country: string;
  flag: string;
  rating: number;
  text: string;
}

export interface HomepageReviewsConfig {
  eyebrow: string;
  title: string;
  description: string;
  kpis: Array<{ value: string; label: string; sub: string }>;
  items: HomepageReviewItem[];
}

export interface HomepageContactConfig {
  badge: string;
  title: string;
  description: string;
  email: string;
  phone: string;
  whatsapp: string;
  whatsappUrl: string;
  address: string;
}

export interface HomepageVisibilityConfig {
  show3DViewer: boolean;
  showFeaturedProducts: boolean;
  showCleanroom: boolean;
  showAdvantages: boolean;
  showProcess: boolean;
  showReviews: boolean;
  showGuides: boolean;
  showContact: boolean;
}

export interface SiteImagesConfig {
  productsHeroPrimary: string;
  productsHeroSecondary: string;
  productsRigid: string;
  productsFlex: string;
  productsRigidFlex: string;
  productsAluminum: string;
  productsRogers: string;
  productsHdi: string;
  productsCapabilities: {
    smt: string;
    tht: string;
    boxBuild: string;
    sourcing: string;
    aoiXray: string;
    quickTurn: string;
  };
  guidePcbBanner: string;
  guideSecondaryBanner: string;
  aboutScopeDesign: string;
  aboutScopeTesting: string;
  aboutScopeMaterials: string;
  aboutScopeHdi: string;
  aiManufacturingBanner: string;
}

export interface HomepageContentConfig {
  stats: HomepageStatItem[];
  cleanroom: HomepageCleanroomConfig;
  advantages: HomepageAdvantagesConfig;
  process: HomepageProcessConfig;
  reviews: HomepageReviewsConfig;
  contact: HomepageContactConfig;
  visibility: HomepageVisibilityConfig;
  siteImages: SiteImagesConfig;
}

export const BARE_PCB_IMAGE_PRESETS = [
  { label: "Rigid Bare PCB (Green)", url: "/images/generated/bare_rigid_pcb.png" },
  { label: "Blue ENIG Bare PCB", url: "/images/generated/bare_blue_enig_pcb.jpg" },
  { label: "Black Gold Fingers Bare PCB", url: "/images/generated/bare_black_gold_fingers.jpg" },
  { label: "Red Impedance Bare PCB", url: "/images/generated/bare_red_impedance_pcb.jpg" },
  { label: "Bare PCB Panel Array (2×3)", url: "/images/generated/bare_pcb_panel_array.jpg" },
  { label: "HDI Microvia Bare PCB", url: "/images/generated/bare_hdi_pcb.png" },
  { label: "Heavy Copper Bare PCB", url: "/images/generated/bare_heavy_copper.png" },
  { label: "Flexible Polyimide FPC", url: "/images/generated/bare_flex_fpc.png" },
  { label: "Rigid-Flex Bare PCB", url: "/images/generated/bare_rigid_flex.png" },
  { label: "Aluminum Metal Core PCB", url: "/images/generated/bare_aluminum_mcpcb.png" },
  { label: "Rogers RF Bare PCB", url: "/images/generated/bare_rogers_rf.png" },
  { label: "Cleanroom: LDI Imaging", url: "/images/cleanroom/ldi-cleanroom.jpg" },
  { label: "Cleanroom: CNC Laser Drill", url: "/images/cleanroom/cnc-laser-drilling.jpg" },
  { label: "Cleanroom: VCP & ENIG Line", url: "/images/cleanroom/vcp-enig-plating.jpg" },
  { label: "Cleanroom: AOI Flying Probe", url: "/images/cleanroom/aoi-flying-probe.jpg" },
] as const;

export const DEFAULT_SITE_IMAGES: SiteImagesConfig = {
  productsHeroPrimary: "/images/generated/bare_rigid_pcb.png",
  productsHeroSecondary: "/images/generated/bare_blue_enig_pcb.jpg",
  productsRigid: "/images/generated/bare_rigid_pcb.png",
  productsFlex: "/images/generated/bare_flex_fpc.png",
  productsRigidFlex: "/images/generated/bare_rigid_flex.png",
  productsAluminum: "/images/generated/bare_aluminum_mcpcb.png",
  productsRogers: "/images/generated/bare_rogers_rf.png",
  productsHdi: "/images/generated/bare_hdi_pcb.png",
  productsCapabilities: {
    smt: "/images/generated/bare_blue_enig_pcb.jpg",
    tht: "/images/generated/bare_heavy_copper.png",
    boxBuild: "/images/generated/bare_black_gold_fingers.jpg",
    sourcing: "/images/generated/bare_pcb_panel_array.jpg",
    aoiXray: "/images/cleanroom/aoi-flying-probe.jpg",
    quickTurn: "/images/generated/bare_red_impedance_pcb.jpg",
  },
  guidePcbBanner: "/images/generated/bare_hdi_pcb.png",
  guideSecondaryBanner: "/images/generated/bare_blue_enig_pcb.jpg",
  aboutScopeDesign: "/images/generated/bare_rigid_pcb.png",
  aboutScopeTesting: "/images/cleanroom/aoi-flying-probe.jpg",
  aboutScopeMaterials: "/images/generated/bare_rogers_rf.png",
  aboutScopeHdi: "/images/generated/bare_hdi_pcb.png",
  aiManufacturingBanner: "/images/cleanroom/ldi-cleanroom.jpg",
};

const LEGACY_PCBA_IMAGE_PATTERN =
  /smt_assembly|tht_assembly|\/images\/pcba\/|\/categories\/pcb-assembly\/|\/categories\/capability\/(smt|testing)|\/categories\/pcb-manufacture\/testing|\/generated\/pcb[12]\.png|\/pcbimage\/|\/image\/pcb|images\.unsplash\.com/i;

export function sanitizeBarePcbImageUrl(
  url: string | undefined,
  fallback = "/images/generated/bare_rigid_pcb.png"
): string {
  const trimmed = typeof url === "string" ? url.trim() : "";
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith("/uploads/") ||
    (/^https?:\/\//i.test(trimmed) && !/images\.unsplash\.com/i.test(trimmed))
  ) {
    return trimmed;
  }
  if (LEGACY_PCBA_IMAGE_PATTERN.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

export function resolveSiteImageUrl(
  url: string | undefined,
  fallback = "/images/generated/bare_rigid_pcb.png"
): string {
  const safe = sanitizeBarePcbImageUrl(url, fallback);
  if (safe.startsWith("/uploads/")) {
    return `${getBackendOrigin()}${safe}`;
  }
  return safe;
}

export function getProductBarePcbFallback(category?: string, name?: string): string {
  const text = `${category || ""} ${name || ""}`.toLowerCase();
  if (text.includes("rigid-flex")) return "/images/generated/bare_rigid_flex.png";
  if (text.includes("flex") || text.includes("fpc")) return "/images/generated/bare_flex_fpc.png";
  if (text.includes("aluminum") || text.includes("metal")) {
    return "/images/generated/bare_aluminum_mcpcb.png";
  }
  if (text.includes("rogers") || text.includes("rf") || text.includes("high frequency")) {
    return "/images/generated/bare_rogers_rf.png";
  }
  if (text.includes("hdi") || text.includes("microvia")) return "/images/generated/bare_hdi_pcb.png";
  if (
    text.includes("heavy copper") ||
    text.includes("sac305") ||
    text.includes("solder paste") ||
    text.includes("consumable")
  ) {
    return "/images/generated/bare_heavy_copper.png";
  }
  if (text.includes("stencil")) return "/images/generated/bare_pcb_panel_array.jpg";
  if (text.includes("laminate") || text.includes("substrate") || text.includes("shengyi")) {
    return "/images/generated/bare_black_gold_fingers.jpg";
  }
  if (text.includes("pcba") || text.includes("smt") || text.includes("assembly")) {
    return "/images/generated/bare_blue_enig_pcb.jpg";
  }
  return "/images/generated/bare_rigid_pcb.png";
}

export function resolveProductImageUrl(
  url?: string,
  category?: string,
  name?: string
): string {
  return resolveSiteImageUrl(url, getProductBarePcbFallback(category, name));
}

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContentConfig = {
  stats: [
    { value: "15+", label: "Years Manufacturing", desc: "Trusted by 10,000+ engineers" },
    { value: "18,000 m²", label: "Smart Cleanroom Plant", desc: "Wuping & Shenzhen facilities" },
    { value: "50,000 m²", label: "Monthly Bare PCB Output", desc: "Prototype to mass production" },
    { value: "60+", label: "Countries Shipped", desc: "DHL, FedEx & UPS Express" },
  ],
  cleanroom: {
    badge: "Smart Cleanroom Facility",
    title: "Automated Cleanroom Manufacturing Plant",
    description:
      "Step inside our ISO Class 7 bare PCB manufacturing plant — from Laser Direct Imaging and UV microvia drilling to automated ENIG gold plating and 100% netlist e-testing.",
    metrics: [
      { val: "18,000 m²", label: "Cleanroom Campus" },
      { val: "50,000 m²", label: "Monthly Bare PCB" },
      { val: "ISO Class 7", label: "22±2°C • 55% RH" },
      { val: "100%", label: "Flying Probe E-Test" },
    ],
    zones: [
      {
        id: "ldi",
        title: "LDI Cleanroom Imaging & Photolithography",
        subtitle: "Laser Direct Imaging • Sub-3mil Traces",
        badge: "ISO Class 7 Cleanroom",
        tagline:
          "Yellow-lit ISO Class 7 cleanroom equipped with Laser Direct Imaging (LDI) to expose razor-sharp sub-3mil copper traces directly onto bare FR-4 panels without film distortion.",
        image: "/images/cleanroom/ldi-cleanroom.jpg",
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
        ],
      },
      {
        id: "drilling",
        title: "High-Speed CNC & UV Laser Drilling",
        subtitle: "250k RPM Spindles • Laser Microvias",
        badge: "Any-Layer HDI",
        tagline:
          "Air-bearing 250,000 RPM CNC mechanical drills and UV laser ablation machines engineered for clean burr-free hole walls and stacked blind/buried microvias.",
        image: "/images/cleanroom/cnc-laser-drilling.jpg",
        specs: [
          { label: "Spindle Speed", val: "250,000 RPM" },
          { label: "Min Mech Hole", val: "0.15 mm (6 mil)" },
          { label: "Laser Microvia", val: "0.075 mm (3 mil)" },
          { label: "Aspect Ratio", val: "12:1 Deep-Hole" },
        ],
        highlights: [
          "Dual-spindle CNC drilling with automatic broken-bit detection",
          "UV laser microvia ablation for 1+N+1 and Any-Layer HDI stacks",
          "Plasma desmear conditioning for reliable copper adhesion",
        ],
      },
      {
        id: "plating",
        title: "VCP Copper & ENIG Gold Plating",
        subtitle: "Vertical Continuous Plating • Surface Finish",
        badge: "IPC-4552A ENIG",
        tagline:
          "Automated Vertical Continuous Plating (VCP) and chemical ENIG immersion lines delivering uniform copper barrels and mirror-flat 24K gold bare-board pads.",
        image: "/images/cleanroom/vcp-enig-plating.jpg",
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
        ],
      },
      {
        id: "testing",
        title: "100% AOI & Flying Probe E-Test Lab",
        subtitle: "Bare-Board Netlist Test • Polar TDR",
        badge: "Zero-Defect QA",
        tagline:
          "Every finished bare PCB undergoes 100% CAD netlist electrical continuity testing, high-resolution AOI optical scan, and TDR impedance validation before packing.",
        image: "/images/cleanroom/aoi-flying-probe.jpg",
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
        ],
      },
    ],
  },
  advantages: {
    eyebrow: "Factory Advantages",
    title: "Why Hardware Teams Choose FT PCB",
    description: "Direct-factory bare PCB precision with transparent pricing and rapid global fulfillment.",
    items: [
      { title: "Guaranteed Quality", desc: "100% E-test, flying probe, and AOI inspection on every batch." },
      { title: "24h Quick-Turn", desc: "Rapid prototyping built for urgent engineering deadlines." },
      { title: "Factory Direct", desc: "Wholesale pricing straight from our own manufacturing plant." },
      { title: "Advanced Tech", desc: "Any-layer HDI, blind/buried vias, up to 6oz heavy copper." },
      { title: "Global Express", desc: "Insured door-to-door delivery via DHL, FedEx & UPS." },
    ],
    certifications: ["ISO 9001:2015", "IATF 16949", "RoHS", "UL 94V-0", "IPC Class 2/3", "REACH"],
  },
  process: {
    eyebrow: "Manufacturing Workflow",
    title: "7-Step Precision Production Process",
    description: "From Gerber upload to automated fabrication and vacuum-sealed express dispatch.",
    steps: [
      { step: "01", title: "Online Quote", desc: "Upload Gerber ZIP for instant transparent pricing." },
      { step: "02", title: "DFM Review", desc: "Free CAM engineering check before production." },
      { step: "03", title: "CAM & Tooling", desc: "Precision imaging, CNC drilling & laser setup." },
      { step: "04", title: "Fabrication", desc: "Copper plating, etching, mask & gold finish." },
      { step: "05", title: "Quality Test", desc: "100% flying probe E-test & optical AOI scan." },
      { step: "06", title: "ESD Packing", desc: "Vacuum moisture-barrier sealing with desiccant." },
      { step: "07", title: "Global Ship", desc: "Express tracked delivery via DHL, FedEx & UPS." },
    ],
  },
  reviews: {
    eyebrow: "Client Reviews",
    title: "Trusted by Global Hardware Teams",
    description: "Verified bare-PCB production feedback from engineers across 60+ countries.",
    kpis: [
      { value: "4,850+", label: "Verified Orders", sub: "Global hardware teams" },
      { value: "99.4%", label: "On-Time Delivery", sub: "DHL & FedEx Express" },
      { value: "±3%", label: "Impedance Accuracy", sub: "TDR verified coupons" },
      { value: "2.4h", label: "CAM DFM Review", sub: "Avg. engineering reply" },
    ],
    items: [
      {
        id: "de-industrial",
        badgeLabel: "8L High-TG",
        theme: "purple",
        name: "Dr. Markus Weber",
        initials: "MW",
        role: "Lead Hardware Architect",
        company: "Industrial Control Systems GmbH",
        country: "Germany",
        flag: "🇩🇪",
        rating: 5,
        text: "FT PCB stabilized our prototype supply chain with exceptional quality and flawless solder mask definition. Their CAM team caught a differential pair clearance issue during the free DFM review, saving us two costly board spins. Microstrip impedance matched our simulation within ±3%.",
      },
      {
        id: "jp-radar-lab",
        badgeLabel: "Rogers RF",
        theme: "emerald",
        name: "Kenji Tanaka",
        initials: "KT",
        role: "Senior RF Electronics Designer",
        company: "Telematics & Radar Sensor Lab",
        country: "Japan",
        flag: "🇯🇵",
        rating: 5,
        text: "Outstanding dielectric tolerance on our 6-layer Rogers RO4350B + FR-4 hybrid bare boards. Microstrip transmission lines showed virtually zero RF insertion loss across our 24GHz and 77GHz test vectors. Factory transparency makes them our primary partner.",
      },
      {
        id: "us-iot-robotics",
        badgeLabel: "Any-Layer HDI",
        theme: "amber",
        name: "Sarah Jenkins",
        initials: "SJ",
        role: "VP of Hardware Engineering",
        company: "Apex Robotics & Sensor Labs",
        country: "United States",
        flag: "🇺🇸",
        rating: 5,
        text: "Every bare HDI board arrived neatly vacuum-packed with desiccant and full flying probe pass logs. The copper-filled laser microvias under our 0.4mm BGA fanout were completely planar with zero dimples. First-pass prototype bring-up worked on day one.",
      },
      {
        id: "se-medtech",
        badgeLabel: "Polyimide Flex",
        theme: "sky",
        name: "Elena Rostova",
        initials: "ER",
        role: "Chief Technology Officer",
        company: "BioSens Medical Wearables",
        country: "Sweden",
        flag: "🇸🇪",
        rating: 5,
        text: "Wearable biomedical monitoring requires zero-defect copper ductility and tight dynamic bend radii. FT PCB's 4-layer polyimide flex circuits passed 100,000 bending cycles in our stress chamber without a single trace fracture. Truly exceptional reliability.",
      },
      {
        id: "ca-ev-power",
        badgeLabel: "Heavy Copper",
        theme: "rose",
        name: "David Tremblay",
        initials: "DT",
        role: "Power Electronics Specialist",
        company: "EV Dynamics Power Corp",
        country: "Canada",
        flag: "🇨🇦",
        rating: 5,
        text: "Thermal dissipation was critical for our 800V SiC inverter gate drivers. Their heavy copper 3oz inner layer etching was razor sharp with clean dielectric isolation. High-voltage hipot testing passed at 3.5kV DC with zero breakdown or corona discharge.",
      },
      {
        id: "uk-smart-grid",
        badgeLabel: 'ENIG 2u"',
        theme: "purple",
        name: "Oliver Smith",
        initials: "OS",
        role: "Lead Embedded Architect",
        company: "Smart Grid Avionics Ltd",
        country: "United Kingdom",
        flag: "🇬🇧",
        rating: 5,
        text: 'From Gerber upload to instant quotation and CAM feedback, the entire ordering process was remarkably smooth. 500 ENIG 2u" bare boards delivered to Cambridge with crisp solder mask dams, spotless silkscreen legends, and 100% electrical continuity.',
      },
      {
        id: "nl-led-systems",
        badgeLabel: "Metal Core",
        theme: "sky",
        name: "Bram Van Dijk",
        initials: "BV",
        role: "Thermal Design Engineer",
        company: "LumenPro Optics BV",
        country: "Netherlands",
        flag: "🇳🇱",
        rating: 5,
        text: "Our high-output automotive lighting modules demanded high thermal conductivity without hotspot buildup. FT PCB's 3.0 W/m·K aluminum-core bare boards delivered superior flatness, bright white solder mask reflectivity, and strong dielectric breakdown.",
      },
      {
        id: "kr-mobile-hdi",
        badgeLabel: "Rigid-Flex 6L",
        theme: "rose",
        name: "Min-Jun Park",
        initials: "MP",
        role: "Principal PCB Layout Engineer",
        company: "K-Sense Robotics Co.",
        country: "South Korea",
        flag: "🇰🇷",
        rating: 5,
        text: "Eliminating wire harnesses in our compact gimbal controller was only possible with reliable rigid-flex manufacturing. Their seamless transition zones, FR-4 stiffener accuracy, and tight IPC-6013 Class 3 tolerances exceeded our expectations on run one.",
      },
      {
        id: "au-mining-iot",
        badgeLabel: "Impedance ±5%",
        theme: "emerald",
        name: "Liam O'Connor",
        initials: "LO",
        role: "Senior Firmware & HW Lead",
        company: "Outback Telemetry Systems",
        country: "Australia",
        flag: "🇦🇺",
        rating: 5,
        text: "Every single batch included serialized TDR impedance coupons confirming our 90Ω USB and 100Ω Ethernet differential pairs stayed comfortably inside ±5%. Their engineering team answered stackup questions in under two hours with real calculations.",
      },
      {
        id: "sg-drone-avionics",
        badgeLabel: "24H Quick-Turn",
        theme: "amber",
        name: "Wei-Lin Tan",
        initials: "WT",
        role: "Co-Founder & CTO",
        company: "AeroPulse UAV Systems",
        country: "Singapore",
        flag: "🇸🇬",
        rating: 5,
        text: "We uploaded our 4-layer matte-black flight controller Gerber archive late Monday afternoon and had freshly tested boards on our bench in Singapore by Thursday morning. Sharp laser-cut edges, flawless castellations, and zero shorts across 20 panels.",
      },
      {
        id: "fr-medical-rf",
        badgeLabel: "IPC Class 3",
        theme: "purple",
        name: "Claire Moreau",
        initials: "CM",
        role: "Quality Assurance Director",
        company: "MedWave Diagnostics SAS",
        country: "France",
        flag: "🇫🇷",
        rating: 5,
        text: "For medical diagnostics we need complete lot traceability and metallographic microsection evidence verifying hole-wall copper plating above 25µm. FT PCB's QA lab documentation was thorough, well-organized, and passed our internal ISO audit immediately.",
      },
      {
        id: "ch-precision-test",
        badgeLabel: "Flying Probe",
        theme: "sky",
        name: "Lukas Meyer",
        initials: "LM",
        role: "Hardware Validation Lead",
        company: "Helvetia Test Instruments AG",
        country: "Switzerland",
        flag: "🇨🇭",
        rating: 5,
        text: "We have ordered six consecutive batches of 12-layer backplane bare boards over the past year. Registration accuracy, plated bore tolerances, and surface finish uniformity have been remarkably consistent from lot one to lot six — zero RMA returns.",
      },
    ],
  },
  contact: {
    badge: "Direct Factory Contact",
    title: "Ready to Build Your Circuit Board?",
    description:
      "Send your Gerber files, stackup requirements, or volume inquiry directly to our CAM engineering team for a fast quote.",
    email: "ft-osr@feitianpcb.com",
    phone: "+86 189 2742 6587",
    whatsapp: "+86 189 2742 6587",
    whatsappUrl: "https://wa.me/message/KOW2GMXJ7DKHG1",
    address: "Yanqian Industrial Cluster, Wuping, Fujian | Shenzhen Office: Fenghuang Zhi Gu, Baoan",
  },
  visibility: {
    show3DViewer: true,
    showFeaturedProducts: true,
    showCleanroom: true,
    showAdvantages: true,
    showProcess: true,
    showReviews: true,
    showGuides: true,
    showContact: true,
  },
  siteImages: DEFAULT_SITE_IMAGES,
};

export function mergeHomepageContent(raw: unknown): HomepageContentConfig {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_HOMEPAGE_CONTENT;
  }
  const r = raw as Partial<HomepageContentConfig>;
  const rawImages = (r.siteImages || {}) as Partial<SiteImagesConfig>;
  const rawCaps = (rawImages.productsCapabilities || {}) as Partial<
    SiteImagesConfig["productsCapabilities"]
  >;
  const dImg = DEFAULT_SITE_IMAGES;
  const rawZones =
    Array.isArray(r.cleanroom?.zones) && r.cleanroom.zones.length > 0
      ? r.cleanroom.zones
      : DEFAULT_HOMEPAGE_CONTENT.cleanroom.zones;

  return {
    stats: Array.isArray(r.stats) && r.stats.length > 0 ? r.stats : DEFAULT_HOMEPAGE_CONTENT.stats,
    cleanroom: {
      ...DEFAULT_HOMEPAGE_CONTENT.cleanroom,
      ...(r.cleanroom || {}),
      metrics:
        Array.isArray(r.cleanroom?.metrics) && r.cleanroom.metrics.length > 0
          ? r.cleanroom.metrics
          : DEFAULT_HOMEPAGE_CONTENT.cleanroom.metrics,
      zones: rawZones.map((zone, idx) => {
        const fb =
          DEFAULT_HOMEPAGE_CONTENT.cleanroom.zones[
            idx % DEFAULT_HOMEPAGE_CONTENT.cleanroom.zones.length
          ];
        return {
          ...zone,
          image: sanitizeBarePcbImageUrl(zone?.image, fb.image),
        };
      }),
    },
    advantages: {
      ...DEFAULT_HOMEPAGE_CONTENT.advantages,
      ...(r.advantages || {}),
      items:
        Array.isArray(r.advantages?.items) && r.advantages.items.length > 0
          ? r.advantages.items
          : DEFAULT_HOMEPAGE_CONTENT.advantages.items,
      certifications:
        Array.isArray(r.advantages?.certifications) && r.advantages.certifications.length > 0
          ? r.advantages.certifications
          : DEFAULT_HOMEPAGE_CONTENT.advantages.certifications,
    },
    process: {
      ...DEFAULT_HOMEPAGE_CONTENT.process,
      ...(r.process || {}),
      steps:
        Array.isArray(r.process?.steps) && r.process.steps.length > 0
          ? r.process.steps
          : DEFAULT_HOMEPAGE_CONTENT.process.steps,
    },
    reviews: {
      ...DEFAULT_HOMEPAGE_CONTENT.reviews,
      ...(r.reviews || {}),
      kpis:
        Array.isArray(r.reviews?.kpis) && r.reviews.kpis.length > 0
          ? r.reviews.kpis
          : DEFAULT_HOMEPAGE_CONTENT.reviews.kpis,
      items:
        Array.isArray(r.reviews?.items) && r.reviews.items.length > 0
          ? r.reviews.items
          : DEFAULT_HOMEPAGE_CONTENT.reviews.items,
    },
    contact: {
      ...DEFAULT_HOMEPAGE_CONTENT.contact,
      ...(r.contact || {}),
    },
    visibility: {
      ...DEFAULT_HOMEPAGE_CONTENT.visibility,
      ...(r.visibility || {}),
    },
    siteImages: {
      productsHeroPrimary: sanitizeBarePcbImageUrl(
        rawImages.productsHeroPrimary,
        dImg.productsHeroPrimary
      ),
      productsHeroSecondary: sanitizeBarePcbImageUrl(
        rawImages.productsHeroSecondary,
        dImg.productsHeroSecondary
      ),
      productsRigid: sanitizeBarePcbImageUrl(rawImages.productsRigid, dImg.productsRigid),
      productsFlex: sanitizeBarePcbImageUrl(rawImages.productsFlex, dImg.productsFlex),
      productsRigidFlex: sanitizeBarePcbImageUrl(
        rawImages.productsRigidFlex,
        dImg.productsRigidFlex
      ),
      productsAluminum: sanitizeBarePcbImageUrl(
        rawImages.productsAluminum,
        dImg.productsAluminum
      ),
      productsRogers: sanitizeBarePcbImageUrl(rawImages.productsRogers, dImg.productsRogers),
      productsHdi: sanitizeBarePcbImageUrl(rawImages.productsHdi, dImg.productsHdi),
      productsCapabilities: {
        smt: sanitizeBarePcbImageUrl(rawCaps.smt, dImg.productsCapabilities.smt),
        tht: sanitizeBarePcbImageUrl(rawCaps.tht, dImg.productsCapabilities.tht),
        boxBuild: sanitizeBarePcbImageUrl(rawCaps.boxBuild, dImg.productsCapabilities.boxBuild),
        sourcing: sanitizeBarePcbImageUrl(rawCaps.sourcing, dImg.productsCapabilities.sourcing),
        aoiXray: sanitizeBarePcbImageUrl(rawCaps.aoiXray, dImg.productsCapabilities.aoiXray),
        quickTurn: sanitizeBarePcbImageUrl(
          rawCaps.quickTurn,
          dImg.productsCapabilities.quickTurn
        ),
      },
      guidePcbBanner: sanitizeBarePcbImageUrl(rawImages.guidePcbBanner, dImg.guidePcbBanner),
      guideSecondaryBanner: sanitizeBarePcbImageUrl(
        rawImages.guideSecondaryBanner,
        dImg.guideSecondaryBanner
      ),
      aboutScopeDesign: sanitizeBarePcbImageUrl(
        rawImages.aboutScopeDesign,
        dImg.aboutScopeDesign
      ),
      aboutScopeTesting: sanitizeBarePcbImageUrl(
        rawImages.aboutScopeTesting,
        dImg.aboutScopeTesting
      ),
      aboutScopeMaterials: sanitizeBarePcbImageUrl(
        rawImages.aboutScopeMaterials,
        dImg.aboutScopeMaterials
      ),
      aboutScopeHdi: sanitizeBarePcbImageUrl(rawImages.aboutScopeHdi, dImg.aboutScopeHdi),
      aiManufacturingBanner: sanitizeBarePcbImageUrl(
        rawImages.aiManufacturingBanner,
        dImg.aiManufacturingBanner
      ),
    },
  };
}
