import { getBackendOrigin } from "@/lib/api-config";
import {
  calculateHeroQuotePrice,
  DEFAULT_QUOTE_PRICING_CONFIG,
  mergePricingConfig,
  type QuotePricingConfig,
} from "@/lib/quote-pricing";

export function resolveHeroImageUrl(imageUrl?: string): string {
  const fallback = "/images/generated/bare_rigid_pcb.png";
  if (!imageUrl) return fallback;
  if (imageUrl.startsWith("/uploads/")) {
    return `${getBackendOrigin()}${imageUrl}`;
  }
  if (
    /smt_assembly|tht_assembly|\/images\/pcba\/|\/categories\/pcb-assembly\/|\/generated\/pcb[12]\.png|\/pcbimage\/|\/image\/pcb|images\.unsplash\.com/i.test(
      imageUrl
    ) &&
    !(/^https?:\/\//i.test(imageUrl) && !/images\.unsplash\.com/i.test(imageUrl))
  ) {
    return fallback;
  }
  return imageUrl;
}

export interface HeroSlideItem {
  id: string;
  label: string;
  badge: string;
  title: string;
  description: string;
  specs: string[];
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface HeroPromoCardItem {
  id: string;
  priceText: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  serviceId: string;
}

export interface HeroServiceItem {
  id: string;
  name: string;
  tag: string;
  desc: string;
  basePrice: number;
  enabled: boolean;
}

export interface HeroPresetItem {
  label: string;
  length: string;
  width: string;
}

export interface HeroLayerOption {
  value: string;
  label: string;
  tag: string;
  price: number;
}

export interface HeroColorOption {
  name: string;
  label: string;
  hex: string;
}

export interface HeroFinishOption {
  id: string;
  label: string;
  desc: string;
  fee: number;
}

export interface HeroSectionConfig {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  autoplayDelayMs: number;
  showSlideOverlay: boolean;
  promoCards: HeroPromoCardItem[];
  trustBadges: string[];
  ndaLabel: string;
  slides: HeroSlideItem[];
  services: HeroServiceItem[];
  calculator: {
    widgetTitle: string;
    dimensionsLabel: string;
    dimensionsSubLabel: string;
    lengthPlaceholder: string;
    widthPlaceholder: string;
    defaultLength: string;
    defaultWidth: string;
    defaultUnit: "mm" | "inch";
    presetsLabel: string;
    presets: HeroPresetItem[];
    layersLabel: string;
    layerUnitLabel: string;
    defaultLayer: string;
    layerOptions: HeroLayerOption[];
    quantityLabel: string;
    qtyUnitLabel: string;
    defaultQty: string;
    quantityOptions: string[];
    thicknessLabel: string;
    thicknessUnitLabel: string;
    defaultThickness: string;
    thicknessOptions: string[];
    colorLabel: string;
    defaultColor: string;
    colorOptions: HeroColorOption[];
    finishLabel: string;
    finishComplianceLabel: string;
    defaultFinish: string;
    finishOptions: HeroFinishOption[];
    emailLabel: string;
    emailHint: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phoneHint: string;
    phonePlaceholder: string;
    gerberTitle: string;
    gerberSubtitle: string;
    gerberEmptyText: string;
    maxFileSizeMb: number;
    estPriceLabel: string;
    buildLabel: string;
    buildTimeValue: string;
    dfmLabel: string;
    dfmValue: string;
    quoteBtnLabel: string;
    dfmBtnLabel: string;
  };
  pricing: QuotePricingConfig;
}

export const DEFAULT_HERO_SECTION_CONFIG: HeroSectionConfig = {
  eyebrow: "Direct PCB & PCBA Factory",
  headline: "Precision PCB Manufacturing & Turnkey Assembly",
  subheadline:
    "24-hour quick-turn prototypes to mass production with free DFM checks, automated VCP copper plating, and worldwide express shipping.",
  primaryCtaLabel: "Instant PCB Quote",
  primaryCtaHref: "/pcb-quote",
  secondaryCtaLabel: "Factory Specs",
  secondaryCtaHref: "/capability",
  autoplayDelayMs: 5000,
  showSlideOverlay: true,
  promoCards: [
    {
      id: "promo-1",
      priceText: "$5.00",
      title: "5-10 pcs 1-2 Layer",
      subtitle: "Build Time: 24-48 Hours",
      imageUrl: "/images/generated/bare_rigid_pcb.png",
      serviceId: "pcb-proto",
    },
    {
      id: "promo-2",
      priceText: "$8.00",
      title: "SMD Stencil & SMT",
      subtitle: "Free CAM DFM Check",
      imageUrl: "/images/generated/bare_blue_enig_pcb.jpg",
      serviceId: "smt-stencil",
    },
  ],
  trustBadges: [
    "ISO 9001:2015",
    "RoHS & REACH",
    "UL 94V-0 Rated",
    "IPC-A-600 / 610 Class 3",
  ],
  ndaLabel: "Strict NDA Protection",
  slides: [
    {
      id: "slide-multilayer",
      label: "Multilayer PCB",
      badge: "1-32 Layers · Quick-Turn",
      title: "High-Precision Multilayer PCB Prototyping",
      description:
        "Laser microvias, blind & buried vias, controlled impedance (±5%), and IPC Class 2/3 production lines.",
      specs: ["Min Trace: 3/3 mil", "Min Hole: 0.15mm", "ENIG / Lead-Free"],
      imageUrl: "/images/generated/bare_rigid_pcb.png",
      ctaLabel: "Configure PCB Quote",
      ctaHref: "/pcb-quote",
    },
    {
      id: "slide-smt",
      label: "HDI Microvia",
      badge: "Any-Layer HDI · Zero MOQ",
      title: "High-Density ENIG & Laser Microvia Bare PCBs",
      description:
        "Fine-line laser microvias, stacked via-in-pad (VIPPO), and flat 24K ENIG gold BGA pads with 100% flying probe E-test.",
      specs: ["3/3 mil Trace", "0.075mm Microvia", "100% E-Tested"],
      imageUrl: "/images/generated/bare_blue_enig_pcb.jpg",
      ctaLabel: "Configure PCB Quote",
      ctaHref: "/pcb-quote",
    },
    {
      id: "slide-flex",
      label: "Flex & Rigid-Flex",
      badge: "Polyimide · Ultra-Thin",
      title: "Dynamic Flex & Integrated Rigid-Flex Circuits",
      description:
        "High bend-radius DuPont Pyralux polyimide circuits built for wearables, medical instruments, and robotics.",
      specs: ["1-8 Flex Layers", "Polyimide PI", ">100k Flex Cycles"],
      imageUrl: "/images/generated/bare_rigid_flex.png",
      ctaLabel: "Explore Rigid-Flex",
      ctaHref: "/capability/flex-pcb",
    },
    {
      id: "slide-rf",
      label: "Rogers & Metal Core",
      badge: "RF Microwave · Aluminum",
      title: "Rogers High-Frequency & Thermal Aluminum Substrates",
      description:
        "Low-loss Rogers 4350B/4003C laminates and 1–4 W/m·K insulated metal substrates for RF and power modules.",
      specs: ["Rogers 4350B / 4003C", "1-4 W/m·K IMS", "Controlled Dk"],
      imageUrl: "/images/generated/bare_rogers_rf.png",
      ctaLabel: "View Capabilities",
      ctaHref: "/capability/metal-core",
    },
  ],
  services: [
    {
      id: "pcb-proto",
      name: "Standard PCB",
      tag: "From $5.00",
      desc: "1-32 layers FR-4 prototyping & batch production",
      basePrice: 5.0,
      enabled: true,
    },
    {
      id: "pcb-assembly",
      name: "SMT Assembly",
      tag: "Turnkey SMT",
      desc: "Component sourcing, SMT placement & testing",
      basePrice: 35.0,
      enabled: true,
    },
    {
      id: "flex-pcb",
      name: "Rigid-Flex",
      tag: "Polyimide",
      desc: "Flexible circuits with stiffeners for compact devices",
      basePrice: 45.0,
      enabled: true,
    },
    {
      id: "smt-stencil",
      name: "SMD Stencil",
      tag: "From $8.00",
      desc: "Electropolished stainless steel SMD stencils",
      basePrice: 8.0,
      enabled: true,
    },
  ],
  calculator: {
    widgetTitle: "Instant Quote",
    dimensionsLabel: "Dimensions",
    dimensionsSubLabel: "(L × W)",
    lengthPlaceholder: "Length",
    widthPlaceholder: "Width",
    defaultLength: "100",
    defaultWidth: "100",
    defaultUnit: "mm",
    presetsLabel: "Presets:",
    presets: [
      { label: "100×100", length: "100", width: "100" },
      { label: "50×50", length: "50", width: "50" },
      { label: "80×80", length: "80", width: "80" },
    ],
    layersLabel: "Layers",
    layerUnitLabel: "Layers",
    defaultLayer: "2",
    layerOptions: [
      { value: "1", label: "1L", tag: "Single", price: 5 },
      { value: "2", label: "2L", tag: "Popular", price: 8 },
      { value: "4", label: "4L", tag: "Multilayer", price: 28 },
      { value: "6", label: "6L", tag: "High-Density", price: 58 },
      { value: "8+", label: "8L+", tag: "Advanced", price: 98 },
    ],
    quantityLabel: "Quantity",
    qtyUnitLabel: "pcs",
    defaultQty: "5",
    quantityOptions: ["5", "10", "20", "50", "100", "200"],
    thicknessLabel: "Thickness (mm)",
    thicknessUnitLabel: "mm",
    defaultThickness: "1.6",
    thicknessOptions: ["0.8", "1.0", "1.2", "1.6", "2.0"],
    colorLabel: "Solder Mask Color",
    defaultColor: "Green",
    colorOptions: [
      { name: "Green", label: "Classic Green", hex: "#059669" },
      { name: "Black", label: "Matte Black", hex: "#171717" },
      { name: "Blue", label: "Sapphire Blue", hex: "#2563eb" },
      { name: "Red", label: "Signal Red", hex: "#dc2626" },
      { name: "White", label: "Signal White", hex: "#ffffff" },
      { name: "Yellow", label: "Amber Yellow", hex: "#facc15" },
    ],
    finishLabel: "Surface Finish",
    finishComplianceLabel: "IPC-4552 Compliant",
    defaultFinish: "HASL",
    finishOptions: [
      { id: "HASL", label: "HASL (Lead-Free)", desc: "Standard RoHS finish", fee: 0 },
      { id: "ENIG", label: "ENIG (Immersion Gold)", desc: "Flat surface for fine BGA", fee: 12 },
      { id: "HASL-LEAD", label: "HASL with Lead", desc: "Economy tin-lead", fee: 0 },
    ],
    emailLabel: "Work Email *",
    emailHint: "(Instant quote)",
    emailPlaceholder: "engineer@company.com",
    phoneLabel: "Phone Number",
    phoneHint: "(Urgent CAM inquiry)",
    phonePlaceholder: "+1 (555) 019-2834",
    gerberTitle: "Drop or browse your Gerber zip file",
    gerberSubtitle: "Max 50MB • All files protected with strict NDA confidentiality",
    gerberEmptyText: "No file chosen",
    maxFileSizeMb: 50,
    estPriceLabel: "Est. Price",
    buildLabel: "Build:",
    buildTimeValue: "24-48 Hours",
    dfmLabel: "DFM:",
    dfmValue: "Free CAM Check",
    quoteBtnLabel: "Quote Now",
    dfmBtnLabel: "DFM Review",
  },
  pricing: DEFAULT_QUOTE_PRICING_CONFIG,
};

const cleanText = (val: unknown, fallback: string) =>
  typeof val === "string" && val.trim().length > 0 ? val.trim() : fallback;

const cleanNumber = (val: unknown, fallback: number, min = 0) => {
  const num = Number(val);
  return Number.isFinite(num) && num >= min ? Number(num.toFixed(4)) : fallback;
};

const cleanStringList = (val: unknown, fallback: string[]) => {
  if (!Array.isArray(val)) return fallback;
  const list = val.map((item) => String(item || "").trim()).filter(Boolean);
  return list.length > 0 ? list : fallback;
};

export function mergeHeroSectionConfig(raw?: unknown): HeroSectionConfig {
  const d = DEFAULT_HERO_SECTION_CONFIG;
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;
  const calcSrc = (src.calculator && typeof src.calculator === "object" ? src.calculator : {}) as Record<string, any>;

  const mergedPricing = mergePricingConfig(src.pricing || d.pricing);

  const slides: HeroSlideItem[] = Array.isArray(src.slides) && src.slides.length > 0
    ? src.slides.map((s: any, idx: number) => {
        const fb = d.slides[idx % d.slides.length];
        return {
          id: cleanText(s?.id, `slide-${idx + 1}`),
          label: cleanText(s?.label, fb.label),
          badge: cleanText(s?.badge, fb.badge),
          title: cleanText(s?.title, fb.title),
          description: cleanText(s?.description, fb.description),
          specs: cleanStringList(s?.specs, fb.specs),
          imageUrl: cleanText(s?.imageUrl, fb.imageUrl),
          ctaLabel: cleanText(s?.ctaLabel, fb.ctaLabel),
          ctaHref: cleanText(s?.ctaHref, fb.ctaHref),
        };
      })
    : d.slides;

  const services: HeroServiceItem[] = Array.isArray(src.services) && src.services.length > 0
    ? src.services.map((svc: any, idx: number) => {
        const fb = d.services[idx % d.services.length];
        return {
          id: cleanText(svc?.id, fb.id),
          name: cleanText(svc?.name, fb.name),
          tag: cleanText(svc?.tag, fb.tag),
          desc: cleanText(svc?.desc, fb.desc),
          basePrice: cleanNumber(svc?.basePrice, fb.basePrice),
          enabled: typeof svc?.enabled === "boolean" ? svc.enabled : true,
        };
      })
    : d.services;

  const presets: HeroPresetItem[] = Array.isArray(calcSrc.presets) && calcSrc.presets.length > 0
    ? calcSrc.presets.map((p: any, idx: number) => {
        const fb = d.calculator.presets[idx % d.calculator.presets.length];
        const length = cleanText(p?.length, fb.length);
        const width = cleanText(p?.width, fb.width);
        return {
          label: cleanText(p?.label, `${length}×${width}`),
          length,
          width,
        };
      })
    : d.calculator.presets;

  const layerOptions: HeroLayerOption[] = Array.isArray(calcSrc.layerOptions) && calcSrc.layerOptions.length > 0
    ? calcSrc.layerOptions.map((l: any, idx: number) => {
        const fb = d.calculator.layerOptions[idx % d.calculator.layerOptions.length];
        return {
          value: cleanText(l?.value, fb.value),
          label: cleanText(l?.label, fb.label),
          tag: cleanText(l?.tag, fb.tag),
          price: cleanNumber(l?.price, fb.price),
        };
      })
    : d.calculator.layerOptions;

  const colorOptions: HeroColorOption[] = Array.isArray(calcSrc.colorOptions) && calcSrc.colorOptions.length > 0
    ? calcSrc.colorOptions.map((c: any, idx: number) => {
        const fb = d.calculator.colorOptions[idx % d.calculator.colorOptions.length];
        return {
          name: cleanText(c?.name, fb.name),
          label: cleanText(c?.label, fb.label),
          hex: cleanText(c?.hex, fb.hex),
        };
      })
    : d.calculator.colorOptions;

  const finishOptions: HeroFinishOption[] = Array.isArray(calcSrc.finishOptions) && calcSrc.finishOptions.length > 0
    ? calcSrc.finishOptions.map((f: any, idx: number) => {
        const fb = d.calculator.finishOptions[idx % d.calculator.finishOptions.length];
        return {
          id: cleanText(f?.id, fb.id),
          label: cleanText(f?.label, fb.label),
          desc: cleanText(f?.desc, fb.desc),
          fee: cleanNumber(f?.fee, fb.fee),
        };
      })
    : d.calculator.finishOptions;

  const promoCards: HeroPromoCardItem[] = Array.isArray(src.promoCards) && src.promoCards.length > 0
    ? src.promoCards.slice(0, 2).map((card: any, idx: number) => {
        const fb = d.promoCards[idx % d.promoCards.length];
        return {
          id: cleanText(card?.id, fb.id),
          priceText: cleanText(card?.priceText, fb.priceText),
          title: cleanText(card?.title, fb.title),
          subtitle: cleanText(card?.subtitle, fb.subtitle),
          imageUrl: cleanText(card?.imageUrl, fb.imageUrl),
          serviceId: cleanText(card?.serviceId, fb.serviceId),
        };
      })
    : d.promoCards;

  return {
    eyebrow: cleanText(src.eyebrow, d.eyebrow),
    headline: cleanText(src.headline, d.headline),
    subheadline: cleanText(src.subheadline, d.subheadline),
    primaryCtaLabel: cleanText(src.primaryCtaLabel, d.primaryCtaLabel),
    primaryCtaHref: cleanText(src.primaryCtaHref, d.primaryCtaHref),
    secondaryCtaLabel: cleanText(src.secondaryCtaLabel, d.secondaryCtaLabel),
    secondaryCtaHref: cleanText(src.secondaryCtaHref, d.secondaryCtaHref),
    autoplayDelayMs: Math.max(1500, cleanNumber(src.autoplayDelayMs, d.autoplayDelayMs, 1500)),
    showSlideOverlay: typeof src.showSlideOverlay === "boolean" ? src.showSlideOverlay : d.showSlideOverlay,
    promoCards,
    trustBadges: cleanStringList(src.trustBadges, d.trustBadges),
    ndaLabel: cleanText(src.ndaLabel, d.ndaLabel),
    slides,
    services,
    calculator: {
      widgetTitle: cleanText(calcSrc.widgetTitle, d.calculator.widgetTitle),
      dimensionsLabel: cleanText(calcSrc.dimensionsLabel, d.calculator.dimensionsLabel),
      dimensionsSubLabel: cleanText(calcSrc.dimensionsSubLabel, d.calculator.dimensionsSubLabel),
      lengthPlaceholder: cleanText(calcSrc.lengthPlaceholder, d.calculator.lengthPlaceholder),
      widthPlaceholder: cleanText(calcSrc.widthPlaceholder, d.calculator.widthPlaceholder),
      defaultLength: cleanText(calcSrc.defaultLength, d.calculator.defaultLength),
      defaultWidth: cleanText(calcSrc.defaultWidth, d.calculator.defaultWidth),
      defaultUnit: calcSrc.defaultUnit === "inch" ? "inch" : "mm",
      presetsLabel: cleanText(calcSrc.presetsLabel, d.calculator.presetsLabel),
      presets,
      layersLabel: cleanText(calcSrc.layersLabel, d.calculator.layersLabel),
      layerUnitLabel: cleanText(calcSrc.layerUnitLabel, d.calculator.layerUnitLabel),
      defaultLayer: cleanText(calcSrc.defaultLayer, d.calculator.defaultLayer),
      layerOptions,
      quantityLabel: cleanText(calcSrc.quantityLabel, d.calculator.quantityLabel),
      qtyUnitLabel: cleanText(calcSrc.qtyUnitLabel, d.calculator.qtyUnitLabel),
      defaultQty: cleanText(calcSrc.defaultQty, d.calculator.defaultQty),
      quantityOptions: cleanStringList(calcSrc.quantityOptions, d.calculator.quantityOptions),
      thicknessLabel: cleanText(calcSrc.thicknessLabel, d.calculator.thicknessLabel),
      thicknessUnitLabel: cleanText(calcSrc.thicknessUnitLabel, d.calculator.thicknessUnitLabel),
      defaultThickness: cleanText(calcSrc.defaultThickness, d.calculator.defaultThickness),
      thicknessOptions: cleanStringList(calcSrc.thicknessOptions, d.calculator.thicknessOptions),
      colorLabel: cleanText(calcSrc.colorLabel, d.calculator.colorLabel),
      defaultColor: cleanText(calcSrc.defaultColor, d.calculator.defaultColor),
      colorOptions,
      finishLabel: cleanText(calcSrc.finishLabel, d.calculator.finishLabel),
      finishComplianceLabel: cleanText(calcSrc.finishComplianceLabel, d.calculator.finishComplianceLabel),
      defaultFinish: cleanText(calcSrc.defaultFinish, d.calculator.defaultFinish),
      finishOptions,
      emailLabel: cleanText(calcSrc.emailLabel, d.calculator.emailLabel),
      emailHint: cleanText(calcSrc.emailHint, d.calculator.emailHint),
      emailPlaceholder: cleanText(calcSrc.emailPlaceholder, d.calculator.emailPlaceholder),
      phoneLabel: cleanText(calcSrc.phoneLabel, d.calculator.phoneLabel),
      phoneHint: cleanText(calcSrc.phoneHint, d.calculator.phoneHint),
      phonePlaceholder: cleanText(calcSrc.phonePlaceholder, d.calculator.phonePlaceholder),
      gerberTitle: cleanText(calcSrc.gerberTitle, d.calculator.gerberTitle),
      gerberSubtitle: cleanText(calcSrc.gerberSubtitle, d.calculator.gerberSubtitle),
      gerberEmptyText: cleanText(calcSrc.gerberEmptyText, d.calculator.gerberEmptyText),
      maxFileSizeMb: Math.max(1, cleanNumber(calcSrc.maxFileSizeMb, d.calculator.maxFileSizeMb, 1)),
      estPriceLabel: cleanText(calcSrc.estPriceLabel, d.calculator.estPriceLabel),
      buildLabel: cleanText(calcSrc.buildLabel, d.calculator.buildLabel),
      buildTimeValue: cleanText(calcSrc.buildTimeValue, d.calculator.buildTimeValue),
      dfmLabel: cleanText(calcSrc.dfmLabel, d.calculator.dfmLabel),
      dfmValue: cleanText(calcSrc.dfmValue, d.calculator.dfmValue),
      quoteBtnLabel: cleanText(calcSrc.quoteBtnLabel, d.calculator.quoteBtnLabel),
      dfmBtnLabel: cleanText(calcSrc.dfmBtnLabel, d.calculator.dfmBtnLabel),
    },
    pricing: mergedPricing,
  };
}

export function calculateHeroPriceFromConfig(
  input: {
    serviceId: string;
    length: number;
    width: number;
    unit: "mm" | "inch";
    layerValue: string;
    qty: number;
    thickness: number;
    surfaceFinishId: string;
  },
  config: HeroSectionConfig
): number {
  const matchedLayer = config.calculator.layerOptions.find((l) => l.value === input.layerValue);
  const matchedFinish = config.calculator.finishOptions.find((f) => f.id === input.surfaceFinishId);
  const matchedService = config.services.find((s) => s.id === input.serviceId);
  const numericLayers = Number(String(input.layerValue).replace("+", "")) || 2;

  // Build effective pricing config respecting Super Admin per-option prices & fees
  const effectivePricing: QuotePricingConfig = {
    ...config.pricing,
    pcbAssemblyBaseFee:
      config.services.find((s) => s.id === "pcb-assembly")?.basePrice ??
      config.pricing.pcbAssemblyBaseFee,
    rigidFlexBaseFee:
      config.services.find((s) => s.id === "flex-pcb")?.basePrice ??
      config.pricing.rigidFlexBaseFee,
    smdStencilPrice:
      config.services.find((s) => s.id === "smt-stencil")?.basePrice ??
      config.pricing.smdStencilPrice,
    promoPrice:
      input.serviceId === "pcb-proto" && matchedService
        ? matchedService.basePrice
        : config.pricing.promoPrice,
  };

  if (matchedLayer) {
    if (numericLayers === 1) effectivePricing.layerPrices = { ...effectivePricing.layerPrices, layer1: matchedLayer.price };
    else if (numericLayers === 2) effectivePricing.layerPrices = { ...effectivePricing.layerPrices, layer2: matchedLayer.price };
    else if (numericLayers <= 4) effectivePricing.layerPrices = { ...effectivePricing.layerPrices, layer4: matchedLayer.price };
    else if (numericLayers <= 6) effectivePricing.layerPrices = { ...effectivePricing.layerPrices, layer6: matchedLayer.price };
    else effectivePricing.layerPrices = { ...effectivePricing.layerPrices, layer8Plus: matchedLayer.price };
  }

  if (matchedFinish) {
    effectivePricing.finishFees = {
      ...effectivePricing.finishFees,
      [matchedFinish.id]: matchedFinish.fee,
    };
  }

  return calculateHeroQuotePrice(
    {
      serviceId: input.serviceId,
      length: input.length,
      width: input.width,
      unit: input.unit,
      layers: numericLayers,
      qty: input.qty,
      thickness: input.thickness,
      surfaceFinish: input.surfaceFinishId,
    },
    effectivePricing
  );
}
