"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Cpu,
  FileSearch,
  Layers3,
  Package,
  RotateCcw,
  Search,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  resolveCatalogImageUrl,
  type ProductFamilyItem,
} from "@/lib/catalog-families";
import {
  DEFAULT_SITE_IMAGES,
  resolveSiteImageUrl,
  type SiteImagesConfig,
} from "@/lib/homepage-content";
import type { IProduct } from "@/services/product.service";
import { ProductCard } from "./ProductCard";

type SortOption = "newest" | "popular" | "price-low" | "price-high";

interface PcbaCapabilityItem {
  id: string;
  subKey: string;
  title: string;
  subtitle: string;
  badge: string;
  imageUrl: string;
  description: string;
  specs: Array<{ label: string; value: string }>;
  detailHref: string;
  turnaround: string;
}

const isUnoptimizedImage = (src: string) =>
  src.includes("/uploads/") || src.startsWith("http://");

function buildPcbaCapabilities(siteImages: SiteImagesConfig): PcbaCapabilityItem[] {
  const caps = siteImages.productsCapabilities;
  return [
    {
      id: "pcba-smt",
      subKey: "smt",
      title: "SMT Surface Mount Lines",
      subtitle: "High Speed · 0201 & Fine-Pitch BGA",
      badge: "0201 & BGA",
      imageUrl: resolveSiteImageUrl(caps.smt, DEFAULT_SITE_IMAGES.productsCapabilities.smt),
      description:
        "Automated high-speed pick-and-place lines supporting 01005/0201 passives, QFN, and 0.35mm fine-pitch BGA packages with nitrogen reflow.",
      specs: [
        { label: "Min Package", value: "01005 / 0201" },
        { label: "BGA Pitch", value: "0.35mm Min" },
        { label: "Reflow Profile", value: "10-Zone Nitrogen" },
        { label: "Workmanship", value: "IPC-A-610 Class 2/3" },
      ],
      detailHref: "/pcb-assembly/turnkey",
      turnaround: "24-48H Assembly",
    },
    {
      id: "pcba-tht",
      subKey: "tht",
      title: "Through-Hole (THT) & Wave Soldering",
      subtitle: "High Power · Selective & Wave Solder",
      badge: "Wave Solder",
      imageUrl: resolveSiteImageUrl(caps.tht, DEFAULT_SITE_IMAGES.productsCapabilities.tht),
      description:
        "Precision mixed-technology THT soldering for power connectors, transformers, relays, and high-current industrial assemblies.",
      specs: [
        { label: "Process", value: "Wave & Selective" },
        { label: "Solder Alloy", value: "Lead-Free SAC305 / SnPb" },
        { label: "Max Board Size", value: "450 × 350 mm" },
        { label: "Post-Clean", value: "DI Water / Ultrasonic" },
      ],
      detailHref: "/pcb-assembly/low-volume",
      turnaround: "2-4 Days Build",
    },
    {
      id: "pcba-box-build",
      subKey: "box-build",
      title: "Box Build & Enclosures",
      subtitle: "Full System · Final Integration",
      badge: "Final Assembly",
      imageUrl: resolveSiteImageUrl(
        caps.boxBuild,
        DEFAULT_SITE_IMAGES.productsCapabilities.boxBuild
      ),
      description:
        "Complete mechanical integration including custom harnesses, enclosures, thermal pads, firmware flashing, and end-of-line functional testing.",
      specs: [
        { label: "Scope", value: "PCBA + Harness + Case" },
        { label: "Firmware", value: "IC & MCU Flashing" },
        { label: "Conformal Coat", value: "Acrylic / Silicone / UV" },
        { label: "EOL Testing", value: "Custom FCT Fixtures" },
      ],
      detailHref: "/value-add-service/cable-harness",
      turnaround: "5-7 Days Turnkey",
    },
    {
      id: "pcba-sourcing",
      subKey: "sourcing",
      title: "Turnkey Parts Sourcing",
      subtitle: "100% Genuine · Authorized Distributors",
      badge: "DigiKey / Mouser",
      imageUrl: resolveSiteImageUrl(
        caps.sourcing,
        DEFAULT_SITE_IMAGES.productsCapabilities.sourcing
      ),
      description:
        "Traceable electronic component procurement directly from DigiKey, Mouser, Arrow, LCSC, and authorized OEM channels with zero counterfeit risk.",
      specs: [
        { label: "Channels", value: "DigiKey, Mouser, LCSC" },
        { label: "BOM Check", value: "Free DFM & Alt Match" },
        { label: "Storage", value: "MSD Dry Cabinets" },
        { label: "Modes", value: "Full / Partial / Consigned" },
      ],
      detailHref: "/value-add-service/component-sourcing",
      turnaround: "1-3 Days Kitting",
    },
    {
      id: "pcba-aoi-xray",
      subKey: "aoi-xray",
      title: "3D AOI & X-Ray Testing",
      subtitle: "Zero Defect · 100% Inspected",
      badge: "100% Tested",
      imageUrl: resolveSiteImageUrl(
        caps.aoiXray,
        DEFAULT_SITE_IMAGES.productsCapabilities.aoiXray
      ),
      description:
        "Inline 3D SPI, post-reflow Automated Optical Inspection, and automated X-Ray verification for hidden BGA/QFN solder joints and void control.",
      specs: [
        { label: "Optical", value: "3D SPI & Color AOI" },
        { label: "BGA Inspection", value: "Automated 2D/3D X-Ray" },
        { label: "Electrical", value: "ICT & Functional Test" },
        { label: "First-Pass Yield", value: "> 99.6% Verified" },
      ],
      detailHref: "/capability/testing",
      turnaround: "Included in QA",
    },
    {
      id: "pcba-quick-turn",
      subKey: "quick-turn",
      title: "Quick-Turn Prototype PCBA",
      subtitle: "No MOQ · Rapid Engineering Samples",
      badge: "48H PCBA",
      imageUrl: resolveSiteImageUrl(
        caps.quickTurn,
        DEFAULT_SITE_IMAGES.productsCapabilities.quickTurn
      ),
      description:
        "Zero minimum order quantity SMT and mixed assembly designed for hardware R&D validation, pilot runs, and accelerated demo schedules.",
      specs: [
        { label: "MOQ", value: "From 1 Piece" },
        { label: "Stencil", value: "Laser-Cut Stainless" },
        { label: "DFM/DFA", value: "Free Pre-Build Check" },
        { label: "Shipping", value: "DHL / FedEx Global" },
      ],
      detailHref: "/pcb-assembly/fast-turn",
      turnaround: "48H Express",
    },
  ];
}

