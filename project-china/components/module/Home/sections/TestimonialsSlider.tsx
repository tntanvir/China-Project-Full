"use client";

import React from "react";
import { Star } from "lucide-react";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  type HomepageContentConfig,
  type ReviewThemeKey,
} from "@/lib/homepage-content";

export interface StackupLayer {
  layer: string;
  type: string;
  material: string;
  thickness: string;
  color: string;
}

export interface InspectionData {
  aoi: string;
  etest: string;
  impedance: string;
  warp: string;
  hipot: string;
}

export interface LogisticsData {
  carrier: string;
  dispatchFacility: string;
  packaging: string;
  trackingType: string;
}

export interface HardwareTestimonial {
  id: string;
  channel: string;
  badgeLabel: string;
  theme: ReviewThemeKey;
  name: string;
  initials: string;
  role: string;
  company: string;
  location: string;
  country: string;
  flag: string;
  avatarGradient: string;
  category: "Multilayer & HDI" | "Turnkey SMT & PCBA" | "High-Freq & Rogers" | "Flex & Rigid-Flex";
  rating: number;
  headline: string;
  text: string;
  specs: string[];
  poNumber: string;
  turnaround: string;
  date: string;
  yieldRate: string;
  stackup: StackupLayer[];
  inspection: InspectionData;
  logistics: LogisticsData;
}

const REVIEW_CARD_THEMES: Record<
  ReviewThemeKey,
  { card: string; badge: string }
> = {
  emerald: {
    card: "bg-gradient-to-b from-emerald-100/80 via-emerald-50/35 to-white dark:from-emerald-950/55 dark:via-slate-900/95 dark:to-slate-900",
    badge: "bg-emerald-600 text-white",
  },
  purple: {
    card: "bg-gradient-to-b from-teal-100/75 via-teal-50/35 to-white dark:from-teal-950/50 dark:via-slate-900/95 dark:to-slate-900",
    badge: "bg-teal-600 text-white",
  },
  amber: {
    card: "bg-gradient-to-b from-green-100/80 via-green-50/35 to-white dark:from-green-950/55 dark:via-slate-900/95 dark:to-slate-900",
    badge: "bg-green-600 text-white",
  },
  sky: {
    card: "bg-gradient-to-b from-emerald-100/65 via-teal-50/30 to-white dark:from-emerald-950/45 dark:via-slate-900/95 dark:to-slate-900",
    badge: "bg-emerald-700 text-white",
  },
  rose: {
    card: "bg-gradient-to-b from-lime-100/60 via-emerald-50/30 to-white dark:from-emerald-950/45 dark:via-slate-900/95 dark:to-slate-900",
    badge: "bg-green-700 text-white",
  },
};

const EMPTY_INSPECTION: InspectionData = {
  aoi: "100% Optical AOI Verified",
  etest: "100% Flying Probe Netlist Pass",
  impedance: "Controlled ±5% TDR Verified",
  warp: "< 0.4% (IPC < 0.75%)",
  hipot: "Passed High-Voltage Isolation",
};

const EMPTY_LOGISTICS: LogisticsData = {
  carrier: "DHL / FedEx Express",
  dispatchFacility: "Wuping Smart Cleanroom Plant",
  packaging: "ESD Moisture-Barrier Vacuum Seal",
  trackingType: "Door-to-Door Air Tracking",
};

