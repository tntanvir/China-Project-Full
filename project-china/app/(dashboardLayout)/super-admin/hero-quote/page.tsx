"use client";

import Link from "next/link";
import { type ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  ExternalLink,
  Eye,
  FileUp,
  Gauge,
  ImagePlus,
  Layers3,
  Loader2,
  Mail,
  Maximize2,
  Monitor,
  Palette,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Ruler,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Trash2,
  Undo2,
  UploadCloud,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  calculateHeroPriceFromConfig,
  DEFAULT_HERO_SECTION_CONFIG,
  resolveHeroImageUrl,
  type HeroSectionConfig,
  type HeroSlideItem,
} from "@/lib/hero-config";
import { HeroService } from "@/services/hero.service";
import { normalizeRole } from "@/lib/auth-routes";
import { useAuthStore } from "@/store/authStore";

type TabId = "slides" | "services" | "options" | "labels";

interface SlideDraft {
  id: string;
  label: string;
  badge: string;
  title: string;
  description: string;
  specsText: string;
  ctaLabel: string;
  ctaHref: string;
  existingImageUrl: string;
}

const emptySlideDraft = (): SlideDraft => ({
  id: "",
  label: "",
  badge: "Factory Direct",
  title: "",
  description: "",
  specsText: "Min Trace: 3/3 mil, 100% E-Tested, IPC Class 2/3",
  ctaLabel: "Instant Quote",
  ctaHref: "/pcb-quote",
  existingImageUrl: "",
});

const parseCsv = (raw: string) =>
  raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

function SectionCard({
  icon: Icon,
  title,
  description,
  action,
  children,
}: {
  icon: typeof Sparkles;
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0b1220] p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Icon className="size-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  );
}