const PCB_SUB_FILTERS = [
  { label: "All PCBs", value: "PCB Fabrication" },
  { label: "Rigid PCB", value: "Rigid PCB" },
  { label: "Flexible PCB", value: "Flexible PCB" },
  { label: "Rigid-Flex PCB", value: "Rigid-Flex PCB" },
  { label: "Aluminum PCB", value: "Aluminum PCB" },
  { label: "High Frequency PCB", value: "High Frequency PCB" },
  { label: "HDI PCB", value: "HDI PCB" },
] as const;

const PCBA_SUB_FILTERS = [
  { label: "All PCBA", value: "all" },
  { label: "SMT Surface Mount", value: "smt" },
  { label: "Through-Hole (THT)", value: "tht" },
  { label: "Box Build & Enclosures", value: "box-build" },
  { label: "Turnkey Parts Sourcing", value: "sourcing" },
  { label: "3D AOI & X-Ray Testing", value: "aoi-xray" },
] as const;

const PCB_CATEGORY_SET = new Set<string>([
  "PCB Fabrication",
  "Rigid PCB",
  "Flexible PCB",
  "Rigid-Flex PCB",
  "Aluminum PCB",
  "High Frequency PCB",
  "HDI PCB",
]);

function normalizeCategory(raw?: string | null): string {
  if (!raw) return "all";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === "all") return "all";
  const lower = trimmed.toLowerCase();
  if (lower === "pcba" || lower === "pcb assembly" || lower === "pcba assembly") return "PCBA";
  if (lower === "pcb" || lower === "pcb fabrication") return "PCB Fabrication";
  if (lower === "rigid pcb") return "Rigid PCB";
  if (lower === "flexible pcb" || lower === "fpc") return "Flexible PCB";
  if (lower === "rigid-flex pcb" || lower === "rigid-flex") return "Rigid-Flex PCB";
  if (lower === "aluminum pcb" || lower === "metal core pcb") return "Aluminum PCB";
  if (lower === "high frequency pcb" || lower === "rogers pcb" || lower === "rf pcb") {
    return "High Frequency PCB";
  }
  if (lower === "hdi pcb" || lower === "hdi") return "HDI PCB";
  return trimmed;
}

