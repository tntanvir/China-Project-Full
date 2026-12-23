"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Cpu,
  Download,
  Mail,
  Microscope,
  Phone,
  Play,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { ProductCard } from "@/app/(commonLayout)/products/ProductCard";
import { useDictionary } from "@/components/providers/language-provider";
import {
  DEFAULT_SITE_VIDEOS,
  resolveSiteVideo,
  toYoutubeEmbedUrl,
  type SiteVideoItem,
} from "@/lib/youtube-videos";
import { VideosService } from "@/services/videos.service";
import type { IProduct } from "@/services/product.service";
import type { IPage } from "@/services/page.service";
import { GerberService } from "@/services/gerber.service";
import { GuidesService } from "@/services/guides.service";
import { HomepageService } from "@/services/homepage.service";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  resolveSiteImageUrl,
  type HomepageContentConfig,
} from "@/lib/homepage-content";
import {
  DEFAULT_ENGINEERING_GUIDES,
  resolveGuideImageUrl,
  type EngineeringGuideItem,
} from "@/lib/engineering-guides";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import TestimonialsSlider from "./TestimonialsSlider";
import ProductCategoriesHub from "./ProductCategoriesHub";
import dynamic from "next/dynamic";
import { SocialLinksRow, WhatsAppIcon } from "@/components/ui/SocialLinksBar";

const PcbModel3DViewer = dynamic(() => import("./PcbModel3DViewer"), {
  ssr: false,
  loading: () => (
    <div className="py-16 bg-[#f7f9fc] dark:bg-slate-950 flex flex-col items-center justify-center text-gray-400 gap-2 border-b border-gray-100 dark:border-slate-800/80">
      <div className="size-6 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
      <span className="text-xs font-mono">Loading 3D Bare PCB Inspector...</span>
    </div>
  ),
});

const BARE_PCB_FALLBACK_IMAGES = [
  "/images/generated/bare_rigid_pcb.png",
  "/images/generated/bare_heavy_copper.png",
  "/images/generated/bare_hdi_pcb.png",
  "/images/generated/bare_aluminum_mcpcb.png",
  "/images/generated/bare_flex_fpc.png",
  "/images/generated/bare_rogers_rf.png",
];

const FALLBACK_SHOWCASE_PRODUCTS = [
  [
    "Multilayer Rigid PCB",
    "High-precision 4–32 layer FR-4 bare boards for industrial control and telecom systems.",
  ],
  [
    "Heavy Copper High-Power PCB",
    "Up to 6oz thick copper bare boards engineered for EV inverters and motor drives.",
  ],
  [
    "Any-Layer HDI Microvia PCB",
    "Laser microvias and VIPPO copper-filled pads for ultra-compact hardware.",
  ],
  [
    "Aluminum Metal Core PCB",
    "1–3 W/m·K thermal-backing substrates for high-output LED arrays and power modules.",
  ],
  [
    "Flexible Polyimide FPC",
    "Ultra-thin DuPont polyimide circuits built for dynamic flexing applications.",
  ],
  [
    "Rogers High-Frequency RF PCB",
    "Low-loss PTFE/ceramic laminates engineered for radar and 5G microwave integrity.",
  ],
];

const ADVANTAGE_ICONS = [ShieldCheck, Clock3, Zap, Cpu, Truck];

function MinimalSectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}

