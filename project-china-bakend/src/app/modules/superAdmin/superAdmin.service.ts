import { UserRole, UserStatus, PaymentStatus, OrderStatus } from "@prisma/client";
import httpStatus from "http-status";
import ApiError from "../../errors/ApiError";
import { fileUploader } from "../../helper/fileUploader";
import { prisma } from "../../shared/prisma";
import {
    DEFAULT_HERO_SECTION_CONFIG,
    HERO_CONFIG_SETTING_KEY,
    mergeHeroSectionConfig,
    type HeroSectionConfig,
    type HeroSlideItem,
} from "../../shared/heroConfig";
import { mergePricingConfig, QUOTE_PRICING_SETTING_KEY } from "../../shared/pricingConfig";

const getOverview = async () => {
    const [
        totalOrders,
        totalProducts,
        totalCustomers,
        totalAdmins,
        payments,
        pendingOrders,
        deliveredOrders,
        lowStockProducts,
        recentOrders,
        recentPayments,
        orderStatusGroups,
        productStatusGroups,
    ] = await Promise.all([
        prisma.order.count(),
        prisma.product.count(),
        prisma.user.count({ where: { role: UserRole.CUSTOMER } }),
        prisma.user.count({ where: { role: UserRole.ADMIN } }),
        prisma.payment.findMany({ select: { amount: true, status: true, method: true, createdAt: true, currency: true } }),
        prisma.order.count({ where: { status: OrderStatus.PENDING } }),
        prisma.order.count({ where: { status: OrderStatus.DELIVERED } }),
        prisma.product.count({ where: { stock: { lte: 10 } } }),
        prisma.order.findMany({
            orderBy: { createdAt: "desc" },
            take: 8,
            select: {
                id: true,
                status: true,
                totalAmount: true,
                paymentStatus: true,
                createdAt: true,
                user: { select: { id: true, name: true, email: true, phone: true } },
                inquiry: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        phone: true,
                        boardType: true,
                        description: true,
                    },
                },
            },
        }),
        prisma.payment.findMany({
            orderBy: { createdAt: "desc" },
            take: 8,
            select: {
                id: true,
                orderId: true,
                amount: true,
                currency: true,
                method: true,
                status: true,
                createdAt: true,
            },
        }),
        prisma.order.groupBy({
            by: ["status"],
            _count: { status: true },
        }),
        prisma.product.groupBy({
            by: ["status"],
            _count: { status: true },
        }),
    ]);

    const paidPayments = payments.filter((payment) => payment.status === PaymentStatus.PAID);
    const totalRevenue = paidPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const monthlyRevenue = paidPayments.reduce<Record<string, number>>((acc, payment) => {
        const date = new Date(payment.createdAt);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        acc[key] = (acc[key] || 0) + Number(payment.amount || 0);
        return acc;
    }, {});

    return {
        totals: {
            revenue: totalRevenue,
            orders: totalOrders,
            products: totalProducts,
            customers: totalCustomers,
            admins: totalAdmins,
            pendingOrders,
            deliveredOrders,
            lowStockProducts,
            transactions: payments.length,
        },
        monthlyRevenue: Object.entries(monthlyRevenue)
            .map(([month, revenue]) => ({ month, revenue }))
            .sort((a, b) => a.month.localeCompare(b.month)),
        paymentMethods: payments.reduce<Record<string, number>>((acc, payment) => {
            acc[payment.method] = (acc[payment.method] || 0) + 1;
            return acc;
        }, {}),
        orderStatus: orderStatusGroups.map((item) => ({ status: item.status, count: item._count.status })),
        productStatus: productStatusGroups.map((item) => ({ status: item.status, count: item._count.status })),
        recentOrders,
        recentPayments,
    };
};

const getSettings = async (group?: string) => {
    return prisma.systemSetting.findMany({
        where: group ? { group } : undefined,
        orderBy: [{ group: "asc" }, { key: "asc" }],
    });
};