function getHeroMeta(
  category: string,
  sub: string,
  siteImages: SiteImagesConfig,
  capabilities: PcbaCapabilityItem[]
) {
  if (category === "PCBA") {
    const matched = capabilities.find((item) => item.subKey === sub);
    if (matched) {
      return {
        eyebrow: "Turnkey PCBA Assembly",
        title: matched.title,
        description: matched.description,
        pills: matched.specs.slice(0, 3).map((s) => `${s.label}: ${s.value}`),
        image: matched.imageUrl,
        imageCaption: `${matched.badge} · ${matched.turnaround}`,
      };
    }
    return {
      eyebrow: "Turnkey PCBA Assembly",
      title: "Precision SMT, THT & Turnkey Box Build Assembly",
      description:
        "Complete PCB assembly from component sourcing and laser stencils to nitrogen reflow, 3D AOI/X-Ray inspection, and end-of-line functional testing.",
      pills: ["01005 & 0.35mm BGA", "100% 3D AOI & X-Ray", "From 1 Piece MOQ"],
      image: resolveSiteImageUrl(
        siteImages.productsHeroSecondary,
        DEFAULT_SITE_IMAGES.productsHeroSecondary
      ),
      imageCaption: "Precision ENIG Bare PCB · Assembly Ready",
    };
  }

  switch (category) {
    case "Rigid PCB":
      return {
        eyebrow: "PCB Fabrication",
        title: "Rigid Multi-Layer & High-TG FR-4 PCBs",
        description:
          "1 to 32 layer precision rigid circuit boards built with Shengyi/KB high-TG laminates, controlled impedance, and 100% flying probe E-test.",
        pills: ["1–32 Layers", "Min Trace: 3/3 mil", "24H Quick-Turn"],
        image: resolveSiteImageUrl(siteImages.productsRigid, DEFAULT_SITE_IMAGES.productsRigid),
        imageCaption: "1–32L High-TG FR-4 · ENIG / HASL",
      };
    case "Flexible PCB":
      return {
        eyebrow: "PCB Fabrication",
        title: "Flexible Polyimide Circuits (FPC)",
        description:
          "Ultra-thin single, double, and multilayer flexible circuits engineered with DuPont Pyralux polyimide films for dynamic bending.",
        pills: ["1–6 Flex Layers", ">100K Flex Cycles", "RA Copper Foil"],
        image: resolveSiteImageUrl(siteImages.productsFlex, DEFAULT_SITE_IMAGES.productsFlex),
        imageCaption: "DuPont Polyimide FPC · 0.08–0.25mm",
      };
    case "Rigid-Flex PCB":
      return {
        eyebrow: "PCB Fabrication",
        title: "Integrated Rigid-Flex Solutions",
        description:
          "Eliminate bulky wire harnesses and connectors by bonding rigid FR-4 multilayers directly to flexible polyimide circuits.",
        pills: ["2–16 Rigid+Flex", "IPC-6013 Class 3", "Seamless Transitions"],
        image: resolveSiteImageUrl(
          siteImages.productsRigidFlex,
          DEFAULT_SITE_IMAGES.productsRigidFlex
        ),
        imageCaption: "Aerospace-Grade Rigid-Flex Stackup",
      };
    case "Aluminum PCB":
      return {
        eyebrow: "PCB Fabrication",
        title: "Aluminum & Metal Core Substrates (MCPCB)",
        description:
          "Thermally conductive insulated metal substrates engineered for rapid heat extraction in high-output LEDs, EV drivers, and power modules.",
        pills: ["1.0–4.0 W/m·K", ">3kV AC Isolation", "Up to 1200×500mm"],
        image: resolveSiteImageUrl(
          siteImages.productsAluminum,
          DEFAULT_SITE_IMAGES.productsAluminum
        ),
        imageCaption: "Thermal Metal Core · Aluminum 5052/6061",
      };
    case "High Frequency PCB":
      return {
        eyebrow: "PCB Fabrication",
        title: "High-Frequency Rogers & PTFE RF Boards",
        description:
          "Low-loss hydrocarbon and PTFE laminates (RO4350B, RO4003C, Taconic) engineered for stable Dk/Df performance up to 77GHz+.",
        pills: ["Dk 2.2–10.2", "Df 0.002 @ 10GHz", "Hybrid FR-4 Stack"],
        image: resolveSiteImageUrl(siteImages.productsRogers, DEFAULT_SITE_IMAGES.productsRogers),
        imageCaption: "Rogers / PTFE RF Microwave Substrate",
      };
    case "HDI PCB":
      return {
        eyebrow: "PCB Fabrication",
        title: "Any-Layer HDI Microvia Boards",
        description:
          "Laser-drilled microvias, copper-filled VIPPO structures, and ultra-fine routing built for compact high-density electronics.",
        pills: ["Any-Layer HDI", "0.075mm Microvia", "Copper-Filled VIPPO"],
        image: resolveSiteImageUrl(siteImages.productsHdi, DEFAULT_SITE_IMAGES.productsHdi),
        imageCaption: "Any-Layer HDI · Stacked Laser Microvia",
      };
    case "PCB Fabrication":
      return {
        eyebrow: "PCB Fabrication",
        title: "Direct-Factory Bare PCB Fabrication",
        description:
          "Full-spectrum bare circuit board manufacturing from quick-turn FR-4 prototypes to HDI, heavy copper, flexible FPC, metal core, and Rogers RF.",
        pills: ["1–32 Layers", "IPC Class 2/3", "Free Automated DFM"],
        image: resolveSiteImageUrl(
          siteImages.productsHeroPrimary,
          DEFAULT_SITE_IMAGES.productsHeroPrimary
        ),
        imageCaption: "Wuping ISO Cleanroom · 100% E-Test",
      };
    default:
      return {
        eyebrow: "FT PCB Manufacturing Catalog",
        title: "Bare PCB Fabrication & Turnkey Production",
        description:
          "Source precision circuit boards directly from our ISO-certified cleanroom factory — instant pricing, verified bare-PCB specs, and free DFM review.",
        pills: ["1–32L Bare PCBs", "ENIG & HDI Ready", "24H Express Turn"],
        image: resolveSiteImageUrl(
          siteImages.productsHeroPrimary,
          DEFAULT_SITE_IMAGES.productsHeroPrimary
        ),
        imageCaption: "Precision Bare PCB Manufacturing",
      };
  }
}