export const testimonialsData: HardwareTestimonial[] = [
  {
    id: "de-industrial",
    channel: "CH 01",
    badgeLabel: "8L High-TG",
    theme: "purple",
    name: "Dr. Markus Weber",
    initials: "MW",
    role: "Lead Hardware Architect",
    company: "Industrial Control Systems GmbH",
    location: "Munich, Germany",
    country: "Germany",
    flag: "🇩🇪",
    avatarGradient: "from-emerald-600 to-teal-700",
    category: "Multilayer & HDI",
    rating: 5,
    headline: "Flawless 8-Layer Impedance Control",
    text: "FT PCB stabilized our prototype supply chain with exceptional quality and flawless solder mask definition. Their CAM team caught a differential pair clearance issue during the free DFM review, saving us two costly board spins. Microstrip impedance matched our Keysight simulation within ±3%.",
    specs: ["8-Layer High-TG170", "Impedance ±5%", 'ENIG 2u" Gold', "100% Flying Probe"],
    poNumber: "PO-DE-82914",
    turnaround: "48H Express",
    date: "2 weeks ago",
    yieldRate: "100% Pass",
    stackup: [
      { layer: "L1 (Top)", type: "Diff-Pair Signals", material: 'ENIG 2u" Gold / 1oz Cu', thickness: "35µm", color: "bg-amber-400" },
      { layer: "L2 (Inner)", type: "Ground Reference", material: "Solid Copper 1oz", thickness: "35µm", color: "bg-amber-500" },
    ],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "jp-radar-lab",
    channel: "CH 02",
    badgeLabel: "Rogers RF",
    theme: "emerald",
    name: "Kenji Tanaka",
    initials: "KT",
    role: "Senior RF Electronics Designer",
    company: "Telematics & Radar Sensor Lab",
    location: "Nagoya, Japan",
    country: "Japan",
    flag: "🇯🇵",
    avatarGradient: "from-emerald-700 to-green-600",
    category: "High-Freq & Rogers",
    rating: 5,
    headline: "Outstanding 77GHz Hybrid Rogers Stackup",
    text: "Outstanding dielectric tolerance on our 6-layer Rogers RO4350B + FR-4 hybrid bare boards. Microstrip transmission lines showed virtually zero RF insertion loss across our 24GHz and 77GHz test vectors. Factory transparency and engineering precision make them our primary partner.",
    specs: ["Rogers RO4350B + FR4", "Immersion Silver", "Blind/Buried Vias"],
    poNumber: "PO-JP-77312",
    turnaround: "5-Day Run",
    date: "1 month ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "us-iot-robotics",
    channel: "CH 03",
    badgeLabel: "Any-Layer HDI",
    theme: "amber",
    name: "Sarah Jenkins",
    initials: "SJ",
    role: "VP of Hardware Engineering",
    company: "Apex Robotics & Sensor Labs",
    location: "Austin, USA",
    country: "United States",
    flag: "🇺🇸",
    avatarGradient: "from-blue-600 to-emerald-600",
    category: "Multilayer & HDI",
    rating: 5,
    headline: "Ultra-Clean VIPPO Microvia Boards",
    text: "Every bare HDI board arrived neatly vacuum-packed with desiccant and full flying probe pass logs. The copper-filled laser microvias under our 0.4mm BGA fanout were completely planar with zero dimples. First-pass prototype bring-up worked on day one.",
    specs: ["Any-Layer HDI", "VIPPO Filled Vias", "0.4mm BGA Pitch"],
    poNumber: "PO-US-49201",
    turnaround: "4-Day HDI",
    date: "3 weeks ago",
    yieldRate: "99.9% Yield",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "se-medtech",
    channel: "CH 04",
    badgeLabel: "Polyimide Flex",
    theme: "sky",
    name: "Elena Rostova",
    initials: "ER",
    role: "Chief Technology Officer",
    company: "BioSens Medical Wearables",
    location: "Stockholm, Sweden",
    country: "Sweden",
    flag: "🇸🇪",
    avatarGradient: "from-teal-600 to-cyan-700",
    category: "Flex & Rigid-Flex",
    rating: 5,
    headline: "Passed 100K Dynamic Bending Cycles",
    text: "Wearable biomedical monitoring requires zero-defect copper ductility and tight dynamic bend radii. FT PCB's 4-layer polyimide flex circuits passed 100,000 bending cycles in our stress chamber without a single trace fracture. Truly exceptional reliability.",
    specs: ["4-Layer Flex FPC", "RA Copper Foil", "ENIG Finish"],
    poNumber: "PO-SE-30918",
    turnaround: "72H Flex",
    date: "1 month ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "ca-ev-power",
    channel: "CH 05",
    badgeLabel: "Heavy Copper",
    theme: "rose",
    name: "David Tremblay",
    initials: "DT",
    role: "Power Electronics Specialist",
    company: "EV Dynamics Power Corp",
    location: "Montreal, Canada",
    country: "Canada",
    flag: "🇨🇦",
    avatarGradient: "from-green-700 to-emerald-800",
    category: "Multilayer & HDI",
    rating: 5,
    headline: "Heavy Copper 3oz Thermal Performance",
    text: "Thermal dissipation was critical for our 800V SiC inverter gate drivers. Their heavy copper 3oz inner layer etching was razor sharp with clean dielectric isolation. High-voltage hipot testing passed at 3.5kV DC with zero breakdown or corona discharge.",
    specs: ["3oz Heavy Copper", "High-TG180", "3.5kV Hipot"],
    poNumber: "PO-CA-66120",
    turnaround: "4-Day Build",
    date: "2 weeks ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "uk-smart-grid",
    channel: "CH 06",
    badgeLabel: "ENIG 2u\"",
    theme: "purple",
    name: "Oliver Smith",
    initials: "OS",
    role: "Lead Embedded Architect",
    company: "Smart Grid Avionics Ltd",
    location: "Cambridge, UK",
    country: "United Kingdom",
    flag: "🇬🇧",
    avatarGradient: "from-slate-700 to-emerald-700",
    category: "Multilayer & HDI",
    rating: 5,
    headline: "100% First-Pass Yield Across 500 Boards",
    text: "From Gerber upload to instant quotation and CAM feedback, the entire ordering process was remarkably smooth. 500 ENIG 2u\" bare boards delivered to Cambridge with crisp solder mask dams, spotless silkscreen legends, and 100% electrical continuity.",
    specs: ["500 Pcs Batch", "ENIG 2u\" Gold", "100% E-Test"],
    poNumber: "PO-UK-11849",
    turnaround: "Express Batch",
    date: "3 weeks ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "nl-led-systems",
    channel: "CH 07",
    badgeLabel: "Metal Core",
    theme: "sky",
    name: "Bram Van Dijk",
    initials: "BV",
    role: "Thermal Design Engineer",
    company: "LumenPro Optics BV",
    location: "Eindhoven, Netherlands",
    country: "Netherlands",
    flag: "🇳🇱",
    avatarGradient: "from-sky-600 to-indigo-600",
    category: "Multilayer & HDI",
    rating: 5,
    headline: "Zero Delamination on 3 W/m·K Aluminum PCB",
    text: "Our high-output automotive lighting modules demanded high thermal conductivity without hotspot buildup. FT PCB's 3.0 W/m·K aluminum-core bare boards delivered superior flatness, ultra-bright white solder mask reflectivity, and flawless dielectric breakdown strength.",
    specs: ["Aluminum Core", "3.0 W/m·K", "Silk White Mask"],
    poNumber: "PO-NL-50182",
    turnaround: "48H Rapid",
    date: "10 days ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "kr-mobile-hdi",
    channel: "CH 08",
    badgeLabel: "Rigid-Flex 6L",
    theme: "rose",
    name: "Min-Jun Park",
    initials: "MP",
    role: "Principal PCB Layout Engineer",
    company: "K-Sense Robotics Co.",
    location: "Seoul, South Korea",
    country: "South Korea",
    flag: "🇰🇷",
    avatarGradient: "from-rose-600 to-orange-600",
    category: "Flex & Rigid-Flex",
    rating: 5,
    headline: "Seamless Rigid-Flex Transition Zones",
    text: "Eliminating wire harnesses in our compact gimbal controller was only possible with reliable rigid-flex manufacturing. Their seamless transition zones, FR-4 stiffener accuracy, and tight IPC-6013 Class 3 tolerances exceeded our expectations on the very first run.",
    specs: ["6L Rigid-Flex", "IPC-6013 Class 3", "No Connectors"],
    poNumber: "PO-KR-33890",
    turnaround: "6-Day Run",
    date: "2 weeks ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "au-mining-iot",
    channel: "CH 09",
    badgeLabel: "Impedance ±5%",
    theme: "emerald",
    name: "Liam O'Connor",
    initials: "LO",
    role: "Senior Firmware & HW Lead",
    company: "Outback Telemetry Systems",
    location: "Perth, Australia",
    country: "Australia",
    flag: "🇦🇺",
    avatarGradient: "from-emerald-600 to-cyan-700",
    category: "Multilayer & HDI",
    rating: 5,
    headline: "Spot-On TDR Coupon Reports",
    text: "Every single batch included serialized TDR impedance coupons confirming our 90Ω USB and 100Ω Ethernet differential pairs stayed comfortably inside ±5%. Their engineering team responded to our stackup questions in under two hours with real Polar Si9000 calculations.",
    specs: ["Polar Si9000", "90Ω / 100Ω Diff", "TDR Report"],
    poNumber: "PO-AU-91244",
    turnaround: "4-Day Build",
    date: "1 month ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "sg-drone-avionics",
    channel: "CH 10",
    badgeLabel: "24H Quick-Turn",
    theme: "amber",
    name: "Wei-Lin Tan",
    initials: "WT",
    role: "Co-Founder & CTO",
    company: "AeroPulse UAV Systems",
    location: "Singapore",
    country: "Singapore",
    flag: "🇸🇬",
    avatarGradient: "from-amber-600 to-rose-600",
    category: "Multilayer & HDI",
    rating: 5,
    headline: "Saved Our Demo Day Deadline",
    text: "We uploaded our 4-layer matte-black flight controller Gerber archive late Monday afternoon and had freshly tested boards on our bench in Singapore by Thursday morning. Sharp laser-cut edges, flawless castellations, and zero short circuits across all 20 panels.",
    specs: ["4L Matte Black", "Castellated Edges", "24H Turn"],
    poNumber: "PO-SG-21455",
    turnaround: "24H Express",
    date: "5 days ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "fr-medical-rf",
    channel: "CH 11",
    badgeLabel: "IPC Class 3",
    theme: "purple",
    name: "Claire Moreau",
    initials: "CM",
    role: "Quality Assurance Director",
    company: "MedWave Diagnostics SAS",
    location: "Lyon, France",
    country: "France",
    flag: "🇫🇷",
    avatarGradient: "from-purple-600 to-indigo-700",
    category: "High-Freq & Rogers",
    rating: 5,
    headline: "Complete Microsection Traceability",
    text: "For medical diagnostics we need complete lot traceability and metallographic microsection evidence verifying hole-wall copper plating above 25µm. FT PCB's QA lab documentation was thorough, well-organized, and passed our internal ISO audit on the first review.",
    specs: ["IPC Class 3", "25µm Hole Cu", "Microsection PDF"],
    poNumber: "PO-FR-78310",
    turnaround: "5-Day QA Run",
    date: "3 weeks ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
  {
    id: "ch-precision-test",
    channel: "CH 12",
    badgeLabel: "Flying Probe",
    theme: "sky",
    name: "Lukas Meyer",
    initials: "LM",
    role: "Hardware Validation Lead",
    company: "Helvetia Test Instruments AG",
    location: "Zurich, Switzerland",
    country: "Switzerland",
    flag: "🇨🇭",
    avatarGradient: "from-slate-700 to-sky-700",
    category: "Multilayer & HDI",
    rating: 5,
    headline: "Consistency Across Repeated Production Lots",
    text: "We have ordered six consecutive batches of 12-layer backplane bare boards over the past year. Registration accuracy, plated bore tolerances, and surface finish uniformity have been remarkably consistent from lot one to lot six — zero RMA returns to date.",
    specs: ["12-Layer Backplane", "100% Flying Probe", "Zero RMAs"],
    poNumber: "PO-CH-60491",
    turnaround: "Repeat Lot",
    date: "1 week ago",
    yieldRate: "100% Pass",
    stackup: [],
    inspection: EMPTY_INSPECTION,
    logistics: EMPTY_LOGISTICS,
  },
];

function ReviewMarqueeCard({
  item,
  avatarGradient,
}: {
  item: {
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
  };
  avatarGradient: string;
}) {
  const palette = REVIEW_CARD_THEMES[item.theme] || REVIEW_CARD_THEMES.emerald;
  const safeRating = Math.max(1, Math.min(5, Math.round(item.rating || 5)));

  return (
    <article
      className={`flex h-full min-h-[240px] w-[320px] sm:w-[376px] shrink-0 flex-col justify-between rounded-2xl border border-gray-200/70 dark:border-slate-800/80 ${palette.card} p-6 transition-shadow duration-200 hover:shadow-md dark:hover:shadow-none`}
    >
      <div>
        {/* Top Row: Colored Pill Badge + 5 Warm Orange Stars */}
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold tracking-tight ${palette.badge}`}
          >
            {item.badgeLabel}
          </span>

          <div className="flex items-center gap-0.5" aria-label={`${safeRating} out of 5 stars`}>
            {[...Array(safeRating)].map((_, idx) => (
              <Star
                key={idx}
                className="size-4 fill-amber-400 text-amber-400"
              />
            ))}
          </div>
        </div>

        {/* Review Quote Body */}
        <p className="mt-4 text-[13.5px] leading-[1.65] text-gray-700 dark:text-slate-300 line-clamp-5">
          {item.text}
        </p>
      </div>

      {/* Bottom Author Row */}
      <div className="mt-6 flex items-center gap-3">
        <div
          className={`relative flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient} text-xs font-bold text-white`}
        >
          {item.initials}
          {item.flag && (
            <span
              className="absolute -bottom-0.5 -right-0.5 text-[11px] leading-none"
              title={item.country}
            >
              {item.flag}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-gray-900 dark:text-white leading-tight">
            {item.name}
          </div>
          <div className="mt-0.5 truncate text-xs text-gray-500 dark:text-slate-400">
            {item.role}, {item.company}
          </div>
        </div>
      </div>
    </article>
  );
}

const AVATAR_GRADIENTS = [
  "from-emerald-600 to-teal-700",
  "from-green-600 to-emerald-700",
  "from-teal-600 to-emerald-700",
  "from-emerald-700 to-green-800",
  "from-emerald-500 to-teal-600",
  "from-green-700 to-teal-800",
];

export default function TestimonialsSlider({
  reviewsConfig,
}: {
  reviewsConfig?: HomepageContentConfig["reviews"];
}) {
  const cfg = reviewsConfig || DEFAULT_HOMEPAGE_CONTENT.reviews;
  const items = cfg.items.length > 0 ? cfg.items : DEFAULT_HOMEPAGE_CONTENT.reviews.items;
  const kpis = cfg.kpis.length > 0 ? cfg.kpis : DEFAULT_HOMEPAGE_CONTENT.reviews.kpis;

  const mid = Math.ceil(items.length / 2);
  const rowOne = items.slice(0, mid);
  const rowTwo = items.slice(mid).length > 0 ? items.slice(mid) : rowOne;

  return (
    <section className="overflow-hidden border-t border-gray-100 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-16 sm:py-20 transition-colors duration-300">
      {/* Clean Minimal Header + Borderless KPI Strip */}
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
            {cfg.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
            {cfg.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
            {cfg.description}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-gray-100 dark:divide-slate-800/80 border-y border-gray-100 dark:border-slate-800/80">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="py-5 px-4 text-center">
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                {kpi.value}
              </div>
              <div className="mt-1 text-xs font-semibold text-gray-700 dark:text-slate-200">
                {kpi.label}
              </div>
              <p className="mt-0.5 text-[11px] text-gray-400 dark:text-slate-500">
                {kpi.sub}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Width Dual-Row Opposite-Direction Marquee */}
      <div className="relative mt-10 w-full space-y-4 overflow-hidden py-1">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-28 bg-gradient-to-r from-white dark:from-slate-950 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-28 bg-gradient-to-l from-white dark:from-slate-950 to-transparent" />

        {/* Row 1: Right -> Left */}
        <div className="marquee-row overflow-hidden">
          <div className="flex w-max animate-marquee-rtl">
            {[...rowOne, ...rowOne].map((item, idx) => (
              <div key={`r1-${item.id}-${idx}`} className="pr-4 flex">
                <ReviewMarqueeCard
                  item={item}
                  avatarGradient={AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Left -> Right */}
        <div className="marquee-row overflow-hidden">
          <div className="flex w-max animate-marquee-ltr">
            {[...rowTwo, ...rowTwo].map((item, idx) => (
              <div key={`r2-${item.id}-${idx}`} className="pr-4 flex">
                <ReviewMarqueeCard
                  item={item}
                  avatarGradient={AVATAR_GRADIENTS[(idx + 2) % AVATAR_GRADIENTS.length]}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
