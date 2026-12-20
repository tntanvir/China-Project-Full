"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Award,
  Calculator,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  FileArchive,
  Layers3,
  Loader2,
  Lock,
  PanelTop,
  ScanLine,
  ShieldCheck,
  UploadCloud,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { GerberService } from "@/services/gerber.service";
import { HeroService } from "@/services/hero.service";
import {
  calculateHeroPriceFromConfig,
  DEFAULT_HERO_SECTION_CONFIG,
  resolveHeroImageUrl,
  type HeroSectionConfig,
} from "@/lib/hero-config";

const SERVICE_ICONS: Record<string, typeof Cpu> = {
  "pcb-proto": Cpu,
  "pcb-assembly": PanelTop,
  "flex-pcb": Layers3,
  "smt-stencil": ScanLine,
};

const allowedUploadExtensions = [".zip", ".rar", ".7z", ".csv", ".xlsx", ".xls", ".txt", ".pdf"];

const formatFileSize = (size: number) => {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const getExtension = (fileName: string) => {
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex >= 0 ? fileName.slice(dotIndex).toLowerCase() : "";
};

const isLightHex = (hex: string) => {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) return false;
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 200;
};

export default function NavbarSlider() {
  const router = useRouter();
  const [heroConfig, setHeroConfig] = useState<HeroSectionConfig>(DEFAULT_HERO_SECTION_CONFIG);
  const [activeServiceId, setActiveServiceId] = useState<string>("pcb-proto");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const [dimensions, setDimensions] = useState({
    length: DEFAULT_HERO_SECTION_CONFIG.calculator.defaultLength,
    width: DEFAULT_HERO_SECTION_CONFIG.calculator.defaultWidth,
  });
  const [unit, setUnit] = useState<"mm" | "inch">(DEFAULT_HERO_SECTION_CONFIG.calculator.defaultUnit);
  const [selectedLayer, setSelectedLayer] = useState(DEFAULT_HERO_SECTION_CONFIG.calculator.defaultLayer);
  const [selectedQty, setSelectedQty] = useState(DEFAULT_HERO_SECTION_CONFIG.calculator.defaultQty);
  const [selectedThickness, setSelectedThickness] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultThickness
  );
  const [selectedColor, setSelectedColor] = useState(DEFAULT_HERO_SECTION_CONFIG.calculator.defaultColor);
  const [surfaceFinish, setSurfaceFinish] = useState(DEFAULT_HERO_SECTION_CONFIG.calculator.defaultFinish);
  const [contactInfo, setContactInfo] = useState({ email: "", phone: "" });

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [confirmedOrder, setConfirmedOrder] = useState<{ id: string; amount: number } | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<{ fileName: string; fileSize: number }[]>([]);
  const [uploadError, setUploadError] = useState("");

  const swiperRef = useRef<SwiperType | null>(null);

  useEffect(() => {
    let active = true;
    HeroService.getPublicHeroConfig().then((cfg) => {
      if (!active) return;
      setHeroConfig(cfg);
      setDimensions({
        length: cfg.calculator.defaultLength,
        width: cfg.calculator.defaultWidth,
      });
      setUnit(cfg.calculator.defaultUnit);
      setSelectedLayer(cfg.calculator.defaultLayer);
      setSelectedQty(cfg.calculator.defaultQty);
      setSelectedThickness(cfg.calculator.defaultThickness);
      setSelectedColor(cfg.calculator.defaultColor);
      setSurfaceFinish(cfg.calculator.defaultFinish);
      const firstEnabled = cfg.services.find((s) => s.enabled);
      if (firstEnabled) setActiveServiceId(firstEnabled.id);
    });
    return () => {
      active = false;
    };
  }, []);

  const enabledServices = useMemo(
    () => heroConfig.services.filter((s) => s.enabled),
    [heroConfig.services]
  );

  const activeService = useMemo(
    () =>
      enabledServices.find((s) => s.id === activeServiceId) ||
      enabledServices[0] ||
      heroConfig.services[0],
    [enabledServices, activeServiceId, heroConfig.services]
  );

  const slides = heroConfig.slides;
  const safeSlideIndex = activeSlideIndex < slides.length ? activeSlideIndex : 0;
  const calc = heroConfig.calculator;

  const estimatedPrice = useMemo(
    () =>
      calculateHeroPriceFromConfig(
        {
          serviceId: activeService.id,
          length: Number(dimensions.length) || 100,
          width: Number(dimensions.width) || 100,
          unit,
          layerValue: selectedLayer,
          qty: Number(selectedQty) || 5,
          thickness: Number(selectedThickness) || 1.6,
          surfaceFinishId: surfaceFinish,
        },
        heroConfig
      ),
    [
      activeService.id,
      dimensions.length,
      dimensions.width,
      unit,
      selectedLayer,
      selectedQty,
      selectedThickness,
      surfaceFinish,
      heroConfig,
    ]
  );

  const handleSlideJump = (idx: number) => {
    setActiveSlideIndex(idx);
    if (!swiperRef.current) return;
    if (slides.length > 1) {
      swiperRef.current.slideToLoop(idx);
    } else {
      swiperRef.current.slideTo(idx);
    }
  };

  const handlePrevSlide = () => {
    const nextIdx = (safeSlideIndex - 1 + slides.length) % slides.length;
    handleSlideJump(nextIdx);
  };

  const handleNextSlide = () => {
    const nextIdx = (safeSlideIndex + 1) % slides.length;
    handleSlideJump(nextIdx);
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const invalidFile = files.find(
      (file) => !allowedUploadExtensions.includes(getExtension(file.name))
    );
    if (invalidFile) {
      const message = `${invalidFile.name} is not supported. Please upload ZIP, RAR, 7Z, CSV, XLSX, XLS, TXT or PDF.`;
      setUploadError(message);
      toast.error(message);
      return;
    }

    const maxBytes = (calc.maxFileSizeMb || 50) * 1024 * 1024;
    const oversizedFile = files.find((file) => file.size > maxBytes);
    if (oversizedFile) {
      const message = `${oversizedFile.name} exceeds ${calc.maxFileSizeMb}MB limit.`;
      setUploadError(message);
      toast.error(message);
      return;
    }

    setStagedFiles(files);
    setUploadedFiles(files.map((file) => ({ fileName: file.name, fileSize: file.size })));
    setUploadError("");

    const rawEmail = contactInfo.email.trim();
    const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail);

    if (!hasValidEmail) {
      toast.success(`✓ ${files[0].name} attached! Click "${calc.quoteBtnLabel}" to continue.`);
      return;
    }

    try {
      setIsUploading(true);
      const result = await GerberService.uploadPublicInquiry(files, {
        fullName: rawEmail.split("@")[0],
        email: rawEmail,
        phone: contactInfo.phone.trim(),
        boardType: activeService.name,
        length: dimensions.length,
        width: dimensions.width,
        layers: selectedLayer,
        quantity: selectedQty,
        thickness: selectedThickness,
        surfaceFinish,
        solderMaskColor: selectedColor,
        totalAmount: estimatedPrice,
        description: `Instant Quote Config: ${dimensions.length}x${dimensions.width}${unit}, ${selectedLayer}L, ${selectedQty}pcs, ${selectedColor} solder mask, ${surfaceFinish} finish. Estimated: $${estimatedPrice.toFixed(2)}`,
      });

      if (result.files?.length) {
        setUploadedFiles(
          result.files.map((file) => ({ fileName: file.fileName, fileSize: file.fileSize }))
        );
      }
      if (result.order?.id) {
        setConfirmedOrder({ id: result.order.id, amount: estimatedPrice });
        toast.success(
          `Design files verified! Order #${result.order.id.slice(0, 8).toUpperCase()} received ($${estimatedPrice.toFixed(2)}). CAM review underway.`
        );
      } else {
        toast.success(
          `Files verified! Inquiry #${result.inquiry.id.slice(0, 8).toUpperCase()} created. CAM engineering review underway.`
        );
      }
    } catch (error) {
      console.warn("Background upload error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCalculateAndOrder = async () => {
    const rawEmail = contactInfo.email.trim();
    const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail);
    const email = hasValidEmail ? rawEmail : "customer@feitianpcb.com";

    if (stagedFiles.length > 0) {
      try {
        setIsSubmittingOrder(true);
        toast.info("Preparing your design files and loading full PCB configurator...");
        const result = await GerberService.uploadPublicInquiry(stagedFiles, {
          fullName: hasValidEmail ? email.split("@")[0] : "Direct Quote Customer",
          email,
          phone: contactInfo.phone.trim(),
          boardType: activeService.name,
          length: dimensions.length,
          width: dimensions.width,
          layers: selectedLayer,
          quantity: selectedQty,
          thickness: selectedThickness,
          surfaceFinish,
          solderMaskColor: selectedColor,
          totalAmount: estimatedPrice,
          description: `Instant Quote Config: ${dimensions.length}x${dimensions.width}${unit}, ${selectedLayer}L, ${selectedQty}pcs, ${selectedColor} solder mask, ${surfaceFinish} finish. Estimated: $${estimatedPrice.toFixed(2)}`,
        });

        const params = new URLSearchParams({
          orderId: result.order?.id || "",
          inquiryId: result.inquiry?.id || "",
          boardType: activeService.name,
          layers: String(selectedLayer),
          qty: String(selectedQty),
          length: String(dimensions.length),
          width: String(dimensions.width),
          thickness: String(selectedThickness),
          color: selectedColor,
          finish: surfaceFinish,
          price: estimatedPrice.toFixed(2),
          email: rawEmail,
          phone: contactInfo.phone.trim(),
        });
        toast.success("Files verified! Loading full online quote configurator...");
        router.push(`/pcb-quote?${params.toString()}`);
        return;
      } catch (err) {
        console.warn("Hero upload fallback:", err);
      } finally {
        setIsSubmittingOrder(false);
      }
    }

    const params = new URLSearchParams({
      boardType: activeService.name,
      layers: String(selectedLayer),
      qty: String(selectedQty),
      length: String(dimensions.length),
      width: String(dimensions.width),
      thickness: String(selectedThickness),
      color: selectedColor,
      finish: surfaceFinish,
      price: estimatedPrice.toFixed(2),
      email: rawEmail,
      phone: contactInfo.phone.trim(),
    });
    toast.success("Opening full PCB online quote configurator...");
    router.push(`/pcb-quote?${params.toString()}`);
  };

  const uploadSummary = uploadedFiles.length
    ? uploadedFiles.length === 1
      ? `${uploadedFiles[0].fileName} (${formatFileSize(uploadedFiles[0].fileSize)})`
      : `${uploadedFiles.length} files attached`
    : calc.gerberEmptyText;

  return (
    <section className="relative w-full overflow-hidden border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      {/* ========================================================================= */}
      {/* PCBWAY SPLIT-DIAGONAL HERO: GREEN QUOTE BACKDROP + RIGHT IMAGE SLIDER     */}
      {/* ========================================================================= */}
      <div className="relative w-full min-h-[440px] lg:min-h-[470px] bg-[#066a2e] overflow-hidden flex flex-col lg:flex-row lg:items-stretch">
        {/* Right Side Backend Image Slider (Unobstructed, No Dark Scrim) */}
        <div className="order-2 lg:order-none relative h-[240px] sm:h-[300px] w-full lg:h-auto lg:absolute lg:inset-y-0 lg:right-0 lg:w-[56%] xl:w-[55%] z-0 bg-slate-900">
          <Swiper
            key={slides.map((s) => s.id).join("|")}
            modules={[Autoplay, EffectFade]}
            loop={slides.length > 1}
            slidesPerView={1}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            speed={800}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onSlideChange={(swiper) => {
              setActiveSlideIndex(swiper.realIndex);
            }}
            autoplay={
              slides.length > 1
                ? {
                    delay: heroConfig.autoplayDelayMs || 5000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }
                : false
            }
            className="h-full w-full"
          >
            {slides.map((slide, index) => {
              const resolvedSrc = resolveHeroImageUrl(slide.imageUrl);
              const isDynamicUpload =
                resolvedSrc.includes("/uploads/") || resolvedSrc.startsWith("http://");
              return (
                <SwiperSlide key={slide.id || index} className="h-full w-full">
                  <div className="relative h-full w-full">
                    <Image
                      src={resolvedSrc}
                      alt={slide.title}
                      fill
                      priority={index === 0}
                      unoptimized={isDynamicUpload}
                      sizes="(max-width: 1024px) 100vw, 56vw"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        {/* Left Side PCBWay Bright Green Diagonal Accent Ribbon */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[57.5%] xl:w-[56.5%] z-10 bg-[#00a64b]/90"
          style={{ clipPath: "polygon(92% 0, 100% 0, 88% 100%, 80% 100%)" }}
        />

        {/* Left Side Deep Emerald Diagonal Polygon + Dot Matrix Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[56%] xl:w-[55%] z-10 bg-gradient-to-br from-[#05632a] via-[#067532] to-[#045724]"
          style={{ clipPath: "polygon(0 0, 100% 0, 88% 100%, 0 100%)" }}
        >
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(255,255,255,0.08) 8px, transparent 9px)",
              backgroundSize: "36px 36px",
            }}
          />
        </div>

        {/* Minimal Left & Right PCBWay Edge Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label="Previous hero slide"
              className="hidden md:flex absolute left-1.5 xl:left-3 top-1/2 -translate-y-1/2 z-30 h-11 w-8 items-center justify-center rounded bg-black/25 text-white/90 hover:bg-[#009944] hover:text-white transition"
            >
              <ChevronLeft className="size-6 stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={handleNextSlide}
              aria-label="Next hero slide"
              className="hidden md:flex absolute right-1.5 xl:right-3 top-1/2 -translate-y-1/2 z-30 h-11 w-8 items-center justify-center rounded bg-black/25 text-white/90 hover:bg-[#009944] hover:text-white transition"
            >
              <ChevronRight className="size-6 stroke-[1.75]" />
            </button>
          </>
        )}

        {/* ======================================================================= */}
        {/* MAIN 1400px HERO STAGE: LEFT QUOTE BOX OVER EMERALD GEOMETRIC BACKDROP  */}
        {/* ======================================================================= */}
        <div className="order-1 lg:order-none relative z-20 mx-auto w-full max-w-[1400px] px-3 sm:px-6 lg:px-10 py-5 lg:py-6 flex items-center">
          {/* --------------------------------------------------------------------- */}
          {/* LEFT: EXACT PCBWAY DUAL-PANE QUOTE WIDGET (GREEN RAIL + WHITE FORM)   */}
          {/* --------------------------------------------------------------------- */}
          <div
            className="w-full lg:w-[600px] xl:w-[615px] shrink-0 overflow-hidden rounded-[4px] shadow-[0_12px_36px_rgba(0,0,0,0.28)] flex flex-col sm:flex-row bg-white dark:bg-slate-900"
          >
            {/* Left Vertical PCBWay Green Rail */}
            <div className="sm:w-[162px] shrink-0 bg-[#009944] text-white grid grid-cols-2 sm:flex sm:flex-col">
              {enabledServices.map((service) => {
                const Icon = SERVICE_ICONS[service.id] || Cpu;
                const isActive = service.id === activeService.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setActiveServiceId(service.id)}
                    className={`relative flex items-center gap-2.5 px-3.5 py-3 sm:py-3.5 text-left transition-colors border-b border-white/15 ${
                      isActive
                        ? "bg-white text-[#1f2937] dark:bg-slate-900 dark:text-white font-bold border-l-[4px] border-l-[#f58220]"
                        : "bg-[#009944] text-white hover:bg-[#00883c] border-l-[4px] border-l-transparent"
                    }`}
                  >
                    <Icon
                      className={`size-4 shrink-0 ${
                        isActive ? "text-[#1f2937] dark:text-emerald-400" : "text-white"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold leading-tight truncate">
                        {service.name}
                      </div>
                      <div
                        className={`text-[10px] leading-tight truncate mt-0.5 ${
                          isActive
                            ? "text-[#f58220] font-bold"
                            : "text-emerald-100/90 font-medium"
                        }`}
                      >
                        {service.tag}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Bottom Rail Subtle Brand Footer */}
              <div className="hidden sm:flex flex-1 flex-col justify-end p-3.5 bg-[#00863b]/80 text-[10px] text-emerald-50/90 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <ShieldCheck className="size-3.5 text-emerald-200 shrink-0" />
                  <span>{calc.dfmValue}</span>
                </div>
                <div className="flex items-center gap-1.5 opacity-90">
                  <Clock className="size-3 shrink-0" />
                  <span>{calc.buildTimeValue}</span>
                </div>
              </div>
            </div>

            {/* Right Soft-White "Instant Quote" Form Panel (Circuit Trace Watermark) */}
            <div className="relative flex-1 bg-[#f4f6f9] dark:bg-slate-900 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-between gap-2.5 min-w-0 text-gray-900 dark:text-white overflow-hidden">
              {/* Subtle Inline SVG PCB Circuit-Trace Watermark */}
              <svg
                aria-hidden="true"
                viewBox="0 0 360 180"
                className="pointer-events-none absolute right-0 top-0 h-44 w-auto opacity-[0.06] text-slate-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 20h70l20 20h60l25-25h110" />
                <path d="M50 55h55l18 18h75l30-30h90" />
                <path d="M90 95h45l15-15h55l20 20h85" />
                <path d="M120 130h65l18-18h50l25 25h62" />
                <path d="M170 20v45l25 25v55" />
                <path d="M260 15v55l-20 20v60" />
                <path d="M310 43v42l-18 18v45" />
                <circle cx="20" cy="20" r="4" />
                <circle cx="50" cy="55" r="4" />
                <circle cx="90" cy="95" r="4" />
                <circle cx="120" cy="130" r="4" />
                <circle cx="305" cy="15" r="4" />
                <circle cx="318" cy="43" r="4" />
                <circle cx="310" cy="100" r="4" />
                <circle cx="340" cy="137" r="4" />
                <rect x="198" y="62" width="24" height="24" rx="2" />
                <path d="M204 62v-6M210 62v-6M216 62v-6M204 92v-6M210 92v-6M216 92v-6" />
                <circle cx="195" cy="145" r="5" />
                <circle cx="240" cy="150" r="4" />
              </svg>

              <div className="relative z-10 space-y-2.5">
                {/* Title & Live Price Row */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[20px] font-bold tracking-tight text-[#009944] dark:text-emerald-400 leading-tight">
                      {calc.widgetTitle}
                    </h2>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-snug">
                      {activeService.desc}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] font-semibold text-gray-500 dark:text-slate-400 leading-none">
                      {calc.estPriceLabel}
                    </div>
                    <div className="text-xl font-black text-[#f58220] leading-tight">
                      ${estimatedPrice.toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* ROW 1: Dimensions + Quantity (Exact PCBWay 2-Col Style) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Dimensions */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11.5px] font-semibold text-gray-800 dark:text-slate-200">
                        {calc.dimensionsLabel}{" "}
                        <span className="text-[10px] font-normal text-gray-400">
                          {calc.dimensionsSubLabel}
                        </span>
                      </label>
                      <div className="inline-flex rounded border border-gray-300 dark:border-slate-700 overflow-hidden text-[9.5px] font-bold">
                        <button
                          type="button"
                          onClick={() => setUnit("mm")}
                          className={`px-1.5 py-0.5 ${
                            unit === "mm"
                              ? "bg-[#009944] text-white"
                              : "bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300"
                          }`}
                        >
                          MM
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnit("inch")}
                          className={`px-1.5 py-0.5 ${
                            unit === "inch"
                              ? "bg-[#009944] text-white"
                              : "bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300"
                          }`}
                        >
                          IN
                        </button>
                      </div>
                    </div>

                    <div className="flex h-8 w-full items-center overflow-hidden rounded-[3px] border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus-within:border-[#009944]">
                      <input
                        type="number"
                        value={dimensions.length}
                        onChange={(e) =>
                          setDimensions({ ...dimensions, length: e.target.value })
                        }
                        placeholder={calc.lengthPlaceholder}
                        className="h-full w-full min-w-0 bg-transparent px-2 text-xs text-gray-900 dark:text-white outline-none"
                      />
                      <span className="flex h-full items-center border-x border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 px-2 text-xs text-gray-500">
                        x
                      </span>
                      <input
                        type="number"
                        value={dimensions.width}
                        onChange={(e) =>
                          setDimensions({ ...dimensions, width: e.target.value })
                        }
                        placeholder={calc.widthPlaceholder}
                        className="h-full w-full min-w-0 bg-transparent px-2 text-xs text-gray-900 dark:text-white outline-none"
                      />
                      <span className="flex h-full items-center border-l border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 px-1.5 text-[10.5px] text-gray-500">
                        {unit}
                      </span>
                    </div>

                    {/* Mini Presets */}
                    <div className="flex flex-wrap items-center gap-1 pt-0.5">
                      <span className="text-[9.5px] text-gray-400">{calc.presetsLabel}</span>
                      {calc.presets.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setUnit("mm");
                            setDimensions({ length: preset.length, width: preset.width });
                          }}
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-medium border transition ${
                            unit === "mm" &&
                            dimensions.length === preset.length &&
                            dimensions.width === preset.width
                              ? "border-[#009944] bg-emerald-50 text-[#009944] dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400 hover:border-gray-300"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity Dropdown */}
                  <div className="space-y-1">
                    <label className="block text-[11.5px] font-semibold text-gray-800 dark:text-slate-200">
                      {calc.quantityLabel}
                    </label>
                    <select
                      value={selectedQty}
                      onChange={(e) => setSelectedQty(e.target.value)}
                      className="h-8 w-full rounded-[3px] border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-gray-900 dark:text-white outline-none focus:border-[#009944]"
                    >
                      {calc.quantityOptions.map((qty) => (
                        <option key={qty} value={qty}>
                          {qty} {calc.qtyUnitLabel}
                        </option>
                      ))}
                    </select>

                    {/* Solder Mask Inline Color Swatches right below Quantity to keep box ultra-compact */}
                    <div className="flex items-center justify-between gap-1.5 pt-1">
                      <span className="text-[10px] font-semibold text-gray-600 dark:text-slate-400 shrink-0">
                        {calc.colorLabel}:
                      </span>
                      <div className="flex items-center gap-1">
                        {calc.colorOptions.map((color) => {
                          const isSelected = selectedColor === color.name;
                          const lightSwatch = isLightHex(color.hex);
                          return (
                            <button
                              key={color.name}
                              type="button"
                              onClick={() => setSelectedColor(color.name)}
                              title={color.label}
                              style={{ backgroundColor: color.hex }}
                              className={`size-4 rounded-full border flex items-center justify-center transition ${
                                lightSwatch ? "border-gray-400" : "border-black/20"
                              } ${
                                isSelected
                                  ? "ring-2 ring-[#009944] ring-offset-1 scale-110"
                                  : "opacity-85 hover:opacity-100"
                              }`}
                            >
                              {isSelected && (
                                <Check
                                  className={`size-2.5 ${
                                    lightSwatch ? "text-gray-900" : "text-white"
                                  }`}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* ROW 2: Layers + Thickness + Surface Finish (Clean PCBWay Select Row) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-gray-800 dark:text-slate-200">
                      {calc.layersLabel}
                    </label>
                    <select
                      value={selectedLayer}
                      onChange={(e) => setSelectedLayer(e.target.value)}
                      className="h-8 w-full rounded-[3px] border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs text-gray-900 dark:text-white outline-none focus:border-[#009944]"
                    >
                      {calc.layerOptions.map((layer) => (
                        <option key={layer.value} value={layer.value}>
                          {layer.value} {calc.layerUnitLabel} ({layer.label})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-gray-800 dark:text-slate-200">
                      {calc.thicknessLabel}
                    </label>
                    <select
                      value={selectedThickness}
                      onChange={(e) => setSelectedThickness(e.target.value)}
                      className="h-8 w-full rounded-[3px] border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs text-gray-900 dark:text-white outline-none focus:border-[#009944]"
                    >
                      {calc.thicknessOptions.map((t) => (
                        <option key={t} value={t}>
                          {t} {calc.thicknessUnitLabel}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label
                      className="block text-[11px] font-semibold text-gray-800 dark:text-slate-200 truncate"
                      title={calc.finishComplianceLabel}
                    >
                      {calc.finishLabel}
                    </label>
                    <select
                      value={surfaceFinish}
                      onChange={(e) => setSurfaceFinish(e.target.value)}
                      className="h-8 w-full rounded-[3px] border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs text-gray-900 dark:text-white outline-none focus:border-[#009944]"
                    >
                      {calc.finishOptions.map((fin) => (
                        <option key={fin.id} value={fin.id}>
                          {fin.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* ROW 3: Work Email & Phone Number (Compact 2-Col) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="email"
                    value={contactInfo.email}
                    onChange={(e) =>
                      setContactInfo({ ...contactInfo, email: e.target.value })
                    }
                    placeholder={`${calc.emailLabel} ${calc.emailPlaceholder}`}
                    aria-label={calc.emailLabel}
                    className="h-8 w-full rounded-[3px] border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-gray-900 dark:text-white outline-none focus:border-[#009944]"
                  />
                  <input
                    type="tel"
                    value={contactInfo.phone}
                    onChange={(e) =>
                      setContactInfo({ ...contactInfo, phone: e.target.value })
                    }
                    placeholder={`${calc.phoneLabel} ${calc.phonePlaceholder}`}
                    aria-label={calc.phoneLabel}
                    className="h-8 w-full rounded-[3px] border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-gray-900 dark:text-white outline-none focus:border-[#009944]"
                  />
                </div>

                {/* ROW 4: Slim Gerber Upload Bar */}
                <label
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-[3px] border border-dashed px-2.5 py-1.5 transition ${
                    uploadError
                      ? "border-red-400 bg-red-50/70"
                      : uploadedFiles.length
                        ? "border-[#009944] bg-emerald-50/70 dark:bg-emerald-950/40"
                        : "border-emerald-400/80 bg-emerald-50/40 hover:border-[#009944] dark:bg-emerald-950/20"
                  } ${isUploading ? "pointer-events-none opacity-80" : ""}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isUploading ? (
                      <Loader2 className="size-3.5 animate-spin text-[#009944] shrink-0" />
                    ) : uploadedFiles.length ? (
                      <CheckCircle2 className="size-3.5 text-[#009944] shrink-0" />
                    ) : uploadError ? (
                      <AlertCircle className="size-3.5 text-red-600 shrink-0" />
                    ) : (
                      <UploadCloud className="size-3.5 text-[#009944] shrink-0" />
                    )}
                    <span className="text-[11px] font-semibold text-gray-800 dark:text-slate-200 truncate">
                      {isUploading ? "Uploading..." : calc.gerberTitle}
                    </span>
                  </div>
                  <span className="shrink-0 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 px-2 py-0.5 text-[10px] font-medium text-gray-600 dark:text-slate-300 max-w-[130px] truncate">
                    {uploadSummary}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".zip,.rar,.7z,.csv,.xlsx,.xls,.txt,.pdf"
                    multiple
                    disabled={isUploading}
                    onChange={handleUpload}
                  />
                </label>

                {uploadedFiles.length > 0 && (
                  <div className="flex items-center justify-between rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-900 dark:text-emerald-200">
                    <span className="flex items-center gap-1.5 truncate">
                      <FileArchive className="size-3.5 text-[#009944] shrink-0" />
                      <span className="truncate">{uploadSummary}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStagedFiles([]);
                        setUploadedFiles([]);
                        toast.info("Attached file removed.");
                      }}
                      className="text-red-600 hover:underline ml-2 shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* ROW 5: Signature PCBWay Orange "Quote Now" Button + DFM Review + Build Info */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSubmittingOrder || isUploading}
                    onClick={handleCalculateAndOrder}
                    className="inline-flex items-center justify-center gap-2 rounded-[3px] bg-[#f58220] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#e47212] transition active:scale-[0.99] disabled:opacity-75 whitespace-nowrap"
                  >
                    {isSubmittingOrder ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Calculator className="size-3.5" />
                    )}
                    <span>{isSubmittingOrder ? "Placing..." : calc.quoteBtnLabel}</span>
                  </button>

                  <label className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-[3px] border border-[#009944] bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-[#009944] dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 transition whitespace-nowrap">
                    <Zap className="size-3.5" />
                    <span>{calc.dfmBtnLabel}</span>
                    <input
                      type="file"
                      className="hidden"
                      accept=".zip,.rar,.7z,.csv,.xlsx,.xls,.txt,.pdf"
                      multiple
                      disabled={isUploading}
                      onChange={handleUpload}
                    />
                  </label>
                </div>

                <div className="text-[10.5px] text-gray-500 dark:text-slate-400 flex items-center gap-2.5">
                  <span>
                    {calc.buildLabel}{" "}
                    <strong className="text-gray-800 dark:text-slate-200">
                      {calc.buildTimeValue}
                    </strong>
                  </span>
                  <span>
                    ({selectedQty} {calc.qtyUnitLabel} · {selectedLayer}L)
                  </span>
                </div>
              </div>

              {confirmedOrder && (
                <div className="relative z-10 flex items-center justify-between gap-2 rounded bg-emerald-50 border border-emerald-300 px-2.5 py-1 text-[10.5px] font-bold text-emerald-900">
                  <span className="truncate">
                    Order #{confirmedOrder.id.slice(0, 8).toUpperCase()} placed ($
                    {confirmedOrder.amount.toFixed(2)})
                  </span>
                  <Link href="/admin/orders" className="underline shrink-0">
                    View Orders
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Exact PCBWay Bottom Centered Horizontal Bar Indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 lg:left-[72%] z-30 flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id || idx}
                type="button"
                aria-label={`Slide ${idx + 1}: ${s.label}`}
                onClick={() => handleSlideJump(idx)}
                className={`h-[5px] rounded-[2px] transition-all duration-300 shadow-xs ${
                  safeSlideIndex === idx
                    ? "w-10 bg-[#009944]"
                    : "w-6 bg-white/80 hover:bg-white"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Clean Facility Trust Strip Directly Below Hero Banner */}
      <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600 dark:text-slate-400">
        <div className="flex items-center gap-1.5 font-bold text-gray-900 dark:text-white">
          <Award className="size-4 text-[#009944]" />
          <span>{heroConfig.eyebrow}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-semibold">
          {heroConfig.trustBadges.map((badge) => (
            <span key={badge} className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[#009944]" />
              {badge}
            </span>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 font-bold text-[#009944] dark:text-emerald-400">
          <Lock className="size-3.5" />
          <span>{heroConfig.ndaLabel}</span>
        </div>
      </div>
    </section>
  );
}