function matchesFamilyCategory(item: ProductFamilyItem, category: string): boolean {
  if (category === "all" || category === "PCB Fabrication") return true;
  if (category === "PCBA") return false;
  const hay = `${item.id} ${item.title} ${item.category} ${item.badge}`.toLowerCase();
  switch (category) {
    case "Rigid PCB":
      return (
        item.id === "rigid-multilayer" ||
        item.id === "heavy-copper" ||
        item.id === "heavy-copper-pcb" ||
        hay.includes("rigid pcb")
      );
    case "Flexible PCB":
      return item.id === "flexible-fpc" || (hay.includes("flex") && !hay.includes("rigid-flex"));
    case "Rigid-Flex PCB":
      return item.id === "rigid-flex-pcb" || hay.includes("rigid-flex");
    case "Aluminum PCB":
      return item.id.startsWith("aluminum-") || hay.includes("aluminum") || hay.includes("metal core");
    case "High Frequency PCB":
      return item.id === "high-frequency-rogers" || hay.includes("rogers") || hay.includes("high frequency");
    case "HDI PCB":
      return item.id === "hdi-microvia" || item.id === "high-density-hdi" || hay.includes("hdi");
    default:
      return true;
  }
}

function matchesProductCategory(product: IProduct, category: string, sub: string): boolean {
  if (category === "all") return true;
  const prodCat = (product.category || "").toLowerCase();
  const prodText = `${product.name} ${product.category} ${product.description || ""}`.toLowerCase();

  if (category === "PCBA") {
    const isPcba = /pcba|smt|tht|assembly|stencil|box build/.test(prodText);
    if (!isPcba) return false;
    if (sub === "all") return true;
    if (sub === "smt") return /smt|surface mount|reflow|bga/.test(prodText);
    if (sub === "tht") return /tht|through-hole|wave/.test(prodText);
    if (sub === "box-build") return /box|enclosure|harness|turnkey/.test(prodText);
    if (sub === "sourcing") return /sourcing|bom|turnkey|component/.test(prodText);
    if (sub === "aoi-xray") return /aoi|x-ray|test|inspect/.test(prodText);
    return true;
  }

  if (category === "PCB Fabrication") {
    return !/pcba|smt assembly|box build/.test(prodCat);
  }

  if (category === "Rigid PCB") return prodText.includes("rigid") || prodCat === "pcb fabrication";
  if (category === "Flexible PCB") return prodText.includes("flex") && !prodText.includes("rigid-flex");
  if (category === "Rigid-Flex PCB") return prodText.includes("rigid-flex");
  if (category === "Aluminum PCB") return prodText.includes("aluminum") || prodText.includes("metal");
  if (category === "High Frequency PCB") return prodText.includes("rogers") || prodText.includes("rf") || prodText.includes("frequency");
  if (category === "HDI PCB") return prodText.includes("hdi") || prodText.includes("microvia");
  return prodCat === category.toLowerCase();
}