const upsertSetting = async (payload: { key: string; value: unknown; group?: string; updatedBy?: string }) => {
    return prisma.systemSetting.upsert({
        where: { key: payload.key },
        update: {
            value: payload.value as object,
            group: payload.group || "GENERAL",
            updatedBy: payload.updatedBy,
        },
        create: {
            key: payload.key,
            value: payload.value as object,
            group: payload.group || "GENERAL",
            updatedBy: payload.updatedBy,
        },
    });
};

const getAuditLogs = async () => {
    return prisma.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                },
            },
        },
    });
};

const getSecurityCenter = async () => {
    const [blockedUsers, inactiveUsers, recentLogins, failedSecurityEvents] = await Promise.all([
        prisma.user.count({ where: { status: UserStatus.BLOCKED } }),
        prisma.user.count({ where: { status: UserStatus.INACTIVE } }),
        prisma.user.findMany({
            where: { lastLoginAt: { not: null } },
            orderBy: { lastLoginAt: "desc" },
            take: 20,
            select: { id: true, email: true, name: true, role: true, status: true, lastLoginAt: true, lastLoginIp: true },
        }),
        prisma.activityLog.findMany({
            where: {
                OR: [
                    { action: { contains: "FAILED" } },
                    { action: { contains: "SECURITY" } },
                    { action: { contains: "LOGIN" } },
                ],
            },
            orderBy: { createdAt: "desc" },
            take: 50,
            include: { user: { select: { id: true, email: true, name: true, role: true } } },
        }),
    ]);

    return {
        summary: { blockedUsers, inactiveUsers, recentLogins: recentLogins.length, securityEvents: failedSecurityEvents.length },
        recentLogins,
        events: failedSecurityEvents,
    };
};

const getMonitoring = async () => {
    const [users, products, orders, payments, settings] = await Promise.all([
        prisma.user.count(),
        prisma.product.count(),
        prisma.order.count(),
        prisma.payment.count(),
        prisma.systemSetting.count(),
    ]);

    return {
        api: { status: "UP", checkedAt: new Date().toISOString() },
        database: { status: "UP", models: { users, products, orders, payments, settings } },
        application: { status: "UP", environment: process.env.NODE_ENV || "development" },
    };
};

const syncPricingFromHero = (heroConfig: HeroSectionConfig) => {
    const basePricing = mergePricingConfig(heroConfig.pricing);
    const stdSvc = heroConfig.services.find((s) => s.id === "pcb-proto");
    const smtSvc = heroConfig.services.find((s) => s.id === "pcb-assembly");
    const flexSvc = heroConfig.services.find((s) => s.id === "flex-pcb");
    const stencilSvc = heroConfig.services.find((s) => s.id === "smt-stencil");

    const l1 = heroConfig.calculator.layerOptions.find((l) => l.value === "1");
    const l2 = heroConfig.calculator.layerOptions.find((l) => l.value === "2");
    const l4 = heroConfig.calculator.layerOptions.find((l) => l.value === "4");
    const l6 = heroConfig.calculator.layerOptions.find((l) => l.value === "6");
    const l8 = heroConfig.calculator.layerOptions.find((l) => l.value === "8+" || l.value === "8");

    const hasl = heroConfig.calculator.finishOptions.find((f) => f.id === "HASL");
    const enig = heroConfig.calculator.finishOptions.find((f) => f.id === "ENIG");
    const haslLead = heroConfig.calculator.finishOptions.find((f) => f.id === "HASL-LEAD");

    return {
        ...basePricing,
        promoPrice: stdSvc ? stdSvc.basePrice : basePricing.promoPrice,
        pcbAssemblyBaseFee: smtSvc ? smtSvc.basePrice : basePricing.pcbAssemblyBaseFee,
        pcbAssemblyTag: smtSvc ? smtSvc.tag : basePricing.pcbAssemblyTag,
        rigidFlexBaseFee: flexSvc ? flexSvc.basePrice : basePricing.rigidFlexBaseFee,
        rigidFlexTag: flexSvc ? flexSvc.tag : basePricing.rigidFlexTag,
        smdStencilPrice: stencilSvc ? stencilSvc.basePrice : basePricing.smdStencilPrice,
        buildTimeLabel: heroConfig.calculator.buildTimeValue,
        dfmCheckLabel: heroConfig.calculator.dfmValue,
        layerPrices: {
            ...basePricing.layerPrices,
            layer1: l1 ? l1.price : basePricing.layerPrices.layer1,
            layer2: l2 ? l2.price : basePricing.layerPrices.layer2,
            layer4: l4 ? l4.price : basePricing.layerPrices.layer4,
            layer6: l6 ? l6.price : basePricing.layerPrices.layer6,
            layer8Plus: l8 ? l8.price : basePricing.layerPrices.layer8Plus,
        },
        finishFees: {
            ...basePricing.finishFees,
            HASL: hasl ? hasl.fee : basePricing.finishFees.HASL,
            ENIG: enig ? enig.fee : basePricing.finishFees.ENIG,
            "HASL-LEAD": haslLead ? haslLead.fee : basePricing.finishFees["HASL-LEAD"],
        },
    };
};

