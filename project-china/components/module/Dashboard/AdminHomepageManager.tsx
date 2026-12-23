"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  ExternalLink,
  ImagePlus,
  Layers3,
  LayoutTemplate,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BARE_PCB_IMAGE_PRESETS,
  DEFAULT_HOMEPAGE_CONTENT,
  resolveSiteImageUrl,
  type HomepageContentConfig,
  type HomepageVisibilityConfig,
  type ReviewThemeKey,
  type SiteImagesConfig,
} from "@/lib/homepage-content";
import { HomepageService } from "@/services/homepage.service";

type CmsTab =
  | "stats"
  | "images"
  | "cleanroom"
  | "advantages"
  | "process"
  | "reviews"
  | "contact";

function SectionImageControl({
  label,
  value,
  onChange,
  description,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  description?: string;
}) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setIsUploading(true);
    try {
      const { url } = await HomepageService.uploadSectionImage(file);
      onChange(url);
      toast.success(`${label} uploaded.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const previewSrc = resolveSiteImageUrl(value);

  return (
    <div className="rounded-xl border border-border bg-background/60 p-3 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Label className="text-xs font-bold text-foreground">{label}</Label>
          {description ? (
            <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>
          ) : null}
        </div>
        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white transition">
          {isUploading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <UploadCloud className="size-3.5" />
          )}
          <span>{isUploading ? "Uploading..." : "Upload"}</span>
          <input
            type="file"
            accept="image/*"
            disabled={isUploading}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-3 items-center">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewSrc}
            alt={label}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="space-y-2 min-w-0">
          <select
            value={
              BARE_PCB_IMAGE_PRESETS.some((p) => p.url === value) ? value : "__custom__"
            }
            onChange={(e) => {
              if (e.target.value !== "__custom__") {
                onChange(e.target.value);
              }
            }}
            className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs font-medium text-foreground"
          >
            {BARE_PCB_IMAGE_PRESETS.map((preset) => (
              <option key={preset.url} value={preset.url}>
                Preset: {preset.label}
              </option>
            ))}
            <option value="__custom__">Custom / Uploaded URL</option>
          </select>
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/generated/bare_rigid_pcb.png"
            className="h-8 font-mono text-[11px]"
          />
        </div>
      </div>
    </div>
  );
}

const VISIBILITY_ITEMS: Array<{ key: keyof HomepageVisibilityConfig; label: string }> = [
  { key: "show3DViewer", label: "3D Bare PCB Inspector" },
  { key: "showFeaturedProducts", label: "Featured Bare PCB Boards" },
  { key: "showCleanroom", label: "Cleanroom Manufacturing Plant" },
  { key: "showAdvantages", label: "Why Choose FT PCB & Certs" },
  { key: "showProcess", label: "7-Step Manufacturing Timeline" },
  { key: "showReviews", label: "Dual-Row Reviews Marquee" },
  { key: "showGuides", label: "Engineering Insights & Guides" },
  { key: "showContact", label: "Direct Factory Contact Form" },
];

export default function AdminHomepageManager() {
  const [content, setContent] = useState<HomepageContentConfig>(DEFAULT_HOMEPAGE_CONTENT);
  const [activeTab, setActiveTab] = useState<CmsTab>("stats");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [certsText, setCertsText] = useState(
    DEFAULT_HOMEPAGE_CONTENT.advantages.certifications.join(", ")
  );

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    try {
      const cfg = await HomepageService.getAdminContent();
      setContent(cfg);
      setCertsText(cfg.advantages.certifications.join(", "));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load Homepage CMS.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const nextPayload: HomepageContentConfig = {
        ...content,
        advantages: {
          ...content.advantages,
          certifications: certsText
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean),
        },
      };
      const saved = await HomepageService.updateContent(nextPayload);
      setContent(saved);
      setCertsText(saved.advantages.certifications.join(", "));
      toast.success("Homepage content saved and published.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save homepage content.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Restore all homepage sections to default content?")) return;
    setIsResetting(true);
    try {
      const defaults = await HomepageService.resetContent();
      setContent(defaults);
      setCertsText(defaults.advantages.certifications.join(", "));
      toast.success("Homepage restored to defaults.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reset homepage.");
    } finally {
      setIsResetting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-emerald-600" />
        <span className="text-xs font-mono">Loading Homepage CMS...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <LayoutTemplate className="size-3.5" />
            <span>Live Website Control Center</span>
          </div>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Homepage CMS Studio
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Control every homepage section, KPI stat, cleanroom zone, workflow step, review marquee card, and contact detail.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background hover:bg-muted px-3.5 py-2 text-xs font-bold text-foreground transition"
          >
            <ExternalLink className="size-3.5 text-emerald-600" />
            <span>View Live Homepage</span>
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={isResetting}
            className="rounded-xl gap-1.5"
          >
            {isResetting ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
            <span>Reset Defaults</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            <span>{isSaving ? "Saving..." : "Save & Publish"}</span>
          </Button>
        </div>
      </div>

      {/* Sibling Studio Shortcuts */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-muted-foreground mr-1">Related Studios:</span>
        {[
          { label: "Hero & Quote Studio", href: "/super-admin/hero-quote", icon: Sparkles },
          { label: "Catalog Families", href: "/admin/catalog", icon: Layers3 },
          { label: "YouTube Videos", href: "/admin/videos", icon: Video },
          { label: "Engineering Insights", href: "/admin/insights", icon: BookOpen },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card hover:border-emerald-500/50 px-3 py-1.5 font-semibold text-foreground transition"
          >
            <item.icon className="size-3.5 text-emerald-600" />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {(
          [
            { id: "stats", label: "Stats & Visibility" },
            { id: "images", label: "Section Images" },
            { id: "cleanroom", label: "Cleanroom Plant" },
            { id: "advantages", label: "Advantages & Certs" },
            { id: "process", label: "7-Step Process" },
            { id: "reviews", label: `Reviews Marquee (${content.reviews.items.length})` },
            { id: "contact", label: "Contact Info" },
          ] as Array<{ id: CmsTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-emerald-600 text-white"
                : "bg-muted/70 text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Stats & Visibility */}
      {activeTab === "stats" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
              Section Visibility Toggles
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {VISIBILITY_ITEMS.map(({ key, label }) => {
                const enabled = content.visibility[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setContent((prev) => ({
                        ...prev,
                        visibility: { ...prev.visibility, [key]: !prev.visibility[key] },
                      }))
                    }
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition cursor-pointer ${
                      enabled
                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-border bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <span className="truncate">{label}</span>
                    <span className="ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold bg-background border border-border">
                      {enabled ? "ON" : "OFF"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
              Top Factory Stats Strip (4 Items)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.stats.map((stat, idx) => (
                <div key={idx} className="rounded-xl border border-border p-4 space-y-2.5">
                  <div className="text-[11px] font-bold text-emerald-600">Stat #{idx + 1}</div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <Label className="text-[11px]">Value</Label>
                      <Input
                        value={stat.value}
                        onChange={(e) => {
                          const next = [...content.stats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setContent((prev) => ({ ...prev, stats: next }));
                        }}
                      />
                    </div>
                    <div>
                      <Label className="text-[11px]">Label</Label>
                      <Input
                        value={stat.label}
                        onChange={(e) => {
                          const next = [...content.stats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setContent((prev) => ({ ...prev, stats: next }));
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-[11px]">Short Caption</Label>
                    <Input
                      value={stat.desc}
                      onChange={(e) => {
                        const next = [...content.stats];
                        next[idx] = { ...next[idx], desc: e.target.value };
                        setContent((prev) => ({ ...prev, stats: next }));
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Section Images (All Site Bare-PCB Photography) */}
      {activeTab === "images" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 flex items-start gap-3">
            <ImagePlus className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-bold text-foreground">
                Central Bare-PCB Media Control (Dashboard Driven)
              </p>
              <p>
                Upload high-resolution bare PCB photographs or pick any built-in studio preset. Click{" "}
                <strong className="text-foreground">Save &amp; Publish</strong> to update live pages across the site.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
              Products Page Hero &amp; PCB Category Banners
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(
                [
                  { key: "productsHeroPrimary", label: "Hero Card 1 — Bare PCB Fabrication" },
                  { key: "productsHeroSecondary", label: "Hero Card 2 — High-Density ENIG Bare PCB" },
                  { key: "productsRigid", label: "Rigid PCB Category Hero" },
                  { key: "productsFlex", label: "Flexible PCB (FPC) Hero" },
                  { key: "productsRigidFlex", label: "Rigid-Flex PCB Hero" },
                  { key: "productsAluminum", label: "Aluminum Metal Core Hero" },
                  { key: "productsRogers", label: "High Frequency Rogers RF Hero" },
                  { key: "productsHdi", label: "Any-Layer HDI Microvia Hero" },
                ] as Array<{
                  key: Exclude<keyof SiteImagesConfig, "productsCapabilities">;
                  label: string;
                }>
              ).map((field) => (
                <SectionImageControl
                  key={field.key}
                  label={field.label}
                  value={content.siteImages[field.key]}
                  onChange={(url) =>
                    setContent((prev) => ({
                      ...prev,
                      siteImages: { ...prev.siteImages, [field.key]: url },
                    }))
                  }
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
              Products Showcase Cards (6 Cards)
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(
                [
                  { key: "smt", label: "SMT / Fine-Pitch Card" },
                  { key: "tht", label: "Heavy Copper / THT Card" },
                  { key: "boxBuild", label: "Gold Fingers / System Card" },
                  { key: "sourcing", label: "Production Panel Array Card" },
                  { key: "aoiXray", label: "3D AOI & Flying Probe QA Card" },
                  { key: "quickTurn", label: "Quick-Turn Prototype Card" },
                ] as Array<{
                  key: keyof SiteImagesConfig["productsCapabilities"];
                  label: string;
                }>
              ).map((field) => (
                <SectionImageControl
                  key={field.key}
                  label={field.label}
                  value={content.siteImages.productsCapabilities[field.key]}
                  onChange={(url) =>
                    setContent((prev) => ({
                      ...prev,
                      siteImages: {
                        ...prev.siteImages,
                        productsCapabilities: {
                          ...prev.siteImages.productsCapabilities,
                          [field.key]: url,
                        },
                      },
                    }))
                  }
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
              Engineering Guides, About Scope &amp; AI Factory Banners
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(
                [
                  { key: "guidePcbBanner", label: "PCB Fabrication Guide Banner" },
                  { key: "guideSecondaryBanner", label: "Secondary Technical Guide Banner" },
                  { key: "aboutScopeDesign", label: "About Scope: Prototyping" },
                  { key: "aboutScopeTesting", label: "About Scope: E-Test & QA" },
                  { key: "aboutScopeMaterials", label: "About Scope: Specialty CCL" },
                  { key: "aboutScopeHdi", label: "About Scope: HDI & Flex" },
                  { key: "aiManufacturingBanner", label: "AI Manufacturing Hero Banner" },
                ] as Array<{
                  key: Exclude<keyof SiteImagesConfig, "productsCapabilities">;
                  label: string;
                }>
              ).map((field) => (
                <SectionImageControl
                  key={field.key}
                  label={field.label}
                  value={content.siteImages[field.key]}
                  onChange={(url) =>
                    setContent((prev) => ({
                      ...prev,
                      siteImages: { ...prev.siteImages, [field.key]: url },
                    }))
                  }
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Cleanroom Plant */}
      {activeTab === "cleanroom" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
              Section Header & Telemetry Metrics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Eyebrow Label</Label>
                <Input
                  value={content.cleanroom.badge}
                  onChange={(e) =>
                    setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, badge: e.target.value } }))
                  }
                />
              </div>
              <div>
                <Label className="text-xs">Heading</Label>
                <Input
                  value={content.cleanroom.title}
                  onChange={(e) =>
                    setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, title: e.target.value } }))
                  }
                />
              </div>
            </div>
            <div>
              <Label className="text-xs">Description</Label>
              <textarea
                rows={2}
                value={content.cleanroom.description}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    cleanroom: { ...p.cleanroom, description: e.target.value },
                  }))
                }
                className="w-full rounded-md border border-input bg-background p-2.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
              {content.cleanroom.metrics.map((m, idx) => (
                <div key={idx} className="rounded-xl border border-border p-3 space-y-1.5">
                  <Input
                    value={m.val}
                    placeholder="Value"
                    onChange={(e) => {
                      const next = [...content.cleanroom.metrics];
                      next[idx] = { ...next[idx], val: e.target.value };
                      setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, metrics: next } }));
                    }}
                  />
                  <Input
                    value={m.label}
                    placeholder="Label"
                    onChange={(e) => {
                      const next = [...content.cleanroom.metrics];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, metrics: next } }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {content.cleanroom.zones.map((zone, idx) => (
              <div key={zone.id || idx} className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-foreground">
                    Zone 0{idx + 1}: {zone.title}
                  </h3>
                  <span className="font-mono text-[10px] text-muted-foreground">{zone.id}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <Label className="text-[11px]">Title</Label>
                    <Input
                      value={zone.title}
                      onChange={(e) => {
                        const next = [...content.cleanroom.zones];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, zones: next } }));
                      }}
                    />
                  </div>
                  <div>
                    <Label className="text-[11px]">Subtitle</Label>
                    <Input
                      value={zone.subtitle}
                      onChange={(e) => {
                        const next = [...content.cleanroom.zones];
                        next[idx] = { ...next[idx], subtitle: e.target.value };
                        setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, zones: next } }));
                      }}
                    />
                  </div>
                  <div>
                    <Label className="text-[11px]">Badge</Label>
                    <Input
                      value={zone.badge}
                      onChange={(e) => {
                        const next = [...content.cleanroom.zones];
                        next[idx] = { ...next[idx], badge: e.target.value };
                        setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, zones: next } }));
                      }}
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-[11px]">Tagline</Label>
                  <textarea
                    rows={2}
                    value={zone.tagline}
                    onChange={(e) => {
                      const next = [...content.cleanroom.zones];
                      next[idx] = { ...next[idx], tagline: e.target.value };
                      setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, zones: next } }));
                    }}
                    className="w-full rounded-md border border-input bg-background p-2.5 text-xs"
                  />
                </div>
                <SectionImageControl
                  label={`Zone 0${idx + 1} Cleanroom Photo`}
                  value={zone.image}
                  onChange={(url) => {
                    const next = [...content.cleanroom.zones];
                    next[idx] = { ...next[idx], image: url };
                    setContent((p) => ({ ...p, cleanroom: { ...p.cleanroom, zones: next } }));
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Advantages & Certs */}
      {activeTab === "advantages" && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Eyebrow</Label>
              <Input
                value={content.advantages.eyebrow}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    advantages: { ...p.advantages, eyebrow: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <Label className="text-xs">Heading</Label>
              <Input
                value={content.advantages.title}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    advantages: { ...p.advantages, title: e.target.value },
                  }))
                }
              />
            </div>
          </div>
          <div>
            <Label className="text-xs">Description</Label>
            <Input
              value={content.advantages.description}
              onChange={(e) =>
                setContent((p) => ({
                  ...p,
                  advantages: { ...p.advantages, description: e.target.value },
                }))
              }
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold">Advantage Items</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setContent((p) => ({
                    ...p,
                    advantages: {
                      ...p.advantages,
                      items: [...p.advantages.items, { title: "New Advantage", desc: "Short description." }],
                    },
                  }))
                }
                className="gap-1 text-xs rounded-lg"
              >
                <Plus className="size-3.5" /> Add Item
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {content.advantages.items.map((item, idx) => (
                <div key={idx} className="rounded-xl border border-border p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={item.title}
                      onChange={(e) => {
                        const next = [...content.advantages.items];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setContent((p) => ({
                          ...p,
                          advantages: { ...p.advantages, items: next },
                        }));
                      }}
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-red-600 shrink-0"
                      onClick={() =>
                        setContent((p) => ({
                          ...p,
                          advantages: {
                            ...p.advantages,
                            items: p.advantages.items.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <Input
                    value={item.desc}
                    onChange={(e) => {
                      const next = [...content.advantages.items];
                      next[idx] = { ...next[idx], desc: e.target.value };
                      setContent((p) => ({
                        ...p,
                        advantages: { ...p.advantages, items: next },
                      }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-bold">Certifications (comma-separated)</Label>
            <Input
              value={certsText}
              onChange={(e) => setCertsText(e.target.value)}
              placeholder="ISO 9001:2015, IATF 16949, RoHS, UL 94V-0"
            />
          </div>
        </div>
      )}

      {/* TAB 4: 7-Step Process */}
      {activeTab === "process" && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Eyebrow</Label>
              <Input
                value={content.process.eyebrow}
                onChange={(e) =>
                  setContent((p) => ({ ...p, process: { ...p.process, eyebrow: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label className="text-xs">Heading</Label>
              <Input
                value={content.process.title}
                onChange={(e) =>
                  setContent((p) => ({ ...p, process: { ...p.process, title: e.target.value } }))
                }
              />
            </div>
          </div>
          <div>
            <Label className="text-xs">Description</Label>
            <Input
              value={content.process.description}
              onChange={(e) =>
                setContent((p) => ({
                  ...p,
                  process: { ...p.process, description: e.target.value },
                }))
              }
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {content.process.steps.map((step, idx) => (
              <div key={idx} className="rounded-xl border border-border p-3 space-y-2">
                <div className="grid grid-cols-4 gap-2">
                  <Input
                    value={step.step}
                    className="font-mono text-xs"
                    onChange={(e) => {
                      const next = [...content.process.steps];
                      next[idx] = { ...next[idx], step: e.target.value };
                      setContent((p) => ({ ...p, process: { ...p.process, steps: next } }));
                    }}
                  />
                  <div className="col-span-3">
                    <Input
                      value={step.title}
                      onChange={(e) => {
                        const next = [...content.process.steps];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setContent((p) => ({ ...p, process: { ...p.process, steps: next } }));
                      }}
                    />
                  </div>
                </div>
                <Input
                  value={step.desc}
                  onChange={(e) => {
                    const next = [...content.process.steps];
                    next[idx] = { ...next[idx], desc: e.target.value };
                    setContent((p) => ({ ...p, process: { ...p.process, steps: next } }));
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Reviews Marquee */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Eyebrow</Label>
                <Input
                  value={content.reviews.eyebrow}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      reviews: { ...p.reviews, eyebrow: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <Label className="text-xs">Heading</Label>
                <Input
                  value={content.reviews.title}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      reviews: { ...p.reviews, title: e.target.value },
                    }))
                  }
                />
              </div>
            </div>
            <div>
              <Label className="text-xs">Description</Label>
              <Input
                value={content.reviews.description}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    reviews: { ...p.reviews, description: e.target.value },
                  }))
                }
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {content.reviews.kpis.map((kpi, idx) => (
                <div key={idx} className="rounded-xl border border-border p-3 space-y-1.5">
                  <Input
                    value={kpi.value}
                    placeholder="Value"
                    onChange={(e) => {
                      const next = [...content.reviews.kpis];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setContent((p) => ({ ...p, reviews: { ...p.reviews, kpis: next } }));
                    }}
                  />
                  <Input
                    value={kpi.label}
                    placeholder="Label"
                    onChange={(e) => {
                      const next = [...content.reviews.kpis];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setContent((p) => ({ ...p, reviews: { ...p.reviews, kpis: next } }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
              Marquee Review Cards ({content.reviews.items.length})
            </h2>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                setContent((p) => ({
                  ...p,
                  reviews: {
                    ...p.reviews,
                    items: [
                      {
                        id: `rev-${Date.now()}`,
                        badgeLabel: "4L Standard",
                        theme: "emerald",
                        name: "New Engineer",
                        initials: "NE",
                        role: "Hardware Engineer",
                        company: "Company Ltd",
                        country: "USA",
                        flag: "🇺🇸",
                        rating: 5,
                        text: "Fast turnaround, clean solder mask, and 100% electrical test pass.",
                      },
                      ...p.reviews.items,
                    ],
                  },
                }))
              }
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 text-xs"
            >
              <Plus className="size-3.5" /> Add Review Card
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {content.reviews.items.map((rev, idx) => (
              <div key={rev.id || idx} className="rounded-2xl border border-border bg-card p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-600">Review #{idx + 1}</span>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-7 text-red-600"
                    onClick={() =>
                      setContent((p) => ({
                        ...p,
                        reviews: {
                          ...p.reviews,
                          items: p.reviews.items.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Input
                    value={rev.badgeLabel}
                    placeholder="Badge (e.g. 8L High-TG)"
                    onChange={(e) => {
                      const next = [...content.reviews.items];
                      next[idx] = { ...next[idx], badgeLabel: e.target.value };
                      setContent((p) => ({ ...p, reviews: { ...p.reviews, items: next } }));
                    }}
                  />
                  <select
                    value={rev.theme}
                    onChange={(e) => {
                      const next = [...content.reviews.items];
                      next[idx] = { ...next[idx], theme: e.target.value as ReviewThemeKey };
                      setContent((p) => ({ ...p, reviews: { ...p.reviews, items: next } }));
                    }}
                    className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                  >
                    <option value="emerald">Emerald</option>
                    <option value="purple">Teal Green</option>
                    <option value="amber">Leaf Green</option>
                    <option value="sky">Forest Emerald</option>
                    <option value="rose">Sage Green</option>
                  </select>
                  <Input
                    type="number"
                    min={1}
                    max={5}
                    value={rev.rating}
                    onChange={(e) => {
                      const next = [...content.reviews.items];
                      next[idx] = {
                        ...next[idx],
                        rating: Math.max(1, Math.min(5, Number(e.target.value) || 5)),
                      };
                      setContent((p) => ({ ...p, reviews: { ...p.reviews, items: next } }));
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={rev.name}
                    placeholder="Author Name"
                    onChange={(e) => {
                      const next = [...content.reviews.items];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setContent((p) => ({ ...p, reviews: { ...p.reviews, items: next } }));
                    }}
                  />
                  <Input
                    value={rev.role}
                    placeholder="Role"
                    onChange={(e) => {
                      const next = [...content.reviews.items];
                      next[idx] = { ...next[idx], role: e.target.value };
                      setContent((p) => ({ ...p, reviews: { ...p.reviews, items: next } }));
                    }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <Input
                      value={rev.company}
                      placeholder="Company"
                      onChange={(e) => {
                        const next = [...content.reviews.items];
                        next[idx] = { ...next[idx], company: e.target.value };
                        setContent((p) => ({ ...p, reviews: { ...p.reviews, items: next } }));
                      }}
                    />
                  </div>
                  <Input
                    value={rev.flag}
                    placeholder="Flag"
                    onChange={(e) => {
                      const next = [...content.reviews.items];
                      next[idx] = { ...next[idx], flag: e.target.value };
                      setContent((p) => ({ ...p, reviews: { ...p.reviews, items: next } }));
                    }}
                  />
                </div>

                <textarea
                  rows={3}
                  value={rev.text}
                  onChange={(e) => {
                    const next = [...content.reviews.items];
                    next[idx] = { ...next[idx], text: e.target.value };
                    setContent((p) => ({ ...p, reviews: { ...p.reviews, items: next } }));
                  }}
                  className="w-full rounded-md border border-input bg-background p-2.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: Contact Info */}
      {activeTab === "contact" && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Eyebrow Badge</Label>
              <Input
                value={content.contact.badge}
                onChange={(e) =>
                  setContent((p) => ({ ...p, contact: { ...p.contact, badge: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label className="text-xs">Heading</Label>
              <Input
                value={content.contact.title}
                onChange={(e) =>
                  setContent((p) => ({ ...p, contact: { ...p.contact, title: e.target.value } }))
                }
              />
            </div>
          </div>
          <div>
            <Label className="text-xs">Description</Label>
            <textarea
              rows={2}
              value={content.contact.description}
              onChange={(e) =>
                setContent((p) => ({
                  ...p,
                  contact: { ...p.contact, description: e.target.value },
                }))
              }
              className="w-full rounded-md border border-input bg-background p-2.5 text-xs"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Engineering Email</Label>
              <Input
                value={content.contact.email}
                onChange={(e) =>
                  setContent((p) => ({ ...p, contact: { ...p.contact, email: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label className="text-xs">Phone Number</Label>
              <Input
                value={content.contact.phone}
                onChange={(e) =>
                  setContent((p) => ({ ...p, contact: { ...p.contact, phone: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label className="text-xs">WhatsApp Display Number</Label>
              <Input
                value={content.contact.whatsapp}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    contact: { ...p.contact, whatsapp: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <Label className="text-xs">WhatsApp Link URL</Label>
              <Input
                value={content.contact.whatsappUrl}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    contact: { ...p.contact, whatsappUrl: e.target.value },
                  }))
                }
              />
            </div>
          </div>
          <div>
            <Label className="text-xs">Factory & Office Address</Label>
            <Input
              value={content.contact.address}
              onChange={(e) =>
                setContent((p) => ({ ...p, contact: { ...p.contact, address: e.target.value } }))
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