export function ProductCatalogClient({
  products,
  catalogFamilies,
  siteImages = DEFAULT_SITE_IMAGES,
  initialCategory = "all",
  initialSub = "all",
  initialQuery = "",
}: {
  products: IProduct[];
  catalogFamilies: ProductFamilyItem[];
  siteImages?: SiteImagesConfig;
  initialCategory?: string;
  initialSub?: string;
  initialQuery?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const capabilities = useMemo(() => buildPcbaCapabilities(siteImages), [siteImages]);
  const heroPrimaryImg = resolveSiteImageUrl(
    siteImages.productsHeroPrimary,
    DEFAULT_SITE_IMAGES.productsHeroPrimary
  );
  const heroSecondaryImg = resolveSiteImageUrl(
    siteImages.productsHeroSecondary,
    DEFAULT_SITE_IMAGES.productsHeroSecondary
  );
  const guidePcbImg = resolveSiteImageUrl(
    siteImages.guidePcbBanner,
    DEFAULT_SITE_IMAGES.guidePcbBanner
  );
  const guideSecondaryImg = resolveSiteImageUrl(
    siteImages.guideSecondaryBanner,
    DEFAULT_SITE_IMAGES.guideSecondaryBanner
  );

  const [activeCategory, setActiveCategory] = useState<string>(() =>
    normalizeCategory(initialCategory)
  );
  const [activeSub, setActiveSub] = useState<string>(initialSub || "all");
  const [search, setSearch] = useState<string>(initialQuery || "");
  const [maxPrice, setMaxPrice] = useState<string>("all");
  const [minRating, setMinRating] = useState<string>("all");
  const [sort, setSort] = useState<SortOption>("newest");

  useEffect(() => {
    const paramCat = normalizeCategory(searchParams.get("category"));
    const paramSub = searchParams.get("sub")?.trim() || "all";
    const paramQ = searchParams.get("q");
    setActiveCategory(paramCat);
    setActiveSub(paramSub);
    if (paramQ !== null) setSearch(paramQ);
  }, [searchParams]);

  const selectCategory = (category: string, sub = "all") => {
    setActiveCategory(category);
    setActiveSub(sub);
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (sub && sub !== "all") params.set("sub", sub);
    if (search.trim()) params.set("q", search.trim());
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  };

  const activeGroup: "all" | "pcb" | "pcba" =
    activeCategory === "PCBA"
      ? "pcba"
      : PCB_CATEGORY_SET.has(activeCategory)
        ? "pcb"
        : "all";

  const heroMeta = getHeroMeta(activeCategory, activeSub, siteImages, capabilities);

  const visiblePcbaItems = useMemo(() => {
    if (activeGroup === "pcb") return [];
    if (activeGroup === "pcba" && activeSub !== "all") {
      const matched = capabilities.filter((item) => item.subKey === activeSub);
      return matched.length > 0 ? matched : capabilities;
    }
    return capabilities;
  }, [activeGroup, activeSub, capabilities]);

  const visiblePcbFamilies = useMemo(() => {
    if (activeGroup === "pcba") return [];
    return catalogFamilies.filter((item) => matchesFamilyCategory(item, activeCategory));
  }, [activeCategory, activeGroup, catalogFamilies]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products
      .filter((product) => {
        const price = product.price || 0;
        const rating = product.rating || 0;
        const matchesSearch =
          !query ||
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          (product.description || "").toLowerCase().includes(query);
        const matchesCat = matchesProductCategory(product, activeCategory, activeSub);
        const matchesPrice = maxPrice === "all" || price <= Number(maxPrice);
        const matchesRating = minRating === "all" || rating >= Number(minRating);
        return matchesSearch && matchesCat && matchesPrice && matchesRating;
      })
      .sort((a, b) => {
        if (sort === "popular") return (b.reviewCount || 0) - (a.reviewCount || 0);
        if (sort === "price-low") return (a.price || 0) - (b.price || 0);
        if (sort === "price-high") return (b.price || 0) - (a.price || 0);
        return Number(b.isFeatured) - Number(a.isFeatured);
      });
  }, [activeCategory, activeSub, maxPrice, minRating, products, search, sort]);

  const activeBreadcrumbLabel =
    activeCategory === "all"
      ? null
      : activeCategory === "PCBA" && activeSub !== "all"
        ? capabilities.find((item) => item.subKey === activeSub)?.title || "PCBA Assembly"
        : activeCategory === "PCBA"
          ? "PCBA Assembly"
          : activeCategory;

  return (
    <main className="min-h-screen bg-gray-50/40 dark:bg-slate-950 pb-20">
      {/* ================================================================= */}
      {/* 1. CONTEXTUAL MINIMAL HERO (WITH REAL PCB & PCBA PHOTOGRAPHY)     */}
      {/* ================================================================= */}
      <section className="border-b border-gray-100 dark:border-slate-800/80 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 pt-5 pb-12 sm:pb-14">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-400"
          >
            <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="size-3.5 text-gray-300 dark:text-slate-600" />
            <button
              type="button"
              onClick={() => selectCategory("all")}
              className={`cursor-pointer transition-colors hover:text-emerald-600 dark:hover:text-emerald-400 ${
                !activeBreadcrumbLabel ? "text-gray-900 dark:text-white font-semibold" : ""
              }`}
            >
              Products
            </button>
            {activeBreadcrumbLabel ? (
              <>
                <ChevronRight className="size-3.5 text-gray-300 dark:text-slate-600" />
                <span className="text-gray-900 dark:text-white font-semibold">
                  {activeBreadcrumbLabel}
                </span>
              </>
            ) : null}
          </nav>

          {/* Hero Split Content */}
          <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                {activeGroup === "pcba" ? (
                  <Layers3 className="size-3.5" />
                ) : (
                  <Cpu className="size-3.5" />
                )}
                <span>{heroMeta.eyebrow}</span>
              </p>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white leading-[1.15]">
                {heroMeta.title}
              </h1>

              <p className="max-w-xl text-sm sm:text-[15px] leading-relaxed text-gray-500 dark:text-slate-400">
                {heroMeta.description}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {heroMeta.pills.map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900 px-3 py-1 text-[11.5px] font-medium text-gray-700 dark:text-slate-300"
                  >
                    <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{pill}</span>
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/pcb-quote"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
                >
                  <Zap className="size-4 fill-current" />
                  <span>Instant Quote</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/gerber-view"
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500/60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-gray-800 dark:text-slate-200 transition-colors"
                >
                  <FileSearch className="size-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Free Gerber Viewer</span>
                </Link>
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-6">
              {activeCategory === "all" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => selectCategory("PCB Fabrication")}
                    className="group relative overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-gray-100 dark:bg-slate-900 text-left transition-all hover:border-emerald-500/60 hover:shadow-md cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={heroPrimaryImg}
                        alt="Bare PCB Fabrication"
                        fill
                        priority
                        unoptimized={isUnoptimizedImage(heroPrimaryImg)}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 px-4 py-3 border-t border-gray-100 dark:border-slate-800">
                      <div>
                        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Fabrication
                        </div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">
                          Bare PCBs (1–32L)
                        </div>
                      </div>
                      <ArrowRight className="size-4 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectCategory("PCBA")}
                    className="group relative overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-gray-100 dark:bg-slate-900 text-left transition-all hover:border-emerald-500/60 hover:shadow-md cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={heroSecondaryImg}
                        alt="High-Density ENIG Bare PCBs"
                        fill
                        priority
                        unoptimized={isUnoptimizedImage(heroSecondaryImg)}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 px-4 py-3 border-t border-gray-100 dark:border-slate-800">
                      <div>
                        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Assembly
                        </div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">
                          Turnkey PCBA Lines
                        </div>
                      </div>
                      <ArrowRight className="size-4 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-gray-100 dark:bg-slate-900">
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={heroMeta.image}
                      alt={heroMeta.title}
                      fill
                      priority
                      unoptimized={isUnoptimizedImage(heroMeta.image)}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 px-4 py-2.5 border-t border-gray-100 dark:border-slate-800 text-xs">
                    <span className="font-medium text-gray-700 dark:text-slate-300">
                      {heroMeta.imageCaption}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      ISO 9001 · IATF 16949
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. TWO-TRACK MINIMAL CATEGORY NAVIGATION BAR                      */}
      {/* ================================================================= */}
      <section className="sticky top-[57px] lg:top-[101px] z-30 border-b border-gray-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 py-3 space-y-2.5">
          {/* Primary Group Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-full bg-gray-100 dark:bg-slate-900 p-1">
              {[
                { label: "All Products", value: "all" as const },
                { label: "PCB Fabrication", value: "pcb" as const },
                { label: "PCBA Assembly", value: "pcba" as const },
              ].map((tab) => {
                const isSelected = activeGroup === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() =>
                      selectCategory(
                        tab.value === "all"
                          ? "all"
                          : tab.value === "pcb"
                            ? "PCB Fabrication"
                            : "PCBA",
                        "all"
                      )
                    }
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? "bg-gray-900 dark:bg-emerald-600 text-white shadow-2xs"
                        : "text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-4 text-xs text-gray-500 dark:text-slate-400">
              <span>
                <strong className="text-gray-900 dark:text-white">{visiblePcbFamilies.length}</strong> PCB Families
              </span>
              <span>
                <strong className="text-gray-900 dark:text-white">{visiblePcbaItems.length}</strong> PCBA Lines
              </span>
              <span>
                <strong className="text-gray-900 dark:text-white">{filteredProducts.length}</strong> Orderable SKUs
              </span>
            </div>
          </div>

          {/* Contextual Sub-Category Pills */}
          {activeGroup === "pcb" ? (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {PCB_SUB_FILTERS.map((pill) => {
                const isActive = activeCategory === pill.value;
                return (
                  <button
                    key={pill.value}
                    type="button"
                    onClick={() => selectCategory(pill.value)}
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/60"
                        : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-400 hover:border-gray-300 dark:hover:border-slate-700"
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          ) : null}

          {activeGroup === "pcba" ? (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {PCBA_SUB_FILTERS.map((pill) => {
                const isActive = activeSub === pill.value;
                return (
                  <button
                    key={pill.value}
                    type="button"
                    onClick={() => selectCategory("PCBA", pill.value)}
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/60"
                        : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-400 hover:border-gray-300 dark:hover:border-slate-700"
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-14 pt-12">
        {/* ================================================================= */}
        {/* 3. PCBA ASSEMBLY CAPABILITIES GRID (WITH REAL PCBA IMAGES)        */}
        {/* ================================================================= */}
        {visiblePcbaItems.length > 0 ? (
          <section id="pcba-assembly">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                  Turnkey PCBA Assembly
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                  SMT, THT, Sourcing &amp; Inspection Lines
                </h2>
              </div>
              {activeGroup === "pcba" && activeSub !== "all" ? (
                <button
                  type="button"
                  onClick={() => selectCategory("PCBA", "all")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 cursor-pointer"
                >
                  <span>View All PCBA Capabilities</span>
                  <ArrowRight className="size-3.5" />
                </button>
              ) : (
                <Link
                  href="/products/pcba-products"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
                >
                  <span>PCBA Engineering Guide</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePcbaItems.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/75 dark:border-slate-800/80 bg-white dark:bg-slate-900/70 transition-all duration-200 hover:border-gray-300 dark:hover:border-slate-700 hover:shadow-md dark:hover:shadow-none"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-slate-800">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      unoptimized={isUnoptimizedImage(item.imageUrl)}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {item.subtitle}
                      </span>
                      <span className="shrink-0 font-medium text-gray-400 dark:text-slate-500">
                        {item.badge}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white leading-snug">
                      {item.title}
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400 line-clamp-2">
                      {item.description}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-gray-100 dark:border-slate-800/80 pt-3.5 text-[11px]">
                      {item.specs.map((spec) => (
                        <div key={spec.label} className="min-w-0">
                          <div className="text-gray-400 dark:text-slate-500 truncate">{spec.label}</div>
                          <div className="font-semibold text-gray-800 dark:text-slate-200 truncate">
                            {spec.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                      <Link
                        href="/pcb-quote"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                      >
                        <span>Instant Quote</span>
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <Link
                        href={item.detailHref}
                        className="text-xs font-medium text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
                      >
                        Technical Guide
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {/* ================================================================= */}
        {/* 4. PCB FABRICATION FAMILIES GRID (LIVE FROM /ADMIN/CATALOG)       */}
        {/* ================================================================= */}
        {visiblePcbFamilies.length > 0 ? (
          <section id="pcb-fabrication">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                  PCB Fabrication
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                  {activeCategory !== "all" && activeCategory !== "PCB Fabrication"
                    ? `${activeCategory} Capabilities`
                    : "Precision Bare PCB Manufacturing Families"}
                </h2>
              </div>
              {activeCategory !== "all" && activeCategory !== "PCB Fabrication" ? (
                <button
                  type="button"
                  onClick={() => selectCategory("PCB Fabrication")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 cursor-pointer"
                >
                  <span>View All PCB Families</span>
                  <ArrowRight className="size-3.5" />
                </button>
              ) : (
                <Link
                  href="/products/pcb-products"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
                >
                  <span>PCB Fabrication Guide</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePcbFamilies.map((item) => {
                const cleanTurnaround = item.turnaround.replace(/^⚡\s*/, "");
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/75 dark:border-slate-800/80 bg-white dark:bg-slate-900/70 transition-all duration-200 hover:border-gray-300 dark:hover:border-slate-700 hover:shadow-md dark:hover:shadow-none"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-slate-800">
                      <Image
                        src={resolveCatalogImageUrl(item.imageUrl)}
                        alt={item.title}
                        fill
                        unoptimized={
                          item.imageUrl.includes("/uploads/") || item.imageUrl.startsWith("http://")
                        }
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate font-medium text-emerald-600 dark:text-emerald-400">
                          {item.category}
                        </span>
                        <span className="shrink-0 font-medium text-gray-400 dark:text-slate-500">
                          {cleanTurnaround}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white leading-snug">
                        {item.title}
                      </h3>

                      <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400 line-clamp-2">
                        {item.description}
                      </p>

                      {item.specs?.length > 0 ? (
                        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-gray-100 dark:border-slate-800/80 pt-3.5 text-[11px]">
                          {item.specs.slice(0, 4).map((spec) => (
                            <div key={spec.label} className="min-w-0">
                              <div className="text-gray-400 dark:text-slate-500 truncate">
                                {spec.label}
                              </div>
                              <div className="font-semibold text-gray-800 dark:text-slate-200 truncate">
                                {spec.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                        <Link
                          href={item.quoteUrl || "/pcb-quote"}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                        >
                          <span>Instant Quote</span>
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                        <Link
                          href="/gerber-view"
                          className="text-xs font-medium text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
                        >
                          Gerber DFM
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* ================================================================= */}
        {/* 5. ORDERABLE PRODUCTS STOREFRONT (LIVE BACKEND PRODUCTS)          */}
        {/* ================================================================= */}
        <section id="orderable-products" className="pt-4 border-t border-gray-200/70 dark:border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                Direct Ordering
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                Standard Orderable Boards &amp; Services
              </h2>
            </div>
            <span className="text-xs text-gray-500 dark:text-slate-400">
              Showing <strong className="text-gray-900 dark:text-white">{filteredProducts.length}</strong> of{" "}
              {products.length} items
            </span>
          </div>

          {/* Minimal Filter Toolbar */}
          <div className="mb-6 rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search PCB or PCBA products..."
                  className="h-10 rounded-xl pl-9 text-xs bg-gray-50 dark:bg-slate-950 border-gray-200 dark:border-slate-800"
                  aria-label="Search products"
                />
              </label>

              <select
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                className="h-10 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 text-xs font-medium text-gray-700 dark:text-slate-200 outline-none focus:border-emerald-500"
                aria-label="Filter by price"
              >
                <option value="all">Any Price</option>
                <option value="15">Under $15</option>
                <option value="30">Under $30</option>
                <option value="50">Under $50</option>
              </select>

              <select
                value={minRating}
                onChange={(event) => setMinRating(event.target.value)}
                className="h-10 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 text-xs font-medium text-gray-700 dark:text-slate-200 outline-none focus:border-emerald-500"
                aria-label="Filter by rating"
              >
                <option value="all">Any Rating</option>
                <option value="4">4+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.8">4.8+ Stars</option>
              </select>

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="h-10 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 px-3 text-xs font-medium text-gray-700 dark:text-slate-200 outline-none focus:border-emerald-500"
                aria-label="Sort products"
              >
                <option value="newest">Featured</option>
                <option value="popular">Most Popular</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-14 px-6 text-center">
              <Package className="mx-auto mb-3 size-10 text-gray-300 dark:text-slate-600" />
              <p className="text-base font-semibold text-gray-900 dark:text-white">
                No direct-order SKUs match this filter
              </p>
              <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                Reset filters to browse all products, or upload your Gerber/BOM for a custom factory quote.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-1.5"
                  onClick={() => {
                    setSearch("");
                    setMaxPrice("all");
                    setMinRating("all");
                    selectCategory("all", "all");
                  }}
                >
                  <RotateCcw className="size-3.5" />
                  <span>Reset Filters</span>
                </Button>
                <Button asChild size="sm" className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Link href="/pcb-quote">Request Custom Quote</Link>
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* 6. DEDICATED ENGINEERING GUIDES STRIP                             */}
        {/* ================================================================= */}
        <section className="grid gap-5 md:grid-cols-2">
          <Link
            href="/products/pcb-products"
            className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 transition-all hover:border-emerald-500/50 hover:shadow-md"
          >
            <div className="relative h-40 sm:h-auto sm:w-44 shrink-0 bg-gray-100 dark:bg-slate-800">
              <Image
                src={guidePcbImg}
                alt="PCB Fabrication Engineering Guide"
                fill
                unoptimized={isUnoptimizedImage(guidePcbImg)}
                sizes="(max-width: 640px) 100vw, 176px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-center p-5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <BookOpen className="size-3.5" />
                Guide
              </span>
              <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                PCB Fabrication Engineering Guide
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                Stackups, tolerances, surface finishes, impedance control, and IPC Class 2/3 specs.
              </p>
            </div>
          </Link>

          <Link
            href="/products/pcba-products"
            className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 transition-all hover:border-emerald-500/50 hover:shadow-md"
          >
            <div className="relative h-40 sm:h-auto sm:w-44 shrink-0 bg-gray-100 dark:bg-slate-800">
              <Image
                src={guideSecondaryImg}
                alt="Turnkey PCB Engineering Guide"
                fill
                unoptimized={isUnoptimizedImage(guideSecondaryImg)}
                sizes="(max-width: 640px) 100vw, 176px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-center p-5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <BookOpen className="size-3.5" />
                Guide
              </span>
              <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Turnkey PCBA Assembly Guide
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                BOM formatting, SMT/THT capabilities, stencil specs, X-Ray QC, and full box build workflow.
              </p>
            </div>
          </Link>
        </section>
      </div>
    </main>
  );
}