export default function PremiumWupingHomepage({
  products = [],
}: {
  products?: IProduct[];
  sections?: IPage[];
}) {
  const dictionary = useDictionary();
  const inquiryCopy = dictionary.inquiryForm;

  const [homeContent, setHomeContent] = useState<HomepageContentConfig>(
    DEFAULT_HOMEPAGE_CONTENT
  );
  const [siteVideos, setSiteVideos] = useState<SiteVideoItem[]>(DEFAULT_SITE_VIDEOS);
  const [guides, setGuides] = useState<EngineeringGuideItem[]>(DEFAULT_ENGINEERING_GUIDES);
  const [activeGuide, setActiveGuide] = useState<EngineeringGuideItem | null>(null);

  const [facilityZoneIndex, setFacilityZoneIndex] = useState(0);
  const [facilityMediaMode, setFacilityMediaMode] = useState<"photo" | "video">("photo");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    HomepageService.getPublicContent().then((cfg) => {
      if (active) setHomeContent(cfg);
    });
    GuidesService.getPublicGuides().then((data) => {
      if (active && data.length > 0) setGuides(data);
    });
    VideosService.getPublicVideos().then((list) => {
      if (active && list.length > 0) setSiteVideos(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const { stats, cleanroom, advantages, process, reviews, contact, visibility } = homeContent;
  const featuredHomeProducts = useMemo(() => {
    const active = products.filter((p) => p.status !== "INACTIVE");
    const pool = active.length > 0 ? active : products;
    return [...pool]
      .sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)))
      .slice(0, 6);
  }, [products]);
  const zonesList = cleanroom.zones.length > 0 ? cleanroom.zones : DEFAULT_HOMEPAGE_CONTENT.cleanroom.zones;
  const safeZoneIndex = Math.min(facilityZoneIndex, zonesList.length - 1);
  const activeZone = zonesList[safeZoneIndex] || zonesList[0];

  const zoneVideoSlotMap: Record<string, string> = {
    ldi: "cleanroom_ldi",
    drilling: "cleanroom_drilling",
    plating: "cleanroom_plating",
    testing: "cleanroom_testing",
  };
  const activeZoneVideo = resolveSiteVideo(
    siteVideos,
    zoneVideoSlotMap[activeZone?.id || ""] || "plant_tour",
    "plant_tour"
  );

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      fullName: (formData.get("Name") as string)?.trim(),
      email: (formData.get("Email") as string)?.trim(),
      phone: (formData.get("Phone") as string)?.trim(),
      boardType: (formData.get("PCB Type") as string)?.trim() || "Standard Rigid PCB",
      description: (formData.get("Project Requirement") as string)?.trim(),
    };

    if (!payload.fullName || !payload.email || !payload.description) {
      toast.error("Please fill in Name, Email, and Project Requirement.");
      return;
    }

    try {
      setIsSubmitting(true);
      await GerberService.uploadPublicInquiry([], payload);
      toast.success(
        "Inquiry & DFM review request sent! Our CAM team will respond within 2 hours."
      );
      form.reset();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send inquiry. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-300">
      {/* 1. JLCPCB-Style Borderless Factory Stats Strip */}
      <section className="border-b border-gray-100 dark:border-slate-800/80 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-gray-100 dark:divide-slate-800/80">
            {stats.map((item) => (
              <div key={item.label} className="px-4 py-6 sm:py-7 text-center">
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                  {item.value}
                </div>
                <div className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {item.label}
                </div>
                {item.desc && (
                  <p className="mt-0.5 text-[11px] text-gray-400 dark:text-slate-500">
                    {item.desc}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Core Bare PCB Product Categories (Managed in /admin/catalog) */}
      <ProductCategoriesHub />

      {/* 3. Interactive 3D Bare PCB Inspector */}
      {visibility.show3DViewer && <PcbModel3DViewer />}

      {/* 4. Featured Bare PCB Catalog (Managed in /admin/products) */}
      {visibility.showFeaturedProducts && (
        <section className="py-16 sm:py-20 bg-white dark:bg-slate-950 border-b border-gray-100 dark:border-slate-800/80">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8">
              <MinimalSectionHeader
                align="left"
                eyebrow="Online Catalog"
                title="Featured Bare PCB Boards"
                description="Direct-factory circuit boards engineered for quick-turn prototyping and volume production."
              />
              <Link
                href="/products"
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                <span>View All Products</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredHomeProducts.length > 0
                ? featuredHomeProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))
                : FALLBACK_SHOWCASE_PRODUCTS.map(([title, description], index) => (
                    <article
                      key={title}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/75 dark:border-slate-800/80 bg-white dark:bg-slate-900/70 transition-all duration-200 hover:border-gray-300 dark:hover:border-slate-700 hover:shadow-md dark:hover:shadow-none"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-slate-800">
                        <Image
                          src={BARE_PCB_FALLBACK_IMAGES[index % BARE_PCB_FALLBACK_IMAGES.length]}
                          alt={title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white">
                          {title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400 line-clamp-2">
                          {description}
                        </p>
                        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                          <Link
                            href="/pcb-quote"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                          >
                            <span>Instant Quote</span>
                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                          <Link
                            href="/gerber-view"
                            className="text-xs font-medium text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
                          >
                            View Specs
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Dark Obsidian Cleanroom Cinema Stage (Managed in /admin/homepage + /admin/videos) */}
      {visibility.showCleanroom && (
        <section className="relative overflow-hidden py-16 sm:py-24 bg-slate-950 text-white border-b border-slate-800/80">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.10),transparent_48%)]" />
          <div className="relative mx-auto max-w-[1360px] px-4 sm:px-6">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div className="max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-400">
                  {cleanroom.badge}
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
                  {cleanroom.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400 max-w-xl">
                  {cleanroom.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
                {cleanroom.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
                  >
                    <div className="font-mono text-sm sm:text-base font-bold text-white">
                      {m.val}
                    </div>
                    <div className="text-[10.5px] text-slate-400">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75 grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Widescreen Bare-PCB Media Viewport */}
              <div className="relative lg:col-span-7 min-h-[340px] sm:min-h-[440px] lg:min-h-[520px] bg-black overflow-hidden">
                <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1 text-[11px] font-mono font-bold text-white backdrop-blur-md">
                    <span className="text-emerald-400">
                      0{safeZoneIndex + 1} / 0{zonesList.length}
                    </span>
                    <span className="text-white/30">·</span>
                    <span>{activeZone.badge}</span>
                  </span>

                  <div className="inline-flex items-center rounded-full border border-white/15 bg-slate-950/80 p-1 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => setFacilityMediaMode("photo")}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        facilityMediaMode === "photo"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      Zone Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setFacilityMediaMode("video")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        facilityMediaMode === "video"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <Play className="size-3 fill-current" />
                      <span>Plant Video</span>
                    </button>
                  </div>
                </div>

                {facilityMediaMode === "photo" ? (
                  <>
                    <Image
                      src={resolveSiteImageUrl(activeZone.image)}
                      alt={activeZone.title}
                      fill
                      unoptimized={
                        activeZone.image.includes("/uploads/") ||
                        activeZone.image.startsWith("http://")
                      }
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/20" />
                    <div className="absolute bottom-5 left-5 right-5 z-20 flex items-end justify-between gap-4">
                      <div className="max-w-xl">
                        <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-400">
                          {activeZone.subtitle}
                        </div>
                        <h3 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-white">
                          {activeZone.title}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-300 line-clamp-2">
                          {activeZone.tagline}
                        </p>
                      </div>

                      <div className="hidden sm:flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          aria-label="Previous cleanroom zone"
                          onClick={() => {
                            setFacilityZoneIndex(
                              (prev) => (prev - 1 + zonesList.length) % zonesList.length
                            );
                            setFacilityMediaMode("photo");
                          }}
                          className="flex size-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/75 text-white backdrop-blur-md hover:border-emerald-400 hover:bg-emerald-600 transition cursor-pointer"
                        >
                          <ChevronLeft className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next cleanroom zone"
                          onClick={() => {
                            setFacilityZoneIndex((prev) => (prev + 1) % zonesList.length);
                            setFacilityMediaMode("photo");
                          }}
                          className="flex size-9 items-center justify-center rounded-full border border-white/20 bg-slate-950/75 text-white backdrop-blur-md hover:border-emerald-400 hover:bg-emerald-600 transition cursor-pointer"
                        >
                          <ChevronRight className="size-4" />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col justify-center bg-black pt-14">
                    <div className="aspect-video w-full">
                      <iframe
                        className="h-full w-full"
                        src={toYoutubeEmbedUrl(activeZoneVideo.youtubeUrl)}
                        title={activeZoneVideo.title || "FT PCB Cleanroom Tour"}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 px-5 py-3 text-xs text-slate-400">
                      <span className="truncate">
                        <strong className="text-slate-200">{activeZoneVideo.title}</strong>
                        {activeZoneVideo.subtitle ? ` • ${activeZoneVideo.subtitle}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFacilityMediaMode("photo")}
                        className="shrink-0 font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                      >
                        Back to Photo
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Zone Accordion Selector */}
              <div className="lg:col-span-5 flex flex-col justify-between p-5 sm:p-6 border-t lg:border-t-0 lg:border-l border-white/10">
                <div className="space-y-2">
                  {zonesList.map((zone, idx) => {
                    const isActive = safeZoneIndex === idx;
                    return (
                      <div
                        key={zone.id || idx}
                        className={`overflow-hidden rounded-2xl border transition-all ${
                          isActive
                            ? "border-emerald-500/50 bg-white/[0.06]"
                            : "border-white/10 bg-white/[0.02] hover:border-white/20"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setFacilityZoneIndex(idx);
                            setFacilityMediaMode("photo");
                          }}
                          className="flex w-full items-center gap-3 p-3 text-left cursor-pointer"
                        >
                          <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                            <Image
                              src={zone.image}
                              alt={zone.title}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`font-mono text-[10px] font-bold ${
                                  isActive ? "text-emerald-400" : "text-slate-500"
                                }`}
                              >
                                0{idx + 1}
                              </span>
                              <span
                                className={`truncate text-xs sm:text-[13px] font-semibold ${
                                  isActive ? "text-white" : "text-slate-300"
                                }`}
                              >
                                {zone.title}
                              </span>
                            </div>
                            <div className="truncate text-[10.5px] text-slate-400 mt-0.5">
                              {zone.subtitle}
                            </div>
                          </div>
                        </button>

                        {isActive && (
                          <div className="border-t border-white/10 px-3.5 pb-3.5 pt-3 space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                              {zone.specs.map((spec) => (
                                <div
                                  key={spec.label}
                                  className="rounded-xl border border-white/10 bg-slate-950/60 px-2.5 py-2"
                                >
                                  <div className="text-[9.5px] uppercase tracking-wider text-slate-400 truncate">
                                    {spec.label}
                                  </div>
                                  <div className="mt-0.5 font-mono text-[11.5px] font-bold text-emerald-300 truncate">
                                    {spec.val}
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="space-y-1.5">
                              {zone.highlights.slice(0, 3).map((item) => (
                                <div
                                  key={item}
                                  className="flex items-start gap-2 text-[11.5px] text-slate-300"
                                >
                                  <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                  <span className="leading-snug">{item}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-5 border-t border-white/10 space-y-2.5">
                  <Link
                    href="/pcb-quote"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition"
                  >
                    <span>Instant Bare PCB Quote</span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/gerber-view"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] px-3 py-2 text-xs font-medium text-slate-200 transition"
                    >
                      <Microscope className="size-3.5 text-emerald-400" />
                      <span>Free Gerber DFM</span>
                    </Link>
                    <a
                      href="/docs/FTpcb-Company-Profile.pdf"
                      download="Wuping-Feitian-PCB-Company-Profile.pdf"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] px-3 py-2 text-xs font-medium text-slate-200 transition"
                    >
                      <Download className="size-3.5 text-emerald-400" />
                      <span>Profile PDF</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Clean JLCPCB-Style Borderless Advantages Grid & Certifications */}
      {visibility.showAdvantages && (
        <section className="py-16 sm:py-20 bg-white dark:bg-slate-950 border-b border-gray-100 dark:border-slate-800/80">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
            <MinimalSectionHeader
              eyebrow={advantages.eyebrow}
              title={advantages.title}
              description={advantages.description}
            />

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
              {advantages.items.map((item, idx) => {
                const Icon = ADVANTAGE_ICONS[idx % ADVANTAGE_ICONS.length];
                return (
                  <div key={`${item.title}-${idx}`} className="text-center lg:text-left">
                    <div className="mx-auto lg:mx-0 flex size-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 pt-8 border-t border-gray-100 dark:border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400 dark:text-slate-500">
                Certified Quality Standards
              </span>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                {advantages.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-slate-300"
                  >
                    <Award className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. Connected Horizontal 7-Step Manufacturing Timeline */}
      {visibility.showProcess && (
        <section className="py-16 sm:py-20 bg-[#f7f9fc] dark:bg-slate-900/40">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
            <MinimalSectionHeader
              eyebrow={process.eyebrow}
              title={process.title}
              description={process.description}
            />

            <div className="relative mt-12">
              {/* Hairline connector track on desktop */}
              <div className="pointer-events-none hidden lg:block absolute top-5 left-8 right-8 h-px bg-gray-200 dark:bg-slate-800" />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-6">
                {process.steps.map((item) => (
                  <div key={item.step} className="relative text-center lg:text-left">
                    <div className="mx-auto lg:mx-0 relative z-10 flex size-10 items-center justify-center rounded-full border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {item.step}
                    </div>
                    <h3 className="mt-3.5 text-sm font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Dual-Row Pastel Gradient Reviews Marquee (Managed in /admin/homepage) */}
      {visibility.showReviews && <TestimonialsSlider reviewsConfig={reviews} />}

      {/* 9. Minimal PCB Engineering Insights (Managed in /admin/insights) */}
      {visibility.showGuides && (
        <section className="py-16 sm:py-20 bg-white dark:bg-slate-950 border-t border-gray-100 dark:border-slate-800/80">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
            <MinimalSectionHeader
              eyebrow="Knowledge Base"
              title="PCB Engineering Insights & Design Guides"
              description="Practical guides written by CAM engineers to optimize manufacturability and lower cost."
            />

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {guides.map((guide) => {
                const imgSrc = resolveGuideImageUrl(guide.imageUrl);
                const isDynamic = imgSrc.includes("/uploads/") || imgSrc.startsWith("http://");
                return (
                  <article
                    key={guide.id}
                    onClick={() => setActiveGuide(guide)}
                    className="group cursor-pointer flex flex-col overflow-hidden rounded-2xl border border-gray-200/75 dark:border-slate-800/80 bg-white dark:bg-slate-900/70 transition-all duration-200 hover:border-gray-300 dark:hover:border-slate-700 hover:shadow-md dark:hover:shadow-none"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-slate-800">
                      <Image
                        src={imgSrc}
                        alt={guide.title}
                        fill
                        unoptimized={isDynamic}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          {guide.tag}
                        </span>
                        <span className="text-gray-400 dark:text-slate-500">{guide.readTime}</span>
                      </div>
                      <h3 className="mt-1.5 text-[15px] font-semibold tracking-tight text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                        {guide.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-slate-400 line-clamp-2">
                        {guide.description}
                      </p>
                      <span className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        Read Guide
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            <Dialog
              open={Boolean(activeGuide)}
              onOpenChange={(open) => {
                if (!open) setActiveGuide(null);
              }}
            >
              <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                {activeGuide && (
                  <>
                    <DialogHeader>
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <span>{activeGuide.tag}</span>
                        <span className="text-gray-300 dark:text-slate-700">·</span>
                        <span className="text-gray-500 dark:text-slate-400">
                          {activeGuide.readTime}
                        </span>
                      </div>
                      <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white pt-1">
                        {activeGuide.title}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-gray-500 dark:text-slate-400">
                        By {activeGuide.author}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-slate-800 my-2">
                      <Image
                        src={resolveGuideImageUrl(activeGuide.imageUrl)}
                        alt={activeGuide.title}
                        fill
                        unoptimized={
                          activeGuide.imageUrl.includes("/uploads/") ||
                          activeGuide.imageUrl.startsWith("http://")
                        }
                        className="object-cover"
                      />
                    </div>

                    <div className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                      {activeGuide.content}
                    </div>

                    <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex justify-end">
                      <Link
                        href="/pcb-quote"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition"
                      >
                        Start Instant PCB Quote <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </section>
      )}

      {/* 10. Minimal Direct Factory Contact & Inquiry (Managed in /admin/homepage) */}
      {visibility.showContact && (
        <section className="py-16 sm:py-20 bg-[#f7f9fc] dark:bg-slate-900/40 border-t border-gray-200/70 dark:border-slate-800/80">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              {/* Contact Details */}
              <div className="lg:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                  {contact.badge}
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                  {contact.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-500 dark:text-slate-400">
                  {contact.description}
                </p>

                <div className="mt-8 space-y-3.5 text-xs font-medium text-gray-700 dark:text-slate-300">
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-3 hover:text-emerald-600 transition"
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400">
                      <Mail className="size-4" />
                    </span>
                    <span>{contact.email}</span>
                  </a>
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-3 hover:text-emerald-600 transition"
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400">
                      <Phone className="size-4" />
                    </span>
                    <span>{contact.phone}</span>
                  </a>
                  <a
                    href={contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 hover:text-emerald-600 transition"
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg bg-[#25D366] text-white">
                      <WhatsAppIcon className="size-4" />
                    </span>
                    <span>WhatsApp: {contact.whatsapp}</span>
                  </a>
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 mt-0.5">
                      <Building2 className="size-4" />
                    </span>
                    <span className="text-xs leading-relaxed text-gray-500 dark:text-slate-400">
                      {contact.address}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-gray-200/70 dark:border-slate-800">
                  <SocialLinksRow />
                </div>
              </div>

              {/* Clean Minimal White Inquiry Form */}
              <form
                onSubmit={handleContactSubmit}
                className="lg:col-span-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8"
              >
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-5">
                  {inquiryCopy?.title || "Send Your Project Inquiry"}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5 block">
                    <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
                      {inquiryCopy?.nameLabel || "Your Name"} *
                    </span>
                    <input
                      name="Name"
                      required
                      className="h-10 w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-gray-900 dark:text-slate-100 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15"
                      placeholder="John Doe"
                    />
                  </label>
                  <label className="space-y-1.5 block">
                    <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
                      {inquiryCopy?.emailLabel || "Work Email"} *
                    </span>
                    <input
                      name="Email"
                      type="email"
                      required
                      className="h-10 w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-gray-900 dark:text-slate-100 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15"
                      placeholder="john@company.com"
                    />
                  </label>
                  <label className="space-y-1.5 block">
                    <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
                      {inquiryCopy?.phoneLabel || "Phone Number"}
                    </span>
                    <input
                      name="Phone"
                      type="tel"
                      className="h-10 w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-gray-900 dark:text-slate-100 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15"
                      placeholder="+1 555 123 4567"
                    />
                  </label>
                  <label className="space-y-1.5 block">
                    <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
                      {inquiryCopy?.boardTypeLabel || "PCB Type"}
                    </span>
                    <select
                      name="PCB Type"
                      className="h-10 w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs text-gray-900 dark:text-slate-100 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15"
                    >
                      <option value="Standard Rigid PCB">Standard Rigid PCB</option>
                      <option value="Any-Layer HDI PCB">Any-Layer HDI PCB</option>
                      <option value="Flexible PCB (FPC)">Flexible PCB (FPC)</option>
                      <option value="Rigid-Flex Circuit">Rigid-Flex Circuit</option>
                      <option value="Aluminum Metal Core PCB">Aluminum Metal Core PCB</option>
                      <option value="Heavy Copper PCB">Heavy Copper PCB</option>
                    </select>
                  </label>
                </div>

                <label className="mt-4 space-y-1.5 block">
                  <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
                    {inquiryCopy?.requirementLabel || "Project Requirement"} *
                  </span>
                  <textarea
                    name="Project Requirement"
                    required
                    rows={4}
                    className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-xs text-gray-900 dark:text-slate-100 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15"
                    placeholder="Board dimensions, layer count, quantity, surface finish, or target delivery..."
                  />
                </label>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-gray-400 dark:text-slate-500">
                    Free CAM engineering DFM check included
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white transition disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {isSubmitting
                        ? inquiryCopy?.submitting || "Sending..."
                        : inquiryCopy?.submitBtn || "Send Inquiry & Request DFM Review"}
                    </span>
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