const getHeroConfig = async (): Promise<HeroSectionConfig> => {
    const [heroRow, pricingRow] = await Promise.all([
        prisma.systemSetting.findUnique({ where: { key: HERO_CONFIG_SETTING_KEY } }),
        prisma.systemSetting.findUnique({ where: { key: QUOTE_PRICING_SETTING_KEY } }),
    ]);
    return mergeHeroSectionConfig(heroRow?.value, mergePricingConfig(pricingRow?.value));
};

const saveHeroConfigRecord = async (config: HeroSectionConfig, updatedBy?: string) => {
    const syncedPricing = syncPricingFromHero(config);
    const nextConfig: HeroSectionConfig = { ...config, pricing: syncedPricing };

    await Promise.all([
        prisma.systemSetting.upsert({
            where: { key: HERO_CONFIG_SETTING_KEY },
            update: { value: nextConfig as object, group: "HERO", updatedBy },
            create: { key: HERO_CONFIG_SETTING_KEY, value: nextConfig as object, group: "HERO", updatedBy },
        }),
        prisma.systemSetting.upsert({
            where: { key: QUOTE_PRICING_SETTING_KEY },
            update: { value: syncedPricing as object, group: "PRICING", updatedBy },
            create: { key: QUOTE_PRICING_SETTING_KEY, value: syncedPricing as object, group: "PRICING", updatedBy },
        }),
    ]);

    return nextConfig;
};

const updateHeroConfig = async (payload: unknown, updatedBy?: string): Promise<HeroSectionConfig> => {
    const current = await getHeroConfig();
    const src = (payload && typeof payload === "object" ? payload : {}) as Record<string, any>;
    const merged = mergeHeroSectionConfig({
        ...current,
        ...src,
        calculator: { ...current.calculator, ...(src.calculator || {}) },
        pricing: { ...current.pricing, ...(src.pricing || {}) },
    });
    return saveHeroConfigRecord(merged, updatedBy);
};

const parseSpecsField = (rawSpecs: unknown): string[] => {
    if (Array.isArray(rawSpecs)) {
        return rawSpecs.map((item) => String(item || "").trim()).filter(Boolean);
    }
    if (typeof rawSpecs === "string") {
        try {
            const parsed = JSON.parse(rawSpecs);
            if (Array.isArray(parsed)) {
                return parsed.map((item) => String(item || "").trim()).filter(Boolean);
            }
        } catch {
            return rawSpecs.split(",").map((item) => item.trim()).filter(Boolean);
        }
    }
    return [];
};

