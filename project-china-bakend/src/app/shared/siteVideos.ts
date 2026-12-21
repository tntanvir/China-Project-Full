export interface SiteVideoItem {
    id: string;
    slotKey: string;
    section: "Cleanroom Plant" | "Website Sections";
    title: string;
    subtitle: string;
    youtubeUrl: string;
    isCore?: boolean;
}

export const SITE_VIDEOS_SETTING_KEY = "site_youtube_videos_v1";

export const DEFAULT_SITE_VIDEOS: SiteVideoItem[] = [
    {
        id: "vid-plant-tour",
        slotKey: "plant_tour",
        section: "Cleanroom Plant",
        title: "Automated Cleanroom Bare PCB Plant Tour",
        subtitle: "Yanqian Industrial Cluster, Wuping • 1080p HD",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU",
        isCore: true,
    },
    {
        id: "vid-cleanroom-ldi",
        slotKey: "cleanroom_ldi",
        section: "Cleanroom Plant",
        title: "Zone 01: LDI Cleanroom Imaging & Photolithography",
        subtitle: "ISO Class 7 Yellow Room • Sub-3mil Copper Traces",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU&t=18s",
        isCore: true,
    },
    {
        id: "vid-cleanroom-drilling",
        slotKey: "cleanroom_drilling",
        section: "Cleanroom Plant",
        title: "Zone 02: High-Speed CNC & UV Laser Drilling",
        subtitle: "250,000 RPM Spindles • Any-Layer HDI Microvias",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU&t=42s",
        isCore: true,
    },
    {
        id: "vid-cleanroom-plating",
        slotKey: "cleanroom_plating",
        section: "Cleanroom Plant",
        title: "Zone 03: VCP Copper & ENIG Gold Plating",
        subtitle: "Vertical Continuous Plating • IPC-4552A Gold Finish",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU&t=68s",
        isCore: true,
    },
    {
        id: "vid-cleanroom-testing",
        slotKey: "cleanroom_testing",
        section: "Cleanroom Plant",
        title: "Zone 04: 100% AOI & Flying Probe E-Test Lab",
        subtitle: "CAD Netlist Verification • Polar Si9000 TDR",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU&t=96s",
        isCore: true,
    },
    {
        id: "vid-about-company",
        slotKey: "about_company",
        section: "Website Sections",
        title: "About FT PCB — Direct Factory Overview",
        subtitle: "Wuping Feitian Electronic Technology Co., Ltd.",
        youtubeUrl: "https://youtu.be/NKwhK6o_jHo",
        isCore: true,
    },
    {
        id: "vid-capability-overview",
        slotKey: "capability_overview",
        section: "Website Sections",
        title: "Bare PCB Manufacturing Capabilities Overview",
        subtitle: "1–32 Layers • HDI • Rigid-Flex • Metal Core",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU",
        isCore: true,
    },
    {
        id: "vid-quality-testing",
        slotKey: "quality_testing",
        section: "Website Sections",
        title: "Quality Control & Electrical Testing Lab",
        subtitle: "100% Flying Probe • AOI • Cross-Section Analysis",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU&t=68s",
        isCore: true,
    },
    {
        id: "vid-products-showcase",
        slotKey: "products_showcase",
        section: "Website Sections",
        title: "FT PCB Product Families Showcase",
        subtitle: "High-TG FR-4 • Heavy Copper • Rogers RF Boards",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU&t=18s",
        isCore: true,
    },
    {
        id: "vid-support-center",
        slotKey: "support_center",
        section: "Website Sections",
        title: "Engineering & CAM Support Center",
        subtitle: "2-Hour Free DFM Review & Dedicated Account Desk",
        youtubeUrl: "https://www.youtube.com/watch?v=sR4ps1HVdGU&t=42s",
        isCore: true,
    },
];

export function normalizeYoutubeUrl(input: string | undefined | null): string {
    const raw = (input ?? "").trim();
    if (!raw) return "";
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
        return `https://www.youtube.com/watch?v=${raw}`;
    }
    if (!/^https?:\/\//i.test(raw)) {
        return `https://${raw}`;
    }
    return raw;
}

export function sanitizeSiteVideo(
    payload: Record<string, any>,
    existing?: SiteVideoItem,
): SiteVideoItem {
    const rawSection = String(payload.section ?? existing?.section ?? "Website Sections");
    const section: "Cleanroom Plant" | "Website Sections" =
        rawSection === "Cleanroom Plant" ? "Cleanroom Plant" : "Website Sections";

    const rawSlotKey = String(payload.slotKey ?? existing?.slotKey ?? "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, "_")
        .replace(/^_+|_+$/g, "");

    const title = String(payload.title ?? existing?.title ?? "Untitled Video").trim();
    const subtitle = String(payload.subtitle ?? existing?.subtitle ?? "").trim();
    const youtubeUrl = normalizeYoutubeUrl(payload.youtubeUrl ?? existing?.youtubeUrl ?? "");

    const id =
        existing?.id ||
        (typeof payload.id === "string" && payload.id.trim()
            ? payload.id.trim()
            : `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);

    const slotKey =
        existing?.isCore
            ? existing.slotKey
            : rawSlotKey ||
              title
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "_")
                  .replace(/^_+|_+$/g, "")
                  .slice(0, 40) ||
              `custom_${Date.now()}`;

    return {
        id,
        slotKey,
        section,
        title: title || "Untitled Video",
        subtitle,
        youtubeUrl: youtubeUrl || "https://www.youtube.com/watch?v=sR4ps1HVdGU",
        isCore: Boolean(existing?.isCore),
    };
}

export function mergeSiteVideos(raw: unknown): SiteVideoItem[] {
    if (!Array.isArray(raw) || raw.length === 0) {
        return DEFAULT_SITE_VIDEOS;
    }

    const sanitized: SiteVideoItem[] = [];
    const seenSlots = new Set<string>();

    for (const item of raw) {
        if (!item || typeof item !== "object") continue;
        const rec = item as Record<string, any>;
        const slotKey = String(rec.slotKey ?? "").trim();
        const defaultMatch = DEFAULT_SITE_VIDEOS.find(
            (d) => d.slotKey === slotKey || d.id === rec.id,
        );
        const clean = sanitizeSiteVideo(rec, defaultMatch);
        if (seenSlots.has(clean.slotKey)) continue;
        seenSlots.add(clean.slotKey);
        sanitized.push(clean);
    }

    // Ensure all core default slots remain present
    for (const def of DEFAULT_SITE_VIDEOS) {
        if (!seenSlots.has(def.slotKey)) {
            sanitized.push(def);
        }
    }

    return sanitized;
}