export default function SuperAdminHeroQuotePage() {
  const user = useAuthStore((state) => state.user);
  const role = normalizeRole(user?.role);
  const isSuperAdmin = role === "SUPER_ADMIN";

  const [config, setConfig] = useState<HeroSectionConfig>(DEFAULT_HERO_SECTION_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("slides");
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop");
  const [previewAutoplay, setPreviewAutoplay] = useState(true);
  const [expandedPreviewOpen, setExpandedPreviewOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [isDraggingSlide, setIsDraggingSlide] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Interactive Live Preview simulator state
  const [previewServiceId, setPreviewServiceId] = useState<string>(
    DEFAULT_HERO_SECTION_CONFIG.services[0]?.id || "pcb-proto"
  );
  const [previewLength, setPreviewLength] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultLength
  );
  const [previewWidth, setPreviewWidth] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultWidth
  );
  const [previewUnit, setPreviewUnit] = useState<"mm" | "inch">(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultUnit
  );
  const [previewLayer, setPreviewLayer] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultLayer
  );
  const [previewQty, setPreviewQty] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultQty
  );
  const [previewThickness, setPreviewThickness] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultThickness
  );
  const [previewFinish, setPreviewFinish] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultFinish
  );
  const [previewColor, setPreviewColor] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.defaultColor
  );

  // Slide modal state
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [slideMode, setSlideMode] = useState<"create" | "edit">("create");
  const [slideDraft, setSlideDraft] = useState<SlideDraft>(emptySlideDraft());
  const [slideFile, setSlideFile] = useState<File | null>(null);
  const [slidePreview, setSlidePreview] = useState<string>("");
  const [slideSubmitting, setSlideSubmitting] = useState(false);

  // Comma-separated input mirrors
  const [qtyInput, setQtyInput] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.quantityOptions.join(", ")
  );
  const [thicknessInput, setThicknessInput] = useState(
    DEFAULT_HERO_SECTION_CONFIG.calculator.thicknessOptions.join(", ")
  );
  const [trustBadgesInput, setTrustBadgesInput] = useState(
    DEFAULT_HERO_SECTION_CONFIG.trustBadges.join(", ")
  );

  // Unsaved changes tracker
  const baselineRef = useRef<string>("");
  const savedConfigRef = useRef<HeroSectionConfig>(DEFAULT_HERO_SECTION_CONFIG);
  const [isDirty, setIsDirty] = useState(false);

  const resetPreviewInputs = (sourceCfg: HeroSectionConfig) => {
    const firstActive = sourceCfg.services.find((s) => s.enabled) || sourceCfg.services[0];
    if (firstActive) setPreviewServiceId(firstActive.id);
    setPreviewLength(sourceCfg.calculator.defaultLength);
    setPreviewWidth(sourceCfg.calculator.defaultWidth);
    setPreviewUnit(sourceCfg.calculator.defaultUnit);
    setPreviewLayer(sourceCfg.calculator.defaultLayer);
    setPreviewQty(sourceCfg.calculator.defaultQty);
    setPreviewThickness(sourceCfg.calculator.defaultThickness);
    setPreviewFinish(sourceCfg.calculator.defaultFinish);
    setPreviewColor(sourceCfg.calculator.defaultColor);
  };

  const snapshotState = (
    cfg: HeroSectionConfig,
    qty: string,
    thick: string,
    badges: string
  ) => JSON.stringify({ cfg, qty, thick, badges });

  const syncListInputs = (nextCfg: HeroSectionConfig) => {
    const qty = nextCfg.calculator.quantityOptions.join(", ");
    const thick = nextCfg.calculator.thicknessOptions.join(", ");
    const badges = nextCfg.trustBadges.join(", ");
    setQtyInput(qty);
    setThicknessInput(thick);
    setTrustBadgesInput(badges);
    return { qty, thick, badges };
  };

  const commitCleanState = (nextCfg: HeroSectionConfig) => {
    savedConfigRef.current = nextCfg;
    setConfig(nextCfg);
    const synced = syncListInputs(nextCfg);
    resetPreviewInputs(nextCfg);
    baselineRef.current = snapshotState(nextCfg, synced.qty, synced.thick, synced.badges);
    setIsDirty(false);
  };

  const handleDiscardChanges = () => {
    commitCleanState(savedConfigRef.current);
    toast.info("Unsaved edits discarded.");
  };

  useEffect(() => {
    if (!isSuperAdmin) {
      setLoading(false);
      return;
    }

    let active = true;
    HeroService.getSuperAdminHeroConfig()
      .then((data) => {
        if (active) commitCleanState(data);
      })
      .catch((error) => {
        toast.error(
          error instanceof Error ? error.message : "Failed to load Hero & Quote configuration."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuperAdmin]);

  useEffect(() => {
    if (loading || !baselineRef.current) return;
    const current = snapshotState(config, qtyInput, thicknessInput, trustBadgesInput);
    setIsDirty(current !== baselineRef.current);
  }, [config, qtyInput, thicknessInput, trustBadgesInput, loading]);

  // Live preview slider autoplay
  useEffect(() => {
    if (!previewAutoplay || config.slides.length <= 1 || loading) return;
    const timer = window.setInterval(() => {
      setPreviewSlideIdx((prev) => (prev + 1) % config.slides.length);
    }, Math.max(1500, config.autoplayDelayMs || 5000));
    return () => window.clearInterval(timer);
  }, [previewAutoplay, config.slides.length, config.autoplayDelayMs, loading]);

  const parsedQtyChips = useMemo(() => parseCsv(qtyInput), [qtyInput]);
  const parsedThicknessChips = useMemo(() => parseCsv(thicknessInput), [thicknessInput]);
  const parsedTrustBadges = useMemo(() => parseCsv(trustBadgesInput), [trustBadgesInput]);

  const enabledServices = useMemo(
    () => config.services.filter((svc) => svc.enabled),
    [config.services]
  );

  const safePreviewSlideIdx = previewSlideIdx < config.slides.length ? previewSlideIdx : 0;
  const previewSlide = config.slides[safePreviewSlideIdx] || config.slides[0];
  const previewActiveService =
    enabledServices.find((s) => s.id === previewServiceId) ||
    enabledServices[0] ||
    config.services[0];

  const handlePreviewPrevSlide = () => {
    if (config.slides.length <= 1) return;
    setPreviewSlideIdx((prev) => (prev - 1 + config.slides.length) % config.slides.length);
  };

  const handlePreviewNextSlide = () => {
    if (config.slides.length <= 1) return;
    setPreviewSlideIdx((prev) => (prev + 1) % config.slides.length);
  };

  const livePreviewPrice = useMemo(
    () =>
      calculateHeroPriceFromConfig(
        {
          serviceId: previewActiveService?.id || "pcb-proto",
          length: Number(previewLength) || 100,
          width: Number(previewWidth) || 100,
          unit: previewUnit,
          layerValue: previewLayer,
          qty: Number(previewQty) || 5,
          thickness: Number(previewThickness) || 1.6,
          surfaceFinishId: previewFinish,
        },
        {
          ...config,
          trustBadges: parsedTrustBadges.length > 0 ? parsedTrustBadges : config.trustBadges,
          calculator: {
            ...config.calculator,
            quantityOptions:
              parsedQtyChips.length > 0 ? parsedQtyChips : config.calculator.quantityOptions,
            thicknessOptions:
              parsedThicknessChips.length > 0
                ? parsedThicknessChips
                : config.calculator.thicknessOptions,
          },
        }
      ),
    [
      config,
      previewActiveService,
      previewLength,
      previewWidth,
      previewUnit,
      previewLayer,
      previewQty,
      previewThickness,
      previewFinish,
      parsedTrustBadges,
      parsedQtyChips,
      parsedThicknessChips,
    ]
  );

  const sampleEstimatedPrice = useMemo(
    () =>
      calculateHeroPriceFromConfig(
        {
          serviceId: previewActiveService?.id || "pcb-proto",
          length: Number(config.calculator.defaultLength) || 100,
          width: Number(config.calculator.defaultWidth) || 100,
          unit: config.calculator.defaultUnit,
          layerValue: config.calculator.defaultLayer,
          qty: Number(config.calculator.defaultQty) || 5,
          thickness: Number(config.calculator.defaultThickness) || 1.6,
          surfaceFinishId: config.calculator.defaultFinish,
        },
        config
      ),
    [config, previewActiveService]
  );

  const buildPayloadWithParsedLists = (): HeroSectionConfig => ({
    ...config,
    trustBadges: parsedTrustBadges.length > 0 ? parsedTrustBadges : config.trustBadges,
    calculator: {
      ...config.calculator,
      quantityOptions:
        parsedQtyChips.length > 0 ? parsedQtyChips : config.calculator.quantityOptions,
      thicknessOptions:
        parsedThicknessChips.length > 0
          ? parsedThicknessChips
          : config.calculator.thicknessOptions,
    },
  });

  const handleSaveAll = async () => {
    try {
      setSaving(true);
      const payload = buildPayloadWithParsedLists();
      const updated = await HeroService.updateSuperAdminHeroConfig(payload);
      commitCleanState(updated);
      setLastSavedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
      toast.success(
        "Hero slider & calculator configuration saved! Changes are live on the homepage."
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save configuration.");
    } finally {
      setSaving(false);
    }
  };

  // Ctrl+S / Cmd+S quick save shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (isDirty && !saving && !loading) {
          void handleSaveAll();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleReset = async () => {
    try {
      setSaving(true);
      const resetCfg = await HeroService.resetSuperAdminHeroConfig();
      commitCleanState(resetCfg);
      setPreviewSlideIdx(0);
      setResetDialogOpen(false);
      setLastSavedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
      toast.success("Hero & Quote Studio restored to default settings.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reset configuration.");
    } finally {
      setSaving(false);
    }
  };

  const isPromoApplied = useMemo(() => {
    if (!config.pricing.promoEnabled) return false;
    if ((previewActiveService?.id || "pcb-proto") !== "pcb-proto") return false;
    const numericLayers = Number(String(previewLayer).replace("+", "")) || 2;
    const l = Number(previewLength) || 100;
    const w = Number(previewWidth) || 100;
    const areaDm2 = previewUnit === "inch" ? (l * 25.4 * w * 25.4) / 10000 : (l * w) / 10000;
    const qty = Number(previewQty) || 5;
    const fin = previewFinish.toLowerCase();
    return (
      numericLayers <= 2 &&
      areaDm2 <= config.pricing.promoMaxAreaDm2 &&
      qty <= config.pricing.promoMaxQty &&
      !fin.includes("enig") &&
      !fin.includes("gold") &&
      !fin.includes("silver")
    );
  }, [
    config.pricing.promoEnabled,
    config.pricing.promoMaxAreaDm2,
    config.pricing.promoMaxQty,
    previewActiveService,
    previewLayer,
    previewLength,
    previewWidth,
    previewUnit,
    previewQty,
    previewFinish,
  ]);

  const openCreateSlideModal = () => {
    setSlideMode("create");
    setSlideDraft(emptySlideDraft());
    setSlideFile(null);
    setSlidePreview("");
    setSlideModalOpen(true);
  };

  const openEditSlideModal = (slide: HeroSlideItem) => {
    setSlideMode("edit");
    setSlideDraft({
      id: slide.id,
      label: slide.label,
      badge: slide.badge,
      title: slide.title,
      description: slide.description,
      specsText: slide.specs.join(", "),
      ctaLabel: slide.ctaLabel,
      ctaHref: slide.ctaHref,
      existingImageUrl: slide.imageUrl,
    });
    setSlideFile(null);
    setSlidePreview(resolveHeroImageUrl(slide.imageUrl));
    setSlideModalOpen(true);
  };

  const handleSlideImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a valid image file (PNG, JPG, WEBP).");
      return;
    }
    setSlideFile(file);
    setSlidePreview(URL.createObjectURL(file));
  };

  const handleSlideSubmit = async () => {
    if (!slideDraft.title.trim()) {
      toast.error("Slide title is required.");
      return;
    }
    if (slideMode === "create" && !slideFile) {
      toast.error("Please upload a hero background image.");
      return;
    }

    const specs = parseCsv(slideDraft.specsText);

    try {
      setSlideSubmitting(true);
      if (slideMode === "create" && slideFile) {
        const res = await HeroService.createHeroSlide(
          {
            label: slideDraft.label || slideDraft.title,
            badge: slideDraft.badge,
            title: slideDraft.title,
            description: slideDraft.description,
            specs,
            ctaLabel: slideDraft.ctaLabel,
            ctaHref: slideDraft.ctaHref,
          },
          slideFile
        );
        commitCleanState(res.config);
        setPreviewSlideIdx(res.config.slides.length - 1);
        toast.success("Hero background slide added!");
      } else {
        const res = await HeroService.updateHeroSlide(
          slideDraft.id,
          {
            label: slideDraft.label || slideDraft.title,
            badge: slideDraft.badge,
            title: slideDraft.title,
            description: slideDraft.description,
            specs,
            ctaLabel: slideDraft.ctaLabel,
            ctaHref: slideDraft.ctaHref,
          },
          slideFile
        );
        commitCleanState(res.config);
        toast.success("Hero slide updated!");
      }
      setSlideModalOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save slide.");
    } finally {
      setSlideSubmitting(false);
    }
  };

  const handleMoveSlide = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= config.slides.length) return;
    const nextSlides = [...config.slides];
    const [moved] = nextSlides.splice(index, 1);
    nextSlides.splice(targetIndex, 0, moved);
    const nextCfg = { ...config, slides: nextSlides };
    setConfig(nextCfg);
    setPreviewSlideIdx(targetIndex);
    try {
      const saved = await HeroService.updateSuperAdminHeroConfig(nextCfg);
      commitCleanState(saved);
      toast.success("Slide order updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not reorder slide.");
    }
  };

  const handleDeleteSlide = async (slideId: string) => {
    try {
      const nextCfg = await HeroService.deleteHeroSlide(slideId);
      commitCleanState(nextCfg);
      setPreviewSlideIdx(0);
      toast.success("Hero slide deleted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete slide.");
    }
  };

  if (!loading && !isSuperAdmin) {
    return (
      <div className="rounded-3xl border border-red-200 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/30 p-12 text-center space-y-3 shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400">
          <ShieldAlert className="size-7" />
        </span>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          Super Admin Access Required
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Only Super Admin accounts can customize the homepage hero background slider and instant
          quote calculator configuration.
        </p>
      </div>
    );
  }

  const tabs: {
    id: TabId;
    title: string;
    desc: string;
    badge: string;
    icon: typeof Sparkles;
  }[] = [
    {
      id: "slides",
      title: "Hero Slider",
      desc: "Background photos & copy",
      badge: `${config.slides.length} slides`,
      icon: Sparkles,
    },
    {
      id: "services",
      title: "Services & Prices",
      desc: "Tabs, promo & scaling",
      badge: `${enabledServices.length}/${config.services.length} active`,
      icon: Calculator,
    },
    {
      id: "options",
      title: "Specs & Finishes",
      desc: "Sizes, layers, colors",
      badge: `${config.calculator.layerOptions.length}L · ${config.calculator.colorOptions.length}C`,
      icon: Layers3,
    },
    {
      id: "labels",
      title: "Labels & Upload",
      desc: "Title, contact & CTAs",
      badge: "Copy & NDA",
      icon: Sliders,
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* ========================================================================= */}
      {/* EXECUTIVE GRADIENT STUDIO HEADER & KPI STRIP                              */}
      {/* ========================================================================= */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-slate-950 via-[#073b24] to-slate-900 p-6 sm:p-7 text-white shadow-xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #34d399 1px, transparent 1px), linear-gradient(to bottom, #34d399 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
                <ShieldCheck className="size-3.5" />
                Super Admin Exclusive Studio
              </span>
              {isDirty ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-[11px] font-bold text-amber-200">
                  <span className="size-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Unsaved Changes
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-200">
                  <Check className="size-3 text-emerald-400" />
                  {lastSavedAt ? `Saved ${lastSavedAt}` : "Synced with Homepage"}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Hero Slider &amp; Instant Quote Studio
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              Manage your right-side hero background slider images, left green service rail,
              dimensions, presets, colors, finishes, pricing formula, and every label shown on the
              homepage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-xl border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white gap-1.5 text-xs font-bold h-9 px-3.5"
            >
              <Link href="/" target="_blank">
                <ExternalLink className="size-3.5" />
                View Homepage
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setResetDialogOpen(true)}
              disabled={loading || saving}
              className="rounded-xl border-white/20 bg-white/5 text-slate-200 hover:bg-white/15 hover:text-white gap-1.5 text-xs font-bold h-9 px-3.5"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveAll}
              disabled={loading || saving}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 gap-1.5 text-xs font-black h-9 px-4 shadow-lg shadow-emerald-500/20"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              <span>{saving ? "Saving..." : "Save All Changes"}</span>
              {!saving && (
                <kbd className="hidden sm:inline-flex items-center rounded bg-slate-950/15 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide">
                  Ctrl+S
                </kbd>
              )}
            </Button>
          </div>
        </div>

        {/* 4 Studio KPI Pills */}
        <div className="relative z-10 mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-200/80">
              <ImagePlus className="size-3.5 text-emerald-400" />
              Background Slides
            </div>
            <p className="mt-1 text-xl font-black text-white">{config.slides.length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-200/80">
              <Calculator className="size-3.5 text-emerald-400" />
              Active Service Tabs
            </div>
            <p className="mt-1 text-xl font-black text-white">
              {enabledServices.length}
              <span className="text-xs font-semibold text-emerald-200/70">
                {" "}
                / {config.services.length}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-200/80">
              <DollarSign className="size-3.5 text-amber-400" />
              Default Est. Price
            </div>
            <p className="mt-1 text-xl font-black text-amber-300">
              ${sampleEstimatedPrice.toFixed(2)}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-200/80">
              <Gauge className="size-3.5 text-emerald-400" />
              Slider Autoplay
            </div>
            <p className="mt-1 text-xl font-black text-white">
              {(config.autoplayDelayMs / 1000).toFixed(1)}s
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4-CARD SEGMENTED STUDIO NAVIGATION                                        */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`group rounded-2xl border p-4 text-left transition-all flex items-start justify-between gap-2 ${
                active
                  ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35 ring-2 ring-emerald-500/20 shadow-sm"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1220] hover:border-emerald-400/60"
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                    active
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-emerald-500/15 group-hover:text-emerald-600"
                  }`}
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-xs sm:text-sm font-black truncate ${
                      active
                        ? "text-emerald-800 dark:text-emerald-300"
                        : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {tab.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {tab.desc}
                  </p>
                </div>
              </div>
              <span
                className={`hidden sm:inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  active
                    ? "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* LOADING SKELETON OR 2-COLUMN WORKSPACE                                    */}
      {/* ========================================================================= */}
      {loading ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="space-y-4">
            <div className="h-56 animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/60" />
            <div className="h-64 animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/60" />
          </div>
          <div className="h-[520px] animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/60" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px] items-start">
          {/* LEFT: TAB EDITOR PANELS */}
          <div className="space-y-6 min-w-0">
            {/* TAB 1: HERO BACKGROUND SLIDER */}
            {activeTab === "slides" && (
              <>
                <SectionCard
                  icon={ImagePlus}
                  title={`Right-Side Hero Background Slides (${config.slides.length})`}
                  description="Upload crisp factory or PCB photos. Click the eye icon to preview any slide live on the right."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      onClick={openCreateSlideModal}
                      className="gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl"
                    >
                      <Plus className="size-4" />
                      Add Slide
                    </Button>
                  }
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    {config.slides.map((slide, idx) => {
                      const isPreviewed = safePreviewSlideIdx === idx;
                      return (
                        <div
                          key={slide.id}
                          className={`group overflow-hidden rounded-2xl border transition-all flex flex-col justify-between bg-slate-50/70 dark:bg-slate-900/50 ${
                            isPreviewed
                              ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-md"
                              : "border-slate-200 dark:border-slate-800 hover:border-emerald-400/70"
                          }`}
                        >
                          <div className="relative aspect-[16/9] w-full bg-slate-950 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={resolveHeroImageUrl(slide.imageUrl)}
                              alt={slide.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-black text-white shadow-sm">
                                Slide 0{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => setPreviewSlideIdx(idx)}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md transition ${
                                  isPreviewed
                                    ? "bg-emerald-500 text-slate-950"
                                    : "bg-slate-950/75 text-white border border-white/20 hover:bg-emerald-600"
                                }`}
                              >
                                <Eye className="size-3" />
                                {isPreviewed ? "Previewing" : "Preview"}
                              </button>
                            </div>
                            <div className="absolute bottom-2.5 left-3 right-3 text-white">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                                {slide.label}
                              </p>
                              <h3 className="text-sm font-black truncate">{slide.title}</h3>
                            </div>
                          </div>

                          <div className="p-3 flex items-center justify-between gap-2 bg-white dark:bg-[#0b1220]">
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => handleMoveSlide(idx, -1)}
                                disabled={idx === 0}
                                title="Move Earlier"
                                className="h-8 w-8 p-0 rounded-lg"
                              >
                                <ArrowUp className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => handleMoveSlide(idx, 1)}
                                disabled={idx === config.slides.length - 1}
                                title="Move Later"
                                className="h-8 w-8 p-0 rounded-lg"
                              >
                                <ArrowDown className="size-3.5" />
                              </Button>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => openEditSlideModal(slide)}
                                className="gap-1 text-xs font-bold h-8 rounded-lg"
                              >
                                <Pencil className="size-3" />
                                Edit
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={config.slides.length <= 1}
                                onClick={() => handleDeleteSlide(slide.id)}
                                title="Delete slide"
                                className="h-8 w-8 p-0 rounded-lg"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Drag-and-Drop Add Slide Quick Tile */}
                    <button
                      type="button"
                      onClick={openCreateSlideModal}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingSlide(true);
                      }}
                      onDragLeave={() => setIsDraggingSlide(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingSlide(false);
                        const dropped = e.dataTransfer.files?.[0];
                        if (!dropped) return;
                        if (!dropped.type.startsWith("image/")) {
                          toast.error("Please drop a valid image file (PNG, JPG, WEBP).");
                          return;
                        }
                        setSlideMode("create");
                        setSlideDraft(emptySlideDraft());
                        setSlideFile(dropped);
                        setSlidePreview(URL.createObjectURL(dropped));
                        setSlideModalOpen(true);
                      }}
                      className={`min-h-[210px] rounded-2xl border-2 border-dashed transition flex flex-col items-center justify-center gap-2 p-6 text-center ${
                        isDraggingSlide
                          ? "border-emerald-500 bg-emerald-500/15 scale-[1.01] shadow-md"
                          : "border-emerald-400/50 bg-emerald-50/40 dark:bg-emerald-950/15 hover:border-emerald-500 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/30"
                      }`}
                    >
                      <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        <UploadCloud className="size-5" />
                      </span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">
                        {isDraggingSlide ? "Drop Image to Create Slide" : "Upload New Slide"}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Drag &amp; drop or click — PNG, JPG, WEBP (16:9 / wide)
                      </span>
                    </button>
                  </div>
                </SectionCard>

                <SectionCard
                  icon={Sliders}
                  title="Slider Speed & Trust Bar Settings"
                  description="Control autoplay interval and the compliance strip shown right beneath the hero banner."
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold">Status Eyebrow</Label>
                      <Input
                        value={config.eyebrow}
                        onChange={(e) => setConfig({ ...config, eyebrow: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold">Autoplay Interval (ms)</Label>
                      <Input
                        type="number"
                        min="1500"
                        step="500"
                        value={config.autoplayDelayMs}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            autoplayDelayMs: Math.max(1500, Number(e.target.value) || 5000),
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-xs font-bold">
                        Certification Badges (comma-separated)
                      </Label>
                      <Input
                        value={trustBadgesInput}
                        onChange={(e) => setTrustBadgesInput(e.target.value)}
                      />
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {parsedTrustBadges.map((b) => (
                          <span
                            key={b}
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                          >
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-xs font-bold">NDA Confidentiality Label</Label>
                      <Input
                        value={config.ndaLabel}
                        onChange={(e) => setConfig({ ...config, ndaLabel: e.target.value })}
                      />
                    </div>
                  </div>
                </SectionCard>
              </>
            )}

            {/* TAB 2: SERVICES & PRICING ENGINE */}
            {activeTab === "services" && (
              <>
                <SectionCard
                  icon={Calculator}
                  title={`Left Rail Service Tabs (${config.services.length})`}
                  description="Add, rename, toggle visibility, set base prices, or remove any service tab on the left green rail."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        setConfig({
                          ...config,
                          services: [
                            ...config.services,
                            {
                              id: `service-${Date.now().toString().slice(-4)}`,
                              name: "Custom Service",
                              tag: "From $10.00",
                              desc: "Custom manufacturing service",
                              basePrice: 10,
                              enabled: true,
                            },
                          ],
                        })
                      }
                      className="gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl"
                    >
                      <Plus className="size-3.5" />
                      Add Service
                    </Button>
                  }
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    {config.services.map((svc, idx) => (
                      <div
                        key={svc.id}
                        className={`rounded-2xl border border-l-4 p-4 space-y-3 transition ${
                          svc.enabled
                            ? "border-slate-200 dark:border-slate-800 border-l-emerald-500 bg-white dark:bg-slate-900/60"
                            : "border-slate-200 dark:border-slate-800 border-l-slate-300 dark:border-l-slate-700 bg-slate-50/70 dark:bg-slate-900/30 opacity-75"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 truncate">
                            {svc.id}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...config.services];
                                next[idx] = { ...svc, enabled: !svc.enabled };
                                setConfig({ ...config, services: next });
                              }}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-black transition ${
                                svc.enabled
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                                  : "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                              }`}
                            >
                              {svc.enabled ? "Active" : "Hidden"}
                            </button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={config.services.length <= 1}
                              onClick={() => {
                                const next = config.services.filter((_, i) => i !== idx);
                                setConfig({ ...config, services: next });
                              }}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 h-7 w-7 p-0 rounded-lg"
                              title="Delete service"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label className="text-[11px] font-bold">Tab Title</Label>
                            <Input
                              value={svc.name}
                              onChange={(e) => {
                                const next = [...config.services];
                                next[idx] = { ...svc, name: e.target.value };
                                setConfig({ ...config, services: next });
                              }}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-bold">Subtitle / Price Tag</Label>
                            <Input
                              value={svc.tag}
                              onChange={(e) => {
                                const next = [...config.services];
                                next[idx] = { ...svc, tag: e.target.value };
                                setConfig({ ...config, services: next });
                              }}
                            />
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                          <div className="space-y-1">
                            <Label className="text-[11px] font-bold">Base Price</Label>
                            <div className="relative">
                              <span className="pointer-events-none absolute left-2.5 top-2.5 text-xs font-bold text-slate-400">
                                $
                              </span>
                              <Input
                                type="number"
                                min="0"
                                step="0.5"
                                value={svc.basePrice}
                                className="pl-6 font-mono font-bold"
                                onChange={(e) => {
                                  const next = [...config.services];
                                  next[idx] = {
                                    ...svc,
                                    basePrice: Math.max(0, Number(e.target.value) || 0),
                                  };
                                  setConfig({ ...config, services: next });
                                }}
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-bold">Description</Label>
                            <Input
                              value={svc.desc}
                              onChange={(e) => {
                                const next = [...config.services];
                                next[idx] = { ...svc, desc: e.target.value };
                                setConfig({ ...config, services: next });
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard
                  icon={DollarSign}
                  title="Promo Pricing & Scaling Formula"
                  description="Control the promotional flat rate thresholds and per-area / quantity surcharges."
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          pricing: {
                            ...config.pricing,
                            promoEnabled: !config.pricing.promoEnabled,
                          },
                        })
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-black transition border ${
                        config.pricing.promoEnabled
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      {config.pricing.promoEnabled ? "Promo Rate: ON" : "Promo Rate: OFF"}
                    </button>
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Promo Flat Price ($)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.5"
                        className="font-mono font-bold"
                        value={config.pricing.promoPrice}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            pricing: {
                              ...config.pricing,
                              promoPrice: Math.max(0, Number(e.target.value) || 0),
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Promo Max Qty (pcs)</Label>
                      <Input
                        type="number"
                        min="1"
                        className="font-mono font-bold"
                        value={config.pricing.promoMaxQty}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            pricing: {
                              ...config.pricing,
                              promoMaxQty: Math.max(1, Number(e.target.value) || 1),
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Promo Max Area (dm²)</Label>
                      <Input
                        type="number"
                        min="0.1"
                        step="0.05"
                        className="font-mono font-bold"
                        value={config.pricing.promoMaxAreaDm2}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            pricing: {
                              ...config.pricing,
                              promoMaxAreaDm2: Math.max(0.1, Number(e.target.value) || 1),
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Min Order Floor ($)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.5"
                        className="font-mono font-bold"
                        value={config.pricing.minOrderPrice}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            pricing: {
                              ...config.pricing,
                              minOrderPrice: Math.max(0, Number(e.target.value) || 0),
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Area Rate ($/dm²/L)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.25"
                        className="font-mono font-bold"
                        value={config.pricing.scaling.areaRatePerDm2PerLayer}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            pricing: {
                              ...config.pricing,
                              scaling: {
                                ...config.pricing.scaling,
                                areaRatePerDm2PerLayer: Math.max(0, Number(e.target.value) || 0),
                              },
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Qty Base Unit ($)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.05"
                        className="font-mono font-bold"
                        value={config.pricing.scaling.qtyBaseUnitFee}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            pricing: {
                              ...config.pricing,
                              scaling: {
                                ...config.pricing.scaling,
                                qtyBaseUnitFee: Math.max(0, Number(e.target.value) || 0),
                              },
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Qty Per Layer ($)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.05"
                        className="font-mono font-bold"
                        value={config.pricing.scaling.qtyPerLayerFee}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            pricing: {
                              ...config.pricing,
                              scaling: {
                                ...config.pricing.scaling,
                                qtyPerLayerFee: Math.max(0, Number(e.target.value) || 0),
                              },
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Thickness &gt;1.6mm ($)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.5"
                        className="font-mono font-bold"
                        value={config.pricing.scaling.thicknessOver16Fee}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            pricing: {
                              ...config.pricing,
                              scaling: {
                                ...config.pricing.scaling,
                                thicknessOver16Fee: Math.max(0, Number(e.target.value) || 0),
                              },
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </SectionCard>
              </>
            )}

            {/* TAB 3: DIMENSIONS, LAYERS, QTY, THICKNESS, COLORS, FINISHES */}
            {activeTab === "options" && (
              <>
                <SectionCard
                  icon={Ruler}
                  title="Dimensions & Presets (L × W)"
                  description="Edit field labels, placeholders, default size, unit, and quick preset buttons."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setConfig({
                          ...config,
                          calculator: {
                            ...config.calculator,
                            presets: [
                              ...config.calculator.presets,
                              { label: "150×150", length: "150", width: "150" },
                            ],
                          },
                        })
                      }
                      className="gap-1 text-xs font-bold rounded-xl"
                    >
                      <Plus className="size-3.5" /> Add Preset
                    </Button>
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Dimensions Label</Label>
                      <Input
                        value={config.calculator.dimensionsLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, dimensionsLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Sub Label</Label>
                      <Input
                        value={config.calculator.dimensionsSubLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: {
                              ...config.calculator,
                              dimensionsSubLabel: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Default Length</Label>
                      <Input
                        value={config.calculator.defaultLength}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, defaultLength: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Default Width</Label>
                      <Input
                        value={config.calculator.defaultWidth}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, defaultWidth: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Default Unit</Label>
                      <select
                        value={config.calculator.defaultUnit}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: {
                              ...config.calculator,
                              defaultUnit: e.target.value === "inch" ? "inch" : "mm",
                            },
                          })
                        }
                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs font-bold"
                      >
                        <option value="mm">MM</option>
                        <option value="inch">INCH</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Presets Prefix</Label>
                      <Input
                        value={config.calculator.presetsLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, presetsLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Length Placeholder</Label>
                      <Input
                        value={config.calculator.lengthPlaceholder}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, lengthPlaceholder: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Width Placeholder</Label>
                      <Input
                        value={config.calculator.widthPlaceholder}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, widthPlaceholder: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 pt-1">
                    {config.calculator.presets.map((preset, idx) => (
                      <div
                        key={`${preset.label}-${idx}`}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50/70 dark:bg-slate-900/50"
                      >
                        <Input
                          value={preset.length}
                          placeholder="L"
                          className="h-8 text-center font-mono text-xs font-bold"
                          onChange={(e) => {
                            const next = [...config.calculator.presets];
                            next[idx] = {
                              ...preset,
                              length: e.target.value,
                              label: `${e.target.value}×${preset.width}`,
                            };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, presets: next },
                            });
                          }}
                        />
                        <span className="text-xs font-black text-slate-400">×</span>
                        <Input
                          value={preset.width}
                          placeholder="W"
                          className="h-8 text-center font-mono text-xs font-bold"
                          onChange={(e) => {
                            const next = [...config.calculator.presets];
                            next[idx] = {
                              ...preset,
                              width: e.target.value,
                              label: `${preset.length}×${e.target.value}`,
                            };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, presets: next },
                            });
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={config.calculator.presets.length <= 1}
                          onClick={() => {
                            const next = config.calculator.presets.filter((_, i) => i !== idx);
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, presets: next },
                            });
                          }}
                          className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard
                  icon={Layers3}
                  title="Layers, Quantity & Board Thickness"
                  description="Manage dropdown options, unit labels, and per-layer base pricing."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setConfig({
                          ...config,
                          calculator: {
                            ...config.calculator,
                            layerOptions: [
                              ...config.calculator.layerOptions,
                              { value: "10", label: "10L", tag: "Enterprise", price: 145 },
                            ],
                          },
                        })
                      }
                      className="gap-1 text-xs font-bold rounded-xl"
                    >
                      <Plus className="size-3.5" /> Add Layer
                    </Button>
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Layers Field Label</Label>
                      <Input
                        value={config.calculator.layersLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, layersLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Layer Unit Label</Label>
                      <Input
                        value={config.calculator.layerUnitLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, layerUnitLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Default Layer Value</Label>
                      <Input
                        value={config.calculator.defaultLayer}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, defaultLayer: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Layer Table Header */}
                  <div className="space-y-2">
                    <div className="hidden sm:grid sm:grid-cols-[1fr_1fr_1fr_110px_36px] gap-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <span>Value</span>
                      <span>Short Label</span>
                      <span>Tag</span>
                      <span>Base Price ($)</span>
                      <span />
                    </div>
                    {config.calculator.layerOptions.map((layer, idx) => (
                      <div
                        key={`${layer.value}-${idx}`}
                        className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_110px_36px] items-center rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50/70 dark:bg-slate-900/50"
                      >
                        <Input
                          value={layer.value}
                          className="h-8 text-xs font-mono font-bold"
                          onChange={(e) => {
                            const next = [...config.calculator.layerOptions];
                            next[idx] = { ...layer, value: e.target.value };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, layerOptions: next },
                            });
                          }}
                        />
                        <Input
                          value={layer.label}
                          className="h-8 text-xs font-bold"
                          onChange={(e) => {
                            const next = [...config.calculator.layerOptions];
                            next[idx] = { ...layer, label: e.target.value };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, layerOptions: next },
                            });
                          }}
                        />
                        <Input
                          value={layer.tag}
                          className="h-8 text-xs"
                          onChange={(e) => {
                            const next = [...config.calculator.layerOptions];
                            next[idx] = { ...layer, tag: e.target.value };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, layerOptions: next },
                            });
                          }}
                        />
                        <Input
                          type="number"
                          min="0"
                          step="0.5"
                          value={layer.price}
                          className="h-8 text-xs font-mono font-bold"
                          onChange={(e) => {
                            const next = [...config.calculator.layerOptions];
                            next[idx] = {
                              ...layer,
                              price: Math.max(0, Number(e.target.value) || 0),
                            };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, layerOptions: next },
                            });
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={config.calculator.layerOptions.length <= 1}
                          onClick={() => {
                            const next = config.calculator.layerOptions.filter((_, i) => i !== idx);
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, layerOptions: next },
                            });
                          }}
                          className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Quantity & Thickness Grid */}
                  <div className="grid gap-5 md:grid-cols-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="space-y-1">
                          <Label className="text-[11px] font-bold">Qty Label</Label>
                          <Input
                            value={config.calculator.quantityLabel}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                calculator: { ...config.calculator, quantityLabel: e.target.value },
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] font-bold">Unit</Label>
                          <Input
                            value={config.calculator.qtyUnitLabel}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                calculator: { ...config.calculator, qtyUnitLabel: e.target.value },
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] font-bold">Default</Label>
                          <Input
                            value={config.calculator.defaultQty}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                calculator: { ...config.calculator, defaultQty: e.target.value },
                              })
                            }
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] font-bold">
                          Quantities (comma-separated)
                        </Label>
                        <Input
                          value={qtyInput}
                          onChange={(e) => setQtyInput(e.target.value)}
                          placeholder="5, 10, 20, 50, 100, 200"
                        />
                        <div className="flex flex-wrap gap-1 pt-1">
                          {parsedQtyChips.map((chip) => (
                            <span
                              key={chip}
                              className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300"
                            >
                              {chip} {config.calculator.qtyUnitLabel}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="space-y-1">
                          <Label className="text-[11px] font-bold">Thick Label</Label>
                          <Input
                            value={config.calculator.thicknessLabel}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                calculator: {
                                  ...config.calculator,
                                  thicknessLabel: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] font-bold">Unit</Label>
                          <Input
                            value={config.calculator.thicknessUnitLabel}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                calculator: {
                                  ...config.calculator,
                                  thicknessUnitLabel: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] font-bold">Default</Label>
                          <Input
                            value={config.calculator.defaultThickness}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                calculator: {
                                  ...config.calculator,
                                  defaultThickness: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] font-bold">
                          Thickness Options (comma-separated)
                        </Label>
                        <Input
                          value={thicknessInput}
                          onChange={(e) => setThicknessInput(e.target.value)}
                          placeholder="0.8, 1.0, 1.2, 1.6, 2.0"
                        />
                        <div className="flex flex-wrap gap-1 pt-1">
                          {parsedThicknessChips.map((chip) => (
                            <span
                              key={chip}
                              className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300"
                            >
                              {chip} {config.calculator.thicknessUnitLabel}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard
                  icon={Palette}
                  title="Solder Mask Color Swatches"
                  description="Pick hex colors and labels for the visual solder mask dots."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setConfig({
                          ...config,
                          calculator: {
                            ...config.calculator,
                            colorOptions: [
                              ...config.calculator.colorOptions,
                              { name: "Purple", label: "Royal Purple", hex: "#7c3aed" },
                            ],
                          },
                        })
                      }
                      className="gap-1 text-xs font-bold rounded-xl"
                    >
                      <Plus className="size-3.5" /> Add Color
                    </Button>
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Solder Mask Label</Label>
                      <Input
                        value={config.calculator.colorLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, colorLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Default Color Name</Label>
                      <Input
                        value={config.calculator.defaultColor}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, defaultColor: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {config.calculator.colorOptions.map((c, idx) => (
                      <div
                        key={`${c.name}-${idx}`}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50/70 dark:bg-slate-900/50"
                      >
                        <label
                          className="relative size-8 shrink-0 rounded-full border border-black/15 shadow-xs cursor-pointer overflow-hidden"
                          style={{ backgroundColor: c.hex }}
                          title={`Change hex color (${c.hex})`}
                        >
                          <input
                            type="color"
                            value={c.hex}
                            onChange={(e) => {
                              const next = [...config.calculator.colorOptions];
                              next[idx] = { ...c, hex: e.target.value };
                              setConfig({
                                ...config,
                                calculator: { ...config.calculator, colorOptions: next },
                              });
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </label>
                        <Input
                          value={c.name}
                          className="h-8 text-xs font-bold"
                          placeholder="Color Name"
                          onChange={(e) => {
                            const next = [...config.calculator.colorOptions];
                            next[idx] = { ...c, name: e.target.value, label: e.target.value };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, colorOptions: next },
                            });
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={config.calculator.colorOptions.length <= 1}
                          onClick={() => {
                            const next = config.calculator.colorOptions.filter((_, i) => i !== idx);
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, colorOptions: next },
                            });
                          }}
                          className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard
                  icon={Zap}
                  title="Surface Finish Options & Fees"
                  description="Configure available finishes, descriptions, and extra fees."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setConfig({
                          ...config,
                          calculator: {
                            ...config.calculator,
                            finishOptions: [
                              ...config.calculator.finishOptions,
                              {
                                id: `OSP-${Date.now().toString().slice(-3)}`,
                                label: "OSP",
                                desc: "Organic flat surface finish",
                                fee: 0,
                              },
                            ],
                          },
                        })
                      }
                      className="gap-1 text-xs font-bold rounded-xl"
                    >
                      <Plus className="size-3.5" /> Add Finish
                    </Button>
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Surface Finish Label</Label>
                      <Input
                        value={config.calculator.finishLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, finishLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Compliance Tooltip</Label>
                      <Input
                        value={config.calculator.finishComplianceLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: {
                              ...config.calculator,
                              finishComplianceLabel: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Default Finish ID</Label>
                      <Input
                        value={config.calculator.defaultFinish}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, defaultFinish: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="hidden sm:grid sm:grid-cols-[110px_1fr_1fr_100px_36px] gap-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <span>ID</span>
                      <span>Label</span>
                      <span>Description</span>
                      <span>Fee ($)</span>
                      <span />
                    </div>
                    {config.calculator.finishOptions.map((fin, idx) => (
                      <div
                        key={`${fin.id}-${idx}`}
                        className="grid gap-2 sm:grid-cols-[110px_1fr_1fr_100px_36px] items-center rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50/70 dark:bg-slate-900/50"
                      >
                        <Input
                          value={fin.id}
                          className="h-8 text-xs font-mono font-bold"
                          onChange={(e) => {
                            const next = [...config.calculator.finishOptions];
                            next[idx] = { ...fin, id: e.target.value };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, finishOptions: next },
                            });
                          }}
                        />
                        <Input
                          value={fin.label}
                          className="h-8 text-xs font-bold"
                          onChange={(e) => {
                            const next = [...config.calculator.finishOptions];
                            next[idx] = { ...fin, label: e.target.value };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, finishOptions: next },
                            });
                          }}
                        />
                        <Input
                          value={fin.desc}
                          className="h-8 text-xs"
                          onChange={(e) => {
                            const next = [...config.calculator.finishOptions];
                            next[idx] = { ...fin, desc: e.target.value };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, finishOptions: next },
                            });
                          }}
                        />
                        <Input
                          type="number"
                          min="0"
                          step="0.5"
                          value={fin.fee}
                          className="h-8 text-xs font-mono font-bold"
                          onChange={(e) => {
                            const next = [...config.calculator.finishOptions];
                            next[idx] = {
                              ...fin,
                              fee: Math.max(0, Number(e.target.value) || 0),
                            };
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, finishOptions: next },
                            });
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={config.calculator.finishOptions.length <= 1}
                          onClick={() => {
                            const next = config.calculator.finishOptions.filter(
                              (_, i) => i !== idx
                            );
                            setConfig({
                              ...config,
                              calculator: { ...config.calculator, finishOptions: next },
                            });
                          }}
                          className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </>
            )}

            {/* TAB 4: CONTACT, GERBER & SUMMARY LABELS */}
            {activeTab === "labels" && (
              <>
                <SectionCard
                  icon={Mail}
                  title="Contact Input Labels & Placeholders"
                  description="Customize the Work Email and Phone Number fields inside the quote widget."
                >
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Work Email Label</Label>
                      <Input
                        value={config.calculator.emailLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, emailLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Work Email Hint</Label>
                      <Input
                        value={config.calculator.emailHint}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, emailHint: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Work Email Placeholder</Label>
                      <Input
                        value={config.calculator.emailPlaceholder}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, emailPlaceholder: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Phone Number Label</Label>
                      <Input
                        value={config.calculator.phoneLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, phoneLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Phone Hint</Label>
                      <Input
                        value={config.calculator.phoneHint}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, phoneHint: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Phone Placeholder</Label>
                      <Input
                        value={config.calculator.phonePlaceholder}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, phonePlaceholder: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard
                  icon={FileUp}
                  title="Gerber Upload Dropzone & Limits"
                  description="Edit the upload prompt, NDA notice, empty file label, and max file size."
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Dropzone Headline</Label>
                      <Input
                        value={config.calculator.gerberTitle}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, gerberTitle: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">NDA Subtitle</Label>
                      <Input
                        value={config.calculator.gerberSubtitle}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, gerberSubtitle: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Empty File Text</Label>
                      <Input
                        value={config.calculator.gerberEmptyText}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, gerberEmptyText: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Max File Size (MB)</Label>
                      <Input
                        type="number"
                        min="1"
                        className="font-mono font-bold"
                        value={config.calculator.maxFileSizeMb}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: {
                              ...config.calculator,
                              maxFileSizeMb: Math.max(1, Number(e.target.value) || 50),
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard
                  icon={Clock}
                  title="Widget Title, Summary & CTA Buttons"
                  description="Control the Instant Quote heading, build/DFM notices, and action button text."
                >
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Widget Title</Label>
                      <Input
                        value={config.calculator.widgetTitle}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, widgetTitle: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Est. Price Label</Label>
                      <Input
                        value={config.calculator.estPriceLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, estPriceLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Build Prefix</Label>
                      <Input
                        value={config.calculator.buildLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, buildLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Build Time Value</Label>
                      <Input
                        value={config.calculator.buildTimeValue}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, buildTimeValue: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">DFM Prefix</Label>
                      <Input
                        value={config.calculator.dfmLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, dfmLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">DFM Value</Label>
                      <Input
                        value={config.calculator.dfmValue}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, dfmValue: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">Quote Button Text</Label>
                      <Input
                        value={config.calculator.quoteBtnLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, quoteBtnLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-bold">DFM Button Text</Label>
                      <Input
                        value={config.calculator.dfmBtnLabel}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            calculator: { ...config.calculator, dfmBtnLabel: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                </SectionCard>
              </>
            )}
          </div>

          {/* ===================================================================== */}
          {/* RIGHT: STICKY INTERACTIVE LIVE HERO & QUOTE PREVIEW PANEL             */}
          {/* ===================================================================== */}
          <aside className="xl:sticky xl:top-24 space-y-4">
            <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1220] shadow-lg">
              {/* Browser Chrome Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 bg-slate-100/90 dark:bg-slate-900/90">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                    <span className="size-2.5 rounded-full bg-rose-400/90" />
                    <span className="size-2.5 rounded-full bg-amber-400/90" />
                    <span className="size-2.5 rounded-full bg-emerald-400/90" />
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[10.5px] font-bold text-slate-600 dark:text-slate-300 truncate">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span className="font-mono truncate">ftpcb.com</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {/* Viewport Switcher */}
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewViewport("desktop")}
                      title="Desktop preview"
                      className={`flex size-6 items-center justify-center rounded-md transition ${
                        previewViewport === "desktop"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Monitor className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewViewport("mobile")}
                      title="Mobile preview"
                      className={`flex size-6 items-center justify-center rounded-md transition ${
                        previewViewport === "mobile"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Smartphone className="size-3.5" />
                    </button>
                  </div>

                  {/* Play / Pause Autoplay */}
                  <button
                    type="button"
                    onClick={() => setPreviewAutoplay((v) => !v)}
                    title={previewAutoplay ? "Pause slider autoplay" : "Play slider autoplay"}
                    className="flex size-7 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 transition"
                  >
                    {previewAutoplay ? (
                      <Pause className="size-3.5" />
                    ) : (
                      <Play className="size-3.5" />
                    )}
                  </button>

                  {/* Reset Simulator Inputs */}
                  <button
                    type="button"
                    onClick={() => {
                      resetPreviewInputs(config);
                      toast.info("Preview test values reset to defaults.");
                    }}
                    title="Reset preview inputs"
                    className="flex size-7 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 transition"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>

                  {/* Expand Full Preview Modal */}
                  <button
                    type="button"
                    onClick={() => setExpandedPreviewOpen(true)}
                    title="Open full-width preview"
                    className="flex size-7 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition"
                  >
                    <Maximize2 className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Viewport Frame Container */}
              <div className="p-3 bg-slate-100/70 dark:bg-slate-950/60">
                <div
                  className={`mx-auto overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1220] shadow-sm transition-all duration-300 ${
                    previewViewport === "mobile" ? "max-w-[290px] ring-4 ring-slate-900/10 dark:ring-white/10" : "w-full"
                  }`}
                >
                  {/* Split-Diagonal Hero Slider Visual */}
                  <div
                    className={`relative w-full bg-[#066a2e] overflow-hidden ${
                      previewViewport === "mobile" ? "h-28" : "h-32"
                    }`}
                  >
                    {previewSlide && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={previewSlide.id}
                        src={resolveHeroImageUrl(previewSlide.imageUrl)}
                        alt={previewSlide.title}
                        className={`absolute inset-y-0 right-0 h-full object-cover transition-opacity duration-500 ${
                          previewViewport === "mobile" ? "w-full" : "w-[58%]"
                        }`}
                      />
                    )}
                    {previewViewport === "desktop" && (
                      <>
                        <div
                          className="absolute inset-y-0 left-0 w-[59%] bg-[#00a64b]/90"
                          style={{ clipPath: "polygon(90% 0, 100% 0, 86% 100%, 76% 100%)" }}
                        />
                        <div
                          className="absolute inset-y-0 left-0 w-[58%] bg-gradient-to-br from-[#05632a] via-[#067532] to-[#045724]"
                          style={{ clipPath: "polygon(0 0, 100% 0, 86% 100%, 0 100%)" }}
                        >
                          <div
                            className="h-full w-full"
                            style={{
                              backgroundImage:
                                "radial-gradient(circle, rgba(255,255,255,0.12) 4px, transparent 5px)",
                              backgroundSize: "18px 18px",
                            }}
                          />
                        </div>
                        <div className="absolute left-3 top-3 max-w-[130px] text-white">
                          <p className="text-[9px] font-bold uppercase text-emerald-200">
                            Slide 0{safePreviewSlideIdx + 1} / 0{config.slides.length}
                          </p>
                          <p className="text-xs font-black leading-tight line-clamp-2 mt-0.5">
                            {previewSlide?.title || "Hero Slide"}
                          </p>
                        </div>
                      </>
                    )}

                    {/* Prev / Next Mini Arrows */}
                    {config.slides.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={handlePreviewPrevSlide}
                          aria-label="Previous preview slide"
                          className="absolute left-1.5 top-1/2 -translate-y-1/2 z-10 flex size-6 items-center justify-center rounded-full bg-black/40 text-white hover:bg-[#009944] transition"
                        >
                          <ChevronLeft className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handlePreviewNextSlide}
                          aria-label="Next preview slide"
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 flex size-6 items-center justify-center rounded-full bg-black/40 text-white hover:bg-[#009944] transition"
                        >
                          <ChevronRight className="size-3.5" />
                        </button>
                      </>
                    )}

                    {/* Horizontal Bar Pagination */}
                    <div
                      className={`absolute bottom-2 flex items-center gap-1 z-10 ${
                        previewViewport === "mobile"
                          ? "left-1/2 -translate-x-1/2"
                          : "right-3"
                      }`}
                    >
                      {config.slides.map((s, idx) => (
                        <button
                          key={s.id || idx}
                          type="button"
                          onClick={() => setPreviewSlideIdx(idx)}
                          aria-label={`Preview slide ${idx + 1}`}
                          className={`h-1.5 rounded-sm transition-all ${
                            safePreviewSlideIdx === idx ? "w-5 bg-[#009944]" : "w-2.5 bg-white/85"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Interactive Quote Widget Simulator */}
                  <div className={previewViewport === "mobile" ? "flex flex-col" : "flex"}>
                    {/* Green Service Rail */}
                    <div
                      className={`bg-[#009944] text-white text-[9px] ${
                        previewViewport === "mobile"
                          ? "grid grid-cols-2"
                          : "w-[98px] shrink-0 flex flex-col justify-between"
                      }`}
                    >
                      <div className={previewViewport === "mobile" ? "contents" : ""}>
                        {enabledServices.map((svc) => {
                          const isSelected = svc.id === previewActiveService?.id;
                          return (
                            <button
                              key={svc.id}
                              type="button"
                              onClick={() => setPreviewServiceId(svc.id)}
                              className={`px-2 py-2 border-b border-white/15 text-left truncate transition ${
                                isSelected
                                  ? "bg-white text-slate-900 font-black border-l-2 border-l-[#f58220]"
                                  : "font-semibold text-white/95 hover:bg-white/10"
                              }`}
                            >
                              <span className="block truncate">{svc.name}</span>
                              <span
                                className={`block text-[8px] truncate ${
                                  isSelected ? "text-[#f58220]" : "text-emerald-100/85"
                                }`}
                              >
                                {svc.tag}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {previewViewport === "desktop" && (
                        <div className="p-2 bg-[#00863b] text-[8.5px] leading-tight text-emerald-50 space-y-0.5">
                          <div className="truncate font-bold">{config.calculator.dfmValue}</div>
                          <div className="truncate opacity-90">
                            {config.calculator.buildTimeValue}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Interactive Form */}
                    <div className="flex-1 bg-[#f4f6f9] dark:bg-slate-900 p-2.5 space-y-2 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0">
                          <p className="text-xs font-black text-[#009944] truncate">
                            {config.calculator.widgetTitle}
                          </p>
                          <p className="text-[8.5px] text-slate-500 truncate">
                            {previewActiveService?.desc}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[8px] text-slate-500 leading-none">
                            {config.calculator.estPriceLabel}
                          </p>
                          <p className="text-sm font-black text-[#f58220] leading-tight">
                            ${livePreviewPrice.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* Dimensions & Unit */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[8.5px] font-bold text-slate-600 dark:text-slate-300">
                          <span className="truncate">{config.calculator.dimensionsLabel}</span>
                          <div className="inline-flex rounded border border-slate-300 dark:border-slate-700 overflow-hidden text-[8px]">
                            <button
                              type="button"
                              onClick={() => setPreviewUnit("mm")}
                              className={`px-1 ${
                                previewUnit === "mm"
                                  ? "bg-[#009944] text-white"
                                  : "bg-white dark:bg-slate-800"
                              }`}
                            >
                              MM
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewUnit("inch")}
                              className={`px-1 ${
                                previewUnit === "inch"
                                  ? "bg-[#009944] text-white"
                                  : "bg-white dark:bg-slate-800"
                              }`}
                            >
                              IN
                            </button>
                          </div>
                        </div>
                        <div className="flex h-6 items-center overflow-hidden rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[9px]">
                          <input
                            type="number"
                            value={previewLength}
                            onChange={(e) => setPreviewLength(e.target.value)}
                            className="h-full w-full min-w-0 bg-transparent px-1.5 outline-none font-mono"
                          />
                          <span className="px-1 text-slate-400">×</span>
                          <input
                            type="number"
                            value={previewWidth}
                            onChange={(e) => setPreviewWidth(e.target.value)}
                            className="h-full w-full min-w-0 bg-transparent px-1.5 outline-none font-mono"
                          />
                          <span className="px-1.5 text-[8px] font-bold text-slate-400 border-l border-slate-200 dark:border-slate-700">
                            {previewUnit}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {config.calculator.presets.map((p) => (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => {
                                setPreviewUnit("mm");
                                setPreviewLength(p.length);
                                setPreviewWidth(p.width);
                              }}
                              className={`rounded border px-1 py-0.5 text-[8px] font-bold transition ${
                                previewUnit === "mm" &&
                                previewLength === p.length &&
                                previewWidth === p.width
                                  ? "border-[#009944] bg-emerald-50 text-[#009944]"
                                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500"
                              }`}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Qty / Layer / Thickness / Finish Selectors */}
                      <div className="grid grid-cols-2 gap-1 text-[8.5px]">
                        <select
                          value={previewQty}
                          onChange={(e) => setPreviewQty(e.target.value)}
                          className="h-6 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1 outline-none"
                        >
                          {(parsedQtyChips.length > 0
                            ? parsedQtyChips
                            : config.calculator.quantityOptions
                          ).map((q) => (
                            <option key={q} value={q}>
                              {q} {config.calculator.qtyUnitLabel}
                            </option>
                          ))}
                        </select>
                        <select
                          value={previewLayer}
                          onChange={(e) => setPreviewLayer(e.target.value)}
                          className="h-6 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1 outline-none"
                        >
                          {config.calculator.layerOptions.map((l) => (
                            <option key={l.value} value={l.value}>
                              {l.value} {config.calculator.layerUnitLabel}
                            </option>
                          ))}
                        </select>
                        <select
                          value={previewThickness}
                          onChange={(e) => setPreviewThickness(e.target.value)}
                          className="h-6 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1 outline-none"
                        >
                          {(parsedThicknessChips.length > 0
                            ? parsedThicknessChips
                            : config.calculator.thicknessOptions
                          ).map((t) => (
                            <option key={t} value={t}>
                              {t} {config.calculator.thicknessUnitLabel}
                            </option>
                          ))}
                        </select>
                        <select
                          value={previewFinish}
                          onChange={(e) => setPreviewFinish(e.target.value)}
                          className="h-6 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1 outline-none"
                        >
                          {config.calculator.finishOptions.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Interactive Color Swatches */}
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[8px] font-bold text-slate-500 truncate">
                          {previewColor}
                        </span>
                        <div className="flex items-center gap-1">
                          {config.calculator.colorOptions.slice(0, 7).map((c) => {
                            const selected = previewColor === c.name;
                            return (
                              <button
                                key={c.name}
                                type="button"
                                onClick={() => setPreviewColor(c.name)}
                                title={c.name}
                                className={`size-3 rounded-full border transition ${
                                  selected
                                    ? "ring-2 ring-[#009944] ring-offset-1 scale-110 border-black/20"
                                    : "border-black/15 opacity-85 hover:opacity-100"
                                }`}
                                style={{ backgroundColor: c.hex }}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Gerber Bar */}
                      <div className="rounded border border-dashed border-emerald-400/80 bg-emerald-50/70 dark:bg-emerald-950/30 px-2 py-1 flex items-center justify-between gap-1 text-[8px]">
                        <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
                          {config.calculator.gerberTitle}
                        </span>
                        <span className="shrink-0 text-slate-400">
                          {config.calculator.gerberEmptyText}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center justify-between gap-1.5 pt-0.5">
                        <div className="flex items-center gap-1">
                          <span className="inline-flex items-center justify-center rounded bg-[#f58220] px-2.5 py-1 text-[9px] font-black text-white">
                            {config.calculator.quoteBtnLabel}
                          </span>
                          <span className="inline-flex items-center justify-center rounded border border-[#009944] px-1.5 py-1 text-[8.5px] font-bold text-[#009944]">
                            {config.calculator.dfmBtnLabel}
                          </span>
                        </div>
                        <span className="text-[8px] font-semibold text-slate-500 truncate">
                          {config.calculator.buildTimeValue}
                        </span>
                      </div>

                      {/* Live Formula Status Pill */}
                      <div className="flex items-center justify-between gap-1 rounded-md bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-2 py-1 text-[8.5px]">
                        <span
                          className={`inline-flex items-center gap-1 font-extrabold ${
                            isPromoApplied
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              isPromoApplied ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {isPromoApplied ? "Promo Rate Applied" : "Custom Formula"}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 font-semibold truncate">
                          {previewFinish} · {previewColor}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Jump-to-Edit Quick Pills */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                    Quick Edit:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: "slides", label: "Slides" },
                        { id: "services", label: "Services" },
                        { id: "options", label: "Specs" },
                        { id: "labels", label: "Labels" },
                      ] as const
                    ).map((shortcut) => (
                      <button
                        key={shortcut.id}
                        type="button"
                        onClick={() => setActiveTab(shortcut.id)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                          activeTab === shortcut.id
                            ? "bg-emerald-600 text-white"
                            : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500"
                        }`}
                      >
                        {shortcut.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setExpandedPreviewOpen(true)}
                  className="flex-1 rounded-xl gap-1.5 text-xs font-bold"
                >
                  <Maximize2 className="size-3.5" />
                  Expand Preview
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="rounded-xl gap-1.5 text-xs font-bold"
                >
                  <Link href="/" target="_blank">
                    <ExternalLink className="size-3.5" />
                    Live Site
                  </Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FLOATING UNSAVED CHANGES SAVE BAR                                         */}
      {/* ========================================================================= */}
      {isDirty && !loading && (
        <div className="sticky bottom-4 z-30 mx-auto max-w-3xl rounded-2xl border border-emerald-500/40 bg-slate-950/95 px-5 py-3 text-white shadow-2xl shadow-slate-950/40 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
            <span className="size-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span>You have unsaved changes in Hero &amp; Quote Studio</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleDiscardChanges}
              disabled={saving}
              className="rounded-xl border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white font-bold text-xs gap-1.5"
            >
              <Undo2 className="size-3.5" />
              Discard
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveAll}
              disabled={saving}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs gap-1.5 px-4"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              {saving ? "Saving..." : "Save All Changes"}
            </Button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EXPANDED FULL-WIDTH LIVE HERO PREVIEW MODAL                               */}
      {/* ========================================================================= */}
      <Dialog open={expandedPreviewOpen} onOpenChange={setExpandedPreviewOpen}>
        <DialogContent className="max-w-5xl p-0 overflow-hidden gap-0">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-3 bg-white dark:bg-[#0b1220]">
            <div>
              <DialogTitle className="text-sm font-black flex items-center gap-2">
                <Eye className="size-4 text-emerald-600" />
                Full-Width PCBWay Hero Preview (Unsaved Draft)
              </DialogTitle>
              <DialogDescription className="text-xs">
                Click service tabs, presets, layers, colors, finishes, and slider arrows to test live behavior.
              </DialogDescription>
            </div>
            <div className="flex items-center gap-1.5 pr-8">
              <button
                type="button"
                onClick={() => setPreviewAutoplay((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-bold"
              >
                {previewAutoplay ? <Pause className="size-3" /> : <Play className="size-3" />}
                {previewAutoplay ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={() => resetPreviewInputs(config)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-bold"
              >
                <RotateCcw className="size-3" />
                Reset
              </button>
            </div>
          </div>

          {/* Full Split-Diagonal Hero */}
          <div className="relative w-full min-h-[420px] bg-[#066a2e] overflow-hidden flex items-center">
            {previewSlide && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={previewSlide.id}
                src={resolveHeroImageUrl(previewSlide.imageUrl)}
                alt={previewSlide.title}
                className="absolute inset-y-0 right-0 h-full w-[56%] object-cover"
              />
            )}
            <div
              className="hidden md:block absolute inset-y-0 left-0 w-[57.5%] bg-[#00a64b]/90"
              style={{ clipPath: "polygon(92% 0, 100% 0, 88% 100%, 80% 100%)" }}
            />
            <div
              className="hidden md:block absolute inset-y-0 left-0 w-[56%] bg-gradient-to-br from-[#05632a] via-[#067532] to-[#045724]"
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

            {config.slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePreviewPrevSlide}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex h-10 w-8 items-center justify-center rounded bg-black/30 text-white hover:bg-[#009944]"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={handlePreviewNextSlide}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex h-10 w-8 items-center justify-center rounded bg-black/30 text-white hover:bg-[#009944]"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}

            <div className="relative z-10 w-full px-6 py-6">
              <div className="w-full max-w-[560px] overflow-hidden rounded-[4px] shadow-2xl flex flex-col sm:flex-row bg-white dark:bg-slate-900">
                {/* Green Rail */}
                <div className="sm:w-[148px] shrink-0 bg-[#009944] text-white flex flex-col justify-between">
                  <div>
                    {enabledServices.map((svc) => {
                      const active = svc.id === previewActiveService?.id;
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => setPreviewServiceId(svc.id)}
                          className={`w-full px-3 py-2.5 text-left border-b border-white/15 transition ${
                            active
                              ? "bg-white text-slate-900 font-black border-l-4 border-l-[#f58220]"
                              : "hover:bg-[#00883c] border-l-4 border-l-transparent"
                          }`}
                        >
                          <div className="text-xs font-bold truncate">{svc.name}</div>
                          <div
                            className={`text-[10px] truncate ${
                              active ? "text-[#f58220]" : "text-emerald-100"
                            }`}
                          >
                            {svc.tag}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="p-3 bg-[#00863b]/85 text-[10px] space-y-0.5 text-emerald-50">
                    <div className="font-bold">{config.calculator.dfmValue}</div>
                    <div>{config.calculator.buildTimeValue}</div>
                  </div>
                </div>

                {/* Full Form Panel */}
                <div className="flex-1 bg-[#f4f6f9] dark:bg-slate-900 p-4 space-y-2.5 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-[#009944]">
                        {config.calculator.widgetTitle}
                      </h3>
                      <p className="text-[11px] text-slate-500">{previewActiveService?.desc}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500">{config.calculator.estPriceLabel}</p>
                      <p className="text-xl font-black text-[#f58220]">
                        ${livePreviewPrice.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        {config.calculator.dimensionsLabel} {config.calculator.dimensionsSubLabel}
                      </span>
                      <div className="flex h-8 items-center rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs overflow-hidden">
                        <input
                          type="number"
                          value={previewLength}
                          onChange={(e) => setPreviewLength(e.target.value)}
                          className="w-full min-w-0 bg-transparent px-2 outline-none"
                        />
                        <span className="px-1 text-slate-400">x</span>
                        <input
                          type="number"
                          value={previewWidth}
                          onChange={(e) => setPreviewWidth(e.target.value)}
                          className="w-full min-w-0 bg-transparent px-2 outline-none"
                        />
                        <span className="px-1.5 text-[10px] text-slate-400 border-l border-slate-200 dark:border-slate-700">
                          {previewUnit}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        {config.calculator.quantityLabel}
                      </span>
                      <select
                        value={previewQty}
                        onChange={(e) => setPreviewQty(e.target.value)}
                        className="h-8 w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs outline-none"
                      >
                        {(parsedQtyChips.length > 0
                          ? parsedQtyChips
                          : config.calculator.quantityOptions
                        ).map((q) => (
                          <option key={q} value={q}>
                            {q} {config.calculator.qtyUnitLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={previewLayer}
                      onChange={(e) => setPreviewLayer(e.target.value)}
                      className="h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs outline-none"
                    >
                      {config.calculator.layerOptions.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.value} {config.calculator.layerUnitLabel}
                        </option>
                      ))}
                    </select>
                    <select
                      value={previewThickness}
                      onChange={(e) => setPreviewThickness(e.target.value)}
                      className="h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs outline-none"
                    >
                      {(parsedThicknessChips.length > 0
                        ? parsedThicknessChips
                        : config.calculator.thicknessOptions
                      ).map((t) => (
                        <option key={t} value={t}>
                          {t} {config.calculator.thicknessUnitLabel}
                        </option>
                      ))}
                    </select>
                    <select
                      value={previewFinish}
                      onChange={(e) => setPreviewFinish(e.target.value)}
                      className="h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs outline-none"
                    >
                      {config.calculator.finishOptions.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded border border-dashed border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/30 px-2.5 py-1.5 flex items-center justify-between text-[11px]">
                    <span className="truncate font-semibold">{config.calculator.gerberTitle}</span>
                    <span className="shrink-0 text-slate-500 text-[10px]">
                      {config.calculator.gerberEmptyText}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#f58220] px-4 py-1.5 text-xs font-bold text-white">
                        {config.calculator.quoteBtnLabel}
                      </span>
                      <span className="rounded border border-[#009944] px-3 py-1.5 text-xs font-bold text-[#009944]">
                        {config.calculator.dfmBtnLabel}
                      </span>
                    </div>
                    <span className="text-[10.5px] text-slate-500">
                      {config.calculator.buildLabel} <strong>{config.calculator.buildTimeValue}</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {config.slides.length > 1 && (
              <div className="absolute bottom-3 left-[72%] -translate-x-1/2 z-20 flex items-center gap-2">
                {config.slides.map((s, idx) => (
                  <button
                    key={s.id || idx}
                    type="button"
                    onClick={() => setPreviewSlideIdx(idx)}
                    className={`h-[5px] rounded-[2px] transition-all ${
                      safePreviewSlideIdx === idx ? "w-10 bg-[#009944]" : "w-6 bg-white/80"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Trust Bar Mirror */}
          <div className="px-5 py-2.5 bg-white dark:bg-[#0b1220] border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="font-bold text-slate-900 dark:text-white">{config.eyebrow}</span>
            <div className="flex flex-wrap gap-3 font-semibold">
              {parsedTrustBadges.map((b) => (
                <span key={b} className="inline-flex items-center gap-1">
                  <span className="size-1.5 rounded-full bg-[#009944]" />
                  {b}
                </span>
              ))}
            </div>
            <span className="font-bold text-[#009944]">{config.ndaLabel}</span>
          </div>
        </DialogContent>
      </Dialog>

      {/* ========================================================================= */}
      {/* CREATE / EDIT HERO SLIDE MODAL                                            */}
      {/* ========================================================================= */}
      <Dialog open={slideModalOpen} onOpenChange={setSlideModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-black">
              <ImagePlus className="size-5 text-emerald-600" />
              {slideMode === "create" ? "Add Hero Background Slide" : "Edit Hero Background Slide"}
            </DialogTitle>
            <DialogDescription>
              Upload a background image directly for the right-side hero slider.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-bold">
                Hero Background Image {slideMode === "create" ? "*" : "(Optional to replace)"}
              </Label>
              <label className="group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 cursor-pointer hover:border-emerald-500 transition">
                {slidePreview ? (
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl mb-3 bg-slate-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slidePreview}
                      alt="Slide preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <UploadCloud className="size-8 text-emerald-600 mb-2" />
                )}
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  {slideFile ? (
                    <>
                      <Check className="size-4 text-emerald-600" />
                      {slideFile.name}
                    </>
                  ) : (
                    "Click to choose background image (PNG / JPG / WEBP)"
                  )}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleSlideImageSelect}
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs font-bold">Slide Tab Label</Label>
                <Input
                  value={slideDraft.label}
                  onChange={(e) => setSlideDraft({ ...slideDraft, label: e.target.value })}
                  placeholder="e.g. Multilayer PCB"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold">Badge Pill</Label>
                <Input
                  value={slideDraft.badge}
                  onChange={(e) => setSlideDraft({ ...slideDraft, badge: e.target.value })}
                  placeholder="e.g. 1-32 Layers · Quick-Turn"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold">Slide Title *</Label>
              <Input
                value={slideDraft.title}
                onChange={(e) => setSlideDraft({ ...slideDraft, title: e.target.value })}
                placeholder="High-Precision Multilayer PCB Prototyping"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold">Slide Description</Label>
              <Textarea
                rows={2}
                value={slideDraft.description}
                onChange={(e) => setSlideDraft({ ...slideDraft, description: e.target.value })}
                placeholder="Short capability summary for this slide"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold">Highlight Chips (comma-separated)</Label>
              <Input
                value={slideDraft.specsText}
                onChange={(e) => setSlideDraft({ ...slideDraft, specsText: e.target.value })}
                placeholder="Min Trace: 3/3 mil, Min Hole: 0.15mm"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSlideModalOpen(false)}
              disabled={slideSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSlideSubmit}
              disabled={slideSubmitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-1.5"
            >
              {slideSubmitting && <Loader2 className="size-4 animate-spin" />}
              {slideMode === "create" ? "Upload & Add Slide" : "Save Slide"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Safe Reset Confirmation Dialog */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-black text-red-600 dark:text-red-400">
              <RotateCcw className="size-5" />
              Reset Hero &amp; Quote Studio?
            </DialogTitle>
            <DialogDescription>
              This will restore all hero slides, service tabs, pricing rules, presets, colors,
              finishes, and labels back to their default factory settings.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleReset}
              disabled={saving}
              className="gap-1.5 font-bold"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              Confirm Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