const createHeroSlide = async (
    payload: Record<string, any>,
    file?: Express.Multer.File,
    updatedBy?: string,
) => {
    if (!file?.path) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Please upload a background image for the hero slide.");
    }

    const uploaded = await fileUploader.uploadToCloudinary(file.path, "hero-slides");
    const current = await getHeroConfig();

    const newSlide: HeroSlideItem = {
        id: `slide-${Date.now()}`,
        label: String(payload.label || "Featured PCB").trim(),
        badge: String(payload.badge || "Factory Direct").trim(),
        title: String(payload.title || "Precision PCB Fabrication & Turnkey PCBA").trim(),
        description: String(payload.description || "High-precision multilayer PCBs and SMT assembly.").trim(),
        specs: parseSpecsField(payload.specs),
        imageUrl: uploaded.url,
        ctaLabel: String(payload.ctaLabel || "Configure Quote").trim(),
        ctaHref: String(payload.ctaHref || "/pcb-quote").trim(),
    };

    const next = await saveHeroConfigRecord(
        { ...current, slides: [...current.slides, newSlide] },
        updatedBy,
    );

    return { slide: newSlide, config: next };
};

const updateHeroSlide = async (
    slideId: string,
    payload: Record<string, any>,
    file?: Express.Multer.File,
    updatedBy?: string,
) => {
    const current = await getHeroConfig();
    const index = current.slides.findIndex((slide) => slide.id === slideId);
    if (index === -1) {
        throw new ApiError(httpStatus.NOT_FOUND, "Hero slide not found.");
    }

    let nextImageUrl = current.slides[index].imageUrl;
    if (file?.path) {
        const uploaded = await fileUploader.uploadToCloudinary(file.path, "hero-slides");
        nextImageUrl = uploaded.url;
    }

    const existing = current.slides[index];
    const parsedSpecs = parseSpecsField(payload.specs);
    const updatedSlide: HeroSlideItem = {
        id: existing.id,
        label: payload.label !== undefined ? String(payload.label).trim() : existing.label,
        badge: payload.badge !== undefined ? String(payload.badge).trim() : existing.badge,
        title: payload.title !== undefined ? String(payload.title).trim() : existing.title,
        description: payload.description !== undefined ? String(payload.description).trim() : existing.description,
        specs: parsedSpecs.length > 0 ? parsedSpecs : existing.specs,
        imageUrl: nextImageUrl,
        ctaLabel: payload.ctaLabel !== undefined ? String(payload.ctaLabel).trim() : existing.ctaLabel,
        ctaHref: payload.ctaHref !== undefined ? String(payload.ctaHref).trim() : existing.ctaHref,
    };

    const nextSlides = [...current.slides];
    nextSlides[index] = updatedSlide;

    const next = await saveHeroConfigRecord({ ...current, slides: nextSlides }, updatedBy);
    return { slide: updatedSlide, config: next };
};

const deleteHeroSlide = async (slideId: string, updatedBy?: string) => {
    const current = await getHeroConfig();
    if (current.slides.length <= 1) {
        throw new ApiError(httpStatus.BAD_REQUEST, "At least one hero slide is required.");
    }

    const nextSlides = current.slides.filter((slide) => slide.id !== slideId);
    if (nextSlides.length === current.slides.length) {
        throw new ApiError(httpStatus.NOT_FOUND, "Hero slide not found.");
    }

    return saveHeroConfigRecord({ ...current, slides: nextSlides }, updatedBy);
};

const resetHeroConfig = async (updatedBy?: string) => {
    return saveHeroConfigRecord(DEFAULT_HERO_SECTION_CONFIG, updatedBy);
};

export const SuperAdminService = {
    getOverview,
    getSettings,
    upsertSetting,
    getAuditLogs,
    getSecurityCenter,
    getMonitoring,
    getHeroConfig,
    updateHeroConfig,
    createHeroSlide,
    updateHeroSlide,
    deleteHeroSlide,
    resetHeroConfig,
};
