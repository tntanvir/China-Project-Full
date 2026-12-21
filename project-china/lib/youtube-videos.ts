export interface SiteVideoItem {
  id: string;
  slotKey: string;
  section: "Cleanroom Plant" | "Website Sections";
  title: string;
  subtitle: string;
  youtubeUrl: string;
  isCore?: boolean;
}

export const pcbYoutubeEmbedUrls = [
  "https://www.youtube.com/embed/sR4ps1HVdGU?rel=0&modestbranding=1",
  "https://www.youtube.com/embed/sR4ps1HVdGU?rel=0&modestbranding=1&start=18",
  "https://www.youtube.com/embed/sR4ps1HVdGU?rel=0&modestbranding=1&start=42",
  "https://www.youtube.com/embed/sR4ps1HVdGU?rel=0&modestbranding=1&start=68",
  "https://www.youtube.com/embed/sR4ps1HVdGU?rel=0&modestbranding=1&start=96",
];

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

function parseStartSeconds(raw: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (/^\d+$/.test(trimmed)) return parseInt(trimmed, 10);
  const match = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (!match) return null;
  const h = parseInt(match[1] || "0", 10);
  const m = parseInt(match[2] || "0", 10);
  const s = parseInt(match[3] || "0", 10);
  const total = h * 3600 + m * 60 + s;
  return total > 0 ? total : null;
}

export function extractYoutubeVideoId(input: string | undefined | null): string | null {
  const raw = (input ?? "").trim();
  if (!raw) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;

  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(withProto);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const seg = url.pathname.split("/").filter(Boolean)[0];
      return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
    }

    if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const parts = url.pathname.split("/").filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === "embed" || p === "shorts" || p === "live" || p === "v");
      if (markerIdx >= 0 && parts[markerIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    const regexMatch = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    if (regexMatch) return regexMatch[1];
  }

  return null;
}

export function toYoutubeEmbedUrl(rawUrl: string | undefined | null): string {
  const raw = (rawUrl ?? "").trim();
  const id = extractYoutubeVideoId(raw);
  if (!id) return pcbYoutubeEmbedUrls[0];

  let startSec: number | null = null;
  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(withProto);
    startSec = parseStartSeconds(url.searchParams.get("start") || url.searchParams.get("t"));
  } catch {
    startSec = null;
  }

  const base = `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`;
  return startSec && startSec > 0 ? `${base}&start=${startSec}` : base;
}

export function getYoutubeThumbnailUrl(rawUrl: string | undefined | null): string | null {
  const id = extractYoutubeVideoId(rawUrl);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function resolveSiteVideo(
  videos: SiteVideoItem[],
  slotKeyOrTitle?: string,
  fallbackSlot = "plant_tour",
): SiteVideoItem {
  const list = videos.length > 0 ? videos : DEFAULT_SITE_VIDEOS;
  const q = (slotKeyOrTitle ?? "").trim().toLowerCase();

  // Direct slot key match
  const exact = list.find((v) => v.slotKey.toLowerCase() === q);
  if (exact) return exact;

  // Heuristic match from section/panel title
  const matchKey = q.includes("about") || q.includes("company")
    ? "about_company"
    : q.includes("capab")
      ? "capability_overview"
      : q.includes("qa") || q.includes("quality") || q.includes("test")
        ? "quality_testing"
        : q.includes("support") || q.includes("contact")
          ? "support_center"
          : q.includes("product")
            ? "products_showcase"
            : q.includes("ldi")
              ? "cleanroom_ldi"
              : q.includes("drill")
                ? "cleanroom_drilling"
                : q.includes("plat") || q.includes("enig")
                  ? "cleanroom_plating"
                  : fallbackSlot;

  return (
    list.find((v) => v.slotKey === matchKey) ||
    list.find((v) => v.slotKey === fallbackSlot) ||
    DEFAULT_SITE_VIDEOS[0]
  );
}

export function getPcbYoutubeEmbedUrl(seed = "pcb-video", offset = 0) {
  const hash = Array.from(seed).reduce(
    (total, character) => total + character.charCodeAt(0),
    offset * 37,
  );

  return pcbYoutubeEmbedUrls[Math.abs(hash) % pcbYoutubeEmbedUrls.length];
}
