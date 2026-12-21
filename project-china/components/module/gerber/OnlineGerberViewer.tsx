"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Box,
  Camera,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Cpu,
  Download,
  Eye,
  EyeOff,
  FileArchive,
  FileCheck2,
  Grid3X3,
  Hand,
  Info,
  Layers,
  Loader2,
  Maximize,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  RotateCw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Upload,
  UploadCloud,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import {
  GERBER_MASK_PRESETS,
  GerberLayerRole,
  GerberSilkscreenColor,
  GerberSurfaceFinish,
  ParsedGerberProject,
  generateDfmHtmlReport,
  loadGerberArchive,
  renderLayerCanvas,
  renderRealisticBoardCanvas,
} from "@/lib/gerber-engine";

const GerberBoard3DPreview = dynamic(
  () => import("@/components/module/gerber/GerberBoard3DPreview"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
        <Loader2 className="size-7 animate-spin text-emerald-400" />
        <span className="text-xs font-mono">Loading 3D PCB Viewport...</span>
      </div>
    ),
  }
);

type ViewTab = "top" | "bottom" | "cad" | "3d";
type LayerFilter = "all" | "top" | "bottom" | "drills";
type RightPanelTab = "specs" | "dfm";
type ActiveTool = "pan" | "measure";

interface MeasurePoint {
  xMm: number;
  yMm: number;
}

const SAMPLE_ZIP_URL = "/samples/Gerber_PCB_Bluetooth_Headset_V0.1_FINAL.zip";
const SAMPLE_ZIP_NAME = "Gerber_PCB_Bluetooth_Headset_V0.1_FINAL.zip";

const SUPPORTED_CAD_TOOLS = [
  "EasyEDA / Pro",
  "KiCad 6 / 7 / 8",
  "Altium Designer",
  "Eagle / Fusion 360",
  "Cadence Allegro",
  "OrCAD PCB",
];

const SUPPORTED_EXTENSIONS = [
  { group: "Copper Layers", exts: ".GTL, .GBL, .G1–.G16, .GL1–.GL16, .F_Cu, .B_Cu" },
  { group: "Solder Mask", exts: ".GTS, .GBS, .STC, .STS, .F_Mask, .B_Mask" },
  { group: "Silkscreen", exts: ".GTO, .GBO, .PLC, .PLS, .F_SilkS, .B_SilkS" },
  { group: "Paste Mask", exts: ".GTP, .GBP, .CRC, .CRS, .F_Paste, .B_Paste" },
  { group: "Board Outline", exts: ".GKO, .GM1, .GML, .OLN, .Edge_Cuts" },
  { group: "Excellon Drills", exts: ".DRL, .XLN, .EXC, .DRD, .TXT (M48)" },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function estimateBasePriceUsd(widthMm: number, heightMm: number, layers: number): number {
  const areaCm2 = (widthMm * heightMm) / 100;
  let base = layers <= 2 ? 5.0 : layers === 4 ? 12.0 : layers === 6 ? 28.0 : 52.0;
  if (areaCm2 > 100) {
    base += (areaCm2 - 100) * (layers <= 2 ? 0.08 : 0.16);
  }
  return Math.max(5, Math.round(base * 100) / 100);
}

function matchesLayerFilter(role: GerberLayerRole, filter: LayerFilter): boolean {
  if (filter === "all") return true;
  if (filter === "top") {
    return (
      role === "top_copper" ||
      role === "top_soldermask" ||
      role === "top_silkscreen" ||
      role === "top_paste" ||
      role === "outline"
    );
  }
  if (filter === "bottom") {
    return (
      role === "bottom_copper" ||
      role === "bottom_soldermask" ||
      role === "bottom_silkscreen" ||
      role === "bottom_paste" ||
      role === "outline"
    );
  }
  return (
    role === "drill_pth" ||
    role === "drill_npth" ||
    role === "drill_via" ||
    role === "drill_drawing" ||
    role === "outline"
  );
}

export default function OnlineGerberViewer() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);

  // Project & Loading state
  const [project, setProject] = useState<ParsedGerberProject | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Viewer Mode & Panel state
  const [viewTab, setViewTab] = useState<ViewTab>("top");
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [rightTab, setRightTab] = useState<RightPanelTab>("specs");
  const [layerFilter, setLayerFilter] = useState<LayerFilter>("all");
  const [cadOpacity, setCadOpacity] = useState(0.82);
  const [visibleLayerIds, setVisibleLayerIds] = useState<Set<string>>(new Set());

  // Appearance state (for Top/Bottom realistic & 3D views)
  const [maskPresetId, setMaskPresetId] = useState("green");
  const [surfaceFinish, setSurfaceFinish] = useState<GerberSurfaceFinish>("enig");
  const [silkscreenColor, setSilkscreenColor] = useState<GerberSilkscreenColor>("White");
  const [showDrills, setShowDrills] = useState(true);
  const [showSilkscreen, setShowSilkscreen] = useState(true);
  const [showPaste, setShowPaste] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [unit, setUnit] = useState<"mm" | "mil">("mm");

  // Viewport Transform state
  const [activeTool, setActiveTool] = useState<ActiveTool>("pan");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [rotationDeg, setRotationDeg] = useState(0);
  const [cursorMm, setCursorMm] = useState<MeasurePoint | null>(null);
  const [measurePts, setMeasurePts] = useState<MeasurePoint[]>([]);

  const isPanningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0, origPanX: 0, origPanY: 0 });

  const activeMaskPreset = useMemo(
    () => GERBER_MASK_PRESETS.find((m) => m.id === maskPresetId) || GERBER_MASK_PRESETS[0],
    [maskPresetId]
  );

  // Offscreen rendered layer cache for CAD view
  const cadLayerCanvases = useMemo(() => {
    if (!project) return new Map<string, { canvas: HTMLCanvasElement; scale: number; padPx: number }>();
    const map = new Map<string, { canvas: HTMLCanvasElement; scale: number; padPx: number }>();
    for (const layer of project.layers) {
      map.set(
        layer.id,
        renderLayerCanvas(layer, project.bounds, {
          color: layer.color,
          maxSizePx: 1800,
          padPx: 36,
        })
      );
    }
    return map;
  }, [project]);

  // Offscreen rendered realistic Top & Bottom boards (with padPx=36 for crisp 2D)
  const realisticTop = useMemo(() => {
    if (!project) return null;
    return renderRealisticBoardCanvas(
      project,
      "top",
      {
        solderMaskHex: activeMaskPreset.hex,
        surfaceFinish,
        silkscreenColor,
        showPaste,
        showDrills,
        showSilkscreen,
        showOutline: true,
      },
      1800,
      36
    );
  }, [project, activeMaskPreset.hex, surfaceFinish, silkscreenColor, showPaste, showDrills, showSilkscreen]);

  const realisticBottom = useMemo(() => {
    if (!project) return null;
    return renderRealisticBoardCanvas(
      project,
      "bottom",
      {
        solderMaskHex: activeMaskPreset.hex,
        surfaceFinish,
        silkscreenColor,
        showPaste,
        showDrills,
        showSilkscreen,
        showOutline: true,
      },
      1800,
      36
    );
  }, [project, activeMaskPreset.hex, surfaceFinish, silkscreenColor, showPaste, showDrills, showSilkscreen]);

  // Tight-cropped Top & Bottom boards (padPx=0) specifically for 3D textured preview
  const texture3DTop = useMemo(() => {
    if (!project || viewTab !== "3d") return null;
    return renderRealisticBoardCanvas(
      project,
      "top",
      {
        solderMaskHex: activeMaskPreset.hex,
        surfaceFinish,
        silkscreenColor,
        showPaste,
        showDrills,
        showSilkscreen,
        showOutline: false,
      },
      1400,
      0
    ).canvas;
  }, [project, viewTab, activeMaskPreset.hex, surfaceFinish, silkscreenColor, showPaste, showDrills, showSilkscreen]);

  const texture3DBottom = useMemo(() => {
    if (!project || viewTab !== "3d") return null;
    return renderRealisticBoardCanvas(
      project,
      "bottom",
      {
        solderMaskHex: activeMaskPreset.hex,
        surfaceFinish,
        silkscreenColor,
        showPaste,
        showDrills,
        showSilkscreen,
        showOutline: false,
      },
      1400,
      0
    ).canvas;
  }, [project, viewTab, activeMaskPreset.hex, surfaceFinish, silkscreenColor, showPaste, showDrills, showSilkscreen]);

  // Fit board inside viewport cleanly
  const fitToViewport = useCallback(() => {
    const vp = viewportRef.current;
    const base = realisticTop;
    if (!vp || !base) return;
    const vw = vp.clientWidth || 800;
    const vh = vp.clientHeight || 560;
    const rotSwapped = rotationDeg % 180 !== 0;
    const bw = rotSwapped ? base.canvas.height : base.canvas.width;
    const bh = rotSwapped ? base.canvas.width : base.canvas.height;
    const nextZoom = Math.min((vw * 0.86) / bw, (vh * 0.84) / bh);
    setZoom(Math.max(0.1, Math.min(8, nextZoom)));
    setPan({ x: 0, y: 0 });
  }, [realisticTop, rotationDeg]);

  // Parse uploaded files
  const handleFiles = useCallback(async (files: File[] | File) => {
    setParseError(null);
    setIsParsing(true);
    try {
      const parsed = await loadGerberArchive(files);
      setProject(parsed);
      // Enable all standard manufacturing layers except doc/drill drawing by default
      const defaults = new Set<string>();
      for (const l of parsed.layers) {
        if (l.role !== "document" && l.role !== "drill_drawing") {
          defaults.add(l.id);
        }
      }
      setVisibleLayerIds(defaults);
      setViewTab("top");
      setRotationDeg(0);
      setMeasurePts([]);
      toast.success(
        `Loaded ${parsed.archiveName} — ${parsed.widthMm.toFixed(2)} × ${parsed.heightMm.toFixed(2)} mm (${parsed.layerCount}L, ${parsed.layers.length} layers)`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to parse Gerber archive.";
      setParseError(msg);
      toast.error(msg);
    } finally {
      setIsParsing(false);
    }
  }, []);

  // Load bundled sample Gerber ZIP
  const handleLoadSample = useCallback(async () => {
    setParseError(null);
    setIsParsing(true);
    try {
      const res = await fetch(SAMPLE_ZIP_URL);
      if (!res.ok) throw new Error("Could not fetch sample Gerber archive.");
      const blob = await res.blob();
      const sampleFile = new File([blob], SAMPLE_ZIP_NAME, { type: "application/zip" });
      await handleFiles(sampleFile);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load sample Gerber.";
      setParseError(msg);
      toast.error(msg);
      setIsParsing(false);
    }
  }, [handleFiles]);

  // Auto-fit when a project loads or tab/rotation changes
  useEffect(() => {
    if (!project || viewTab === "3d") return;
    const t = setTimeout(() => fitToViewport(), 40);
    return () => clearTimeout(t);
  }, [project, viewTab, rotationDeg, leftOpen, rightOpen, fitToViewport]);

  // Global Ctrl+V clipboard paste listener for .zip or Gerber files
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.files;
      if (!items || items.length === 0) return;
      const arr = Array.from(items);
      const hasSupported = arr.some((f) =>
        /\.(zip|gtl|gbl|gto|gbo|gts|gbs|gtp|gbp|gko|gm1|gml|drl|txt|gbr|ger|gdd|gdl)$/i.test(f.name)
      );
      if (hasSupported) {
        e.preventDefault();
        void handleFiles(arr.length === 1 ? arr[0] : arr);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFiles]);

  // Draw active 2D canvas whenever viewport state or layer visibility changes
  useEffect(() => {
    if (!project || viewTab === "3d") return;
    const canvas = displayCanvasRef.current;
    const vp = viewportRef.current;
    if (!canvas || !vp) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = vp.clientWidth || 800;
    const vh = vp.clientHeight || 560;
    if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background fill
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, vw, vh);

    const baseRender = viewTab === "bottom" ? realisticBottom : realisticTop;
    if (!baseRender) {
      ctx.restore();
      return;
    }

    const imgW = baseRender.canvas.width;
    const imgH = baseRender.canvas.height;
    const pxPerMm = baseRender.scale * zoom;

    // Subtle engineering grid in screen space aligned to board center
    if (showGrid) {
      let gridMm = 5;
      if (pxPerMm * gridMm < 18) gridMm = 10;
      if (pxPerMm * gridMm < 18) gridMm = 20;
      if (pxPerMm * gridMm > 120) gridMm = 1;
      const stepPx = pxPerMm * gridMm;

      if (stepPx >= 10) {
        const cx = vw / 2 + pan.x;
        const cy = vh / 2 + pan.y;
        ctx.strokeStyle = "rgba(148, 163, 184, 0.11)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = ((cx % stepPx) + stepPx) % stepPx; x < vw; x += stepPx) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, vh);
        }
        for (let y = ((cy % stepPx) + stepPx) % stepPx; y < vh; y += stepPx) {
          ctx.moveTo(0, y);
          ctx.lineTo(vw, y);
        }
        ctx.stroke();

        // Crosshair axes at board center
        ctx.strokeStyle = "rgba(16, 185, 129, 0.2)";
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, vh);
        ctx.moveTo(0, cy);
        ctx.lineTo(vw, cy);
        ctx.stroke();
      }
    }

    // Apply pan, zoom, and rotation transform
    ctx.save();
    ctx.translate(vw / 2 + pan.x, vh / 2 + pan.y);
    ctx.rotate((rotationDeg * Math.PI) / 180);
    ctx.scale(zoom, zoom);

    if (viewTab === "top" || viewTab === "bottom") {
      // Soft drop shadow behind bare PCB
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 32 / Math.max(0.25, zoom);
      ctx.shadowOffsetY = 10 / Math.max(0.25, zoom);
      ctx.drawImage(baseRender.canvas, -imgW / 2, -imgH / 2);
      ctx.restore();
    } else {
      // CAD multi-layer inspection view
      ctx.save();
      ctx.globalAlpha = cadOpacity;
      for (const layer of project.layers) {
        if (!visibleLayerIds.has(layer.id)) continue;
        const cached = cadLayerCanvases.get(layer.id);
        if (!cached) continue;
        ctx.drawImage(cached.canvas, -imgW / 2, -imgH / 2);
      }
      ctx.restore();
    }

    // Draw ruler measurement overlay in board mm space
    if (measurePts.length > 0) {
      const toCanvasPx = (pt: MeasurePoint) => {
        const localX = baseRender.padPx + (pt.xMm - project.bounds.minX) * baseRender.scale;
        const mx = viewTab === "bottom" ? imgW - localX : localX;
        const my = baseRender.padPx + (project.bounds.maxY - pt.yMm) * baseRender.scale;
        return { x: mx - imgW / 2, y: my - imgH / 2 };
      };

      const invZ = 1 / Math.max(0.15, zoom);
      const p1 = toCanvasPx(measurePts[0]);
      ctx.fillStyle = "#10b981";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2 * invZ;
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, 5 * invZ, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const p2Mm = measurePts.length >= 2 ? measurePts[1] : cursorMm;
      if (p2Mm) {
        const p2 = toCanvasPx(p2Mm);
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.2 * invZ;
        ctx.setLineDash([6 * invZ, 4 * invZ]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#f59e0b";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2 * invZ;
        ctx.beginPath();
        ctx.arc(p2.x, p2.y, 5 * invZ, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const distMm = Math.hypot(p2Mm.xMm - measurePts[0].xMm, p2Mm.yMm - measurePts[0].yMm);
        const label =
          unit === "mm"
            ? `${distMm.toFixed(3)} mm`
            : `${(distMm / 0.0254).toFixed(1)} mil`;
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        ctx.save();
        ctx.translate(midX, midY);
        ctx.rotate((-rotationDeg * Math.PI) / 180);
        ctx.scale(invZ, invZ);
        ctx.font = "bold 12px ui-monospace, SFMono-Regular, monospace";
        const tw = ctx.measureText(label).width + 14;
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-tw / 2, -24, tw, 20, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#34d399";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 0, -14);
        ctx.restore();
      }
    }

    ctx.restore();
    ctx.restore();
  }, [
    project,
    viewTab,
    realisticTop,
    realisticBottom,
    cadLayerCanvases,
    visibleLayerIds,
    cadOpacity,
    zoom,
    pan,
    rotationDeg,
    showGrid,
    measurePts,
    cursorMm,
    unit,
  ]);

  // Convert screen pointer coordinates inside viewport to Gerber mm coordinates
  const screenToBoardMm = (clientX: number, clientY: number): MeasurePoint | null => {
    const vp = viewportRef.current;
    const base = viewTab === "bottom" ? realisticBottom : realisticTop;
    if (!vp || !base || !project) return null;

    const rect = vp.getBoundingClientRect();
    const sx = clientX - rect.left - rect.width / 2 - pan.x;
    const sy = clientY - rect.top - rect.height / 2 - pan.y;

    const rad = (-rotationDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const lx = (sx * cos - sy * sin) / zoom + base.canvas.width / 2;
    const ly = (sx * sin + sy * cos) / zoom + base.canvas.height / 2;

    const unflippedX = viewTab === "bottom" ? base.canvas.width - lx : lx;
    const xMm = project.bounds.minX + (unflippedX - base.padPx) / base.scale;
    const yMm = project.bounds.maxY - (ly - base.padPx) / base.scale;
    return { xMm, yMm };
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewTab === "3d") return;
    if (activeTool === "measure") {
      const pt = screenToBoardMm(e.clientX, e.clientY);
      if (pt) {
        setMeasurePts((prev) => (prev.length >= 2 ? [pt] : [...prev, pt]));
      }
      return;
    }
    isPanningRef.current = true;
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewTab === "3d") return;
    const pt = screenToBoardMm(e.clientX, e.clientY);
    if (pt) setCursorMm(pt);

    if (isPanningRef.current) {
      setPan({
        x: panStartRef.current.origPanX + (e.clientX - panStartRef.current.x),
        y: panStartRef.current.origPanY + (e.clientY - panStartRef.current.y),
      });
    }
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isPanningRef.current = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleViewportWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (viewTab === "3d") return;
    e.preventDefault();
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    const cx = e.clientX - rect.left - rect.width / 2;
    const cy = e.clientY - rect.top - rect.height / 2;

    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const nextZoom = Math.max(0.1, Math.min(10, zoom * factor));
    const ratio = nextZoom / zoom;

    setPan((prev) => ({
      x: cx - (cx - prev.x) * ratio,
      y: cy - (cy - prev.y) * ratio,
    }));
    setZoom(nextZoom);
  };

  // Export PNG screenshot
  const handleExportPng = () => {
    const source = viewTab === "bottom" ? realisticBottom?.canvas : viewTab === "top" ? realisticTop?.canvas : displayCanvasRef.current;
    if (!source) return;
    const a = document.createElement("a");
    a.href = source.toDataURL("image/png");
    a.download = `${(project?.archiveName || "gerber").replace(/\.zip$/i, "")}_${viewTab}.png`;
    a.click();
    toast.success("Board image exported as PNG.");
  };

  // Download printable HTML DFM report
  const handleDownloadDfmReport = () => {
    if (!project) return;
    const html = generateDfmHtmlReport(project);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.archiveName.replace(/\.zip$/i, "")}_DFM_Report.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("DFM Analysis report downloaded.");
  };

  // Quote URL carrying detected specs straight into /pcb-quote
  const quoteHref = useMemo(() => {
    if (!project) return "/pcb-quote";
    const finishLabel =
      surfaceFinish === "enig"
        ? "ENIG"
        : surfaceFinish === "osp"
        ? "OSP"
        : "HASL-RoHS";
    const layerLabel = `${project.layerCount} ${project.layerCount === 1 ? "Layer" : "Layers"}`;
    const params = new URLSearchParams({
      length: project.widthMm.toFixed(1),
      width: project.heightMm.toFixed(1),
      layers: layerLabel,
      solderMask: activeMaskPreset.quoteValue,
      surfaceFinish: finishLabel,
    });
    return `/pcb-quote?${params.toString()}`;
  }, [project, surfaceFinish, activeMaskPreset.quoteValue]);

  const toggleLayerVisibility = (id: string) => {
    setVisibleLayerIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (viewTab !== "cad") setViewTab("cad");
  };

  const soloLayer = (id: string) => {
    setVisibleLayerIds(new Set([id]));
    setViewTab("cad");
  };

  const filteredLayers = useMemo(() => {
    if (!project) return [];
    return project.layers.filter((l) => matchesLayerFilter(l.role, layerFilter));
  }, [project, layerFilter]);

  const activeMeasurement = useMemo(() => {
    if (measurePts.length < 2) return null;
    const dx = Math.abs(measurePts[1].xMm - measurePts[0].xMm);
    const dy = Math.abs(measurePts[1].yMm - measurePts[0].yMm);
    const d = Math.hypot(dx, dy);
    return { d, dx, dy };
  }, [measurePts]);

  // =========================================================================
  // STATE A: LANDING / UPLOAD VIEW (NextPCB-style Online Gerber Viewer)
  // =========================================================================
  if (!project) {
    return (
      <div className="min-h-[calc(100vh-120px)] bg-gradient-to-b from-slate-50 via-white to-emerald-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
        {/* Hero Upload Banner */}
        <section className="relative overflow-hidden border-b border-gray-200/80 dark:border-slate-800/80 py-14 sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(16,185,129,0.10),transparent_65%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#33415518_1px,transparent_1px),linear-gradient(to_bottom,#33415518_1px,transparent_1px)] bg-[size:3rem_3rem]" />

          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/70 px-4 py-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 shadow-xs">
              <Sparkles className="size-3.5" />
              <span>Free Online Gerber Viewer • Powered by FT PCB CAM/DFM Engine</span>
            </div>

            <h1 className="mt-5 text-3xl sm:text-5xl font-black tracking-tight text-gray-900 dark:text-white leading-[1.1]">
              Free Online Gerber Viewer{" "}
              <span className="text-emerald-600 dark:text-emerald-400">&amp; DFM Check</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-gray-600 dark:text-slate-300 leading-relaxed">
              Instantly inspect RS-274X Gerber, Gerber X2, and Excellon drill files right in your
              browser — zero signup, zero upload waiting. Drag &amp; drop, browse, or press{" "}
              <kbd className="rounded border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1.5 py-0.5 text-xs font-mono font-bold text-gray-800 dark:text-slate-200">
                Ctrl+V
              </kbd>{" "}
              to paste a Gerber <code className="font-mono text-emerald-700 dark:text-emerald-400">.zip</code> file.
            </p>

            {/* Main Dropzone Card */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const dropped = Array.from(e.dataTransfer.files || []);
                if (dropped.length > 0) {
                  void handleFiles(dropped.length === 1 ? dropped[0] : dropped);
                }
              }}
              className={`mx-auto mt-8 max-w-3xl rounded-3xl border-2 border-dashed p-8 sm:p-12 transition-all duration-200 backdrop-blur-xl shadow-xl ${
                isDragOver
                  ? "border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/50 scale-[1.01] shadow-emerald-500/20"
                  : "border-emerald-400/60 bg-white/95 dark:border-emerald-700/60 dark:bg-slate-900/85 hover:border-emerald-500"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                multiple
                accept=".zip,.gtl,.gbl,.gto,.gbo,.gts,.gbs,.gtp,.gbp,.gko,.gm1,.gml,.gdd,.gdl,.drl,.xln,.txt,.gbr,.ger"
                onChange={(e) => {
                  const list = Array.from(e.target.files || []);
                  if (list.length > 0) {
                    void handleFiles(list.length === 1 ? list[0] : list);
                  }
                  e.target.value = "";
                }}
              />

              {isParsing ? (
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                    <Loader2 className="size-8 animate-spin" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-900 dark:text-white">
                      Parsing Gerber &amp; Drill Layers...
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                      Extracting RS-274X traces, aperture macros, regions, Excellon drills &amp; running DFM checks
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-600/30">
                    <UploadCloud className="size-8" />
                  </div>

                  <h2 className="mt-5 text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
                    Drop Gerber ZIP or Paste (Ctrl+V) Here
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-gray-500 dark:text-slate-400">
                    Supports <strong className="text-gray-700 dark:text-slate-200">.ZIP archives</strong> or individual RS-274X Gerber &amp; Excellon drill files
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 py-3 text-sm font-black text-white shadow-lg shadow-emerald-600/25 transition active:scale-95 cursor-pointer"
                    >
                      <Upload className="size-4" />
                      <span>Upload Gerber / ZIP File</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleLoadSample()}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 px-5 py-3 text-sm font-extrabold text-emerald-800 dark:text-emerald-300 transition active:scale-95 cursor-pointer"
                    >
                      <FileArchive className="size-4" />
                      <span>Load Sample: Bluetooth Headset V0.1</span>
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-semibold text-gray-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      100% Local Browser Parsing • Zero Upload Required
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ClipboardPaste className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      Clipboard Ctrl+V Supported
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Zap className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      Instant Automated DFM Check
                    </span>
                  </div>

                  {parseError && (
                    <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300">
                      <AlertTriangle className="size-4 shrink-0" />
                      <span>{parseError}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Supported CAD software pills */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500 mr-1">
                Compatible With:
              </span>
              {SUPPORTED_CAD_TOOLS.map((tool) => (
                <span
                  key={tool}
                  className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-bold text-gray-700 dark:text-slate-300 shadow-2xs"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* NextPCB-style 4-Card Feature Grid */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Eye,
                title: "Realistic Top & Bottom",
                desc: "Inspect authentic bare-PCB views with solder mask colors, ENIG gold/HASL pads, silkscreen, and drilled holes.",
              },
              {
                icon: Layers,
                title: "Smart Layer Control",
                desc: "Auto-classifies EasyEDA, KiCad, Altium & Eagle layers. Toggle, solo, filter, and blend with adjustable opacity.",
              },
              {
                icon: Ruler,
                title: "Precision Ruler & Zoom",
                desc: "Measure trace clearances, pitch, and board sizes in mm or mil with smooth cursor-centered zoom and 90° rotation.",
              },
              {
                icon: FileCheck2,
                title: "Instant DFM Report",
                desc: "Detects board dimensions, min trace, min drill size, alignment, and exports a downloadable HTML DFM report.",
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 shadow-xs hover:border-emerald-400/70 transition"
              >
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400">
                  <feat.icon className="size-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-black text-gray-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-600 dark:text-slate-400">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Supported File Formats Table */}
          <div className="mt-10 rounded-3xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
              <div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white">
                  Supported Gerber &amp; Drill File Extensions
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                  RS-274X, Gerber X2 (%TF.FileFunction), aperture macros (%AMRoundRect), and Excellon M48 drill files.
                </p>
              </div>
              <Link
                href="/pcb-quote"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-black text-white shadow-sm transition shrink-0"
              >
                <span>Go to Instant PCB Quote</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SUPPORTED_EXTENSIONS.map((item) => (
                <div
                  key={item.group}
                  className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-950/60 p-3.5"
                >
                  <div className="text-xs font-black text-gray-800 dark:text-slate-200">
                    {item.group}
                  </div>
                  <div className="mt-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {item.exts}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // STATE B: LOADED INTERACTIVE GERBER & DFM WORKSPACE (NextPCB HQDFM style)
  // =========================================================================
  const estPrice = estimateBasePriceUsd(project.widthMm, project.heightMm, project.layerCount);
  const dfm = project.dfm;

  return (
    <div
      className="flex h-[calc(100vh-105px)] min-h-[640px] flex-col bg-[#0a0f1d] text-slate-100 overflow-hidden"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const dropped = Array.from(e.dataTransfer.files || []);
        if (dropped.length > 0) void handleFiles(dropped.length === 1 ? dropped[0] : dropped);
      }}
    >
      {/* Hidden input for uploading a new archive inside workspace */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        multiple
        accept=".zip,.gtl,.gbl,.gto,.gbo,.gts,.gbs,.gtp,.gbp,.gko,.gm1,.gml,.gdd,.gdl,.drl,.xln,.txt,.gbr,.ger"
        onChange={(e) => {
          const list = Array.from(e.target.files || []);
          if (list.length > 0) void handleFiles(list.length === 1 ? list[0] : list);
          e.target.value = "";
        }}
      />

      {/* TOP WORKSPACE HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-3 py-2 shrink-0 backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm shrink-0">
            <Cpu className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs sm:text-sm font-black text-white max-w-[200px] sm:max-w-[280px]">
                {project.archiveName}
              </span>
              <span className="hidden md:inline-flex items-center rounded bg-emerald-950/90 border border-emerald-700/60 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                {project.widthMm.toFixed(2)} × {project.heightMm.toFixed(2)} mm
              </span>
              <span className="hidden sm:inline-flex items-center rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-200">
                {project.layerCount}L
              </span>
            </div>
          </div>
        </div>

        {/* Center Segmented View Switcher */}
        <div className="flex items-center gap-0.5 rounded-xl border border-slate-700/80 bg-slate-950/80 p-1">
          {[
            { id: "top" as ViewTab, label: "Top View", icon: Eye },
            { id: "bottom" as ViewTab, label: "Bottom View", icon: Eye },
            { id: "cad" as ViewTab, label: "CAD Layers", icon: Layers },
            { id: "3d" as ViewTab, label: "3D View", icon: Box },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1 text-xs font-bold transition cursor-pointer ${
                viewTab === tab.id
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/70"
              }`}
            >
              <tab.icon className="size-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-200 transition cursor-pointer"
          >
            <Upload className="size-3.5" />
            <span className="hidden xl:inline">Upload New</span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-200 transition cursor-pointer"
            title="Export PNG"
          >
            <Camera className="size-3.5" />
            <span className="hidden xl:inline">PNG</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadDfmReport}
            className="hidden md:inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-200 transition cursor-pointer"
            title="Download DFM HTML Report"
          >
            <Download className="size-3.5" />
            <span className="hidden xl:inline">DFM Report</span>
          </button>

          <Link
            href={quoteHref}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#f58220] hover:bg-[#e47212] px-3 py-1.5 text-xs font-black text-white shadow-sm transition active:scale-95"
          >
            <Zap className="size-3.5 fill-current" />
            <span>Instant PCB Quote</span>
            <ArrowRight className="size-3.5 hidden sm:inline" />
          </Link>
        </div>
      </header>

      {/* MAIN 3-COLUMN WORKSPACE */}
      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* LEFT PANEL: LAYER MANAGER */}
        {leftOpen && (
          <aside className="flex w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900/90 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-200">
                <Layers className="size-3.5 text-emerald-400" />
                <span>Layers ({project.layers.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                title="Collapse Layer Panel"
              >
                <PanelLeftClose className="size-4" />
              </button>
            </div>

            {/* Filter tabs */}
            <div className="grid grid-cols-4 gap-1 border-b border-slate-800 p-2">
              {(["all", "top", "bottom", "drills"] as LayerFilter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setLayerFilter(f)}
                  className={`rounded-md py-1 text-[10px] font-bold uppercase transition cursor-pointer ${
                    layerFilter === f
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-800/70 text-slate-400 hover:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Bulk visibility + opacity */}
            <div className="border-b border-slate-800 px-3 py-2 space-y-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setVisibleLayerIds(new Set(project.layers.map((l) => l.id)));
                    setViewTab("cad");
                  }}
                  className="flex-1 rounded bg-slate-800 hover:bg-slate-700 py-1 text-[10px] font-bold text-slate-200 cursor-pointer"
                >
                  Show All
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisibleLayerIds(new Set());
                    setViewTab("cad");
                  }}
                  className="flex-1 rounded bg-slate-800 hover:bg-slate-700 py-1 text-[10px] font-bold text-slate-200 cursor-pointer"
                >
                  Hide All
                </button>
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                  <span>CAD Opacity</span>
                  <span className="font-mono">{Math.round(cadOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.05}
                  value={cadOpacity}
                  onChange={(e) => {
                    setCadOpacity(parseFloat(e.target.value));
                    if (viewTab !== "cad") setViewTab("cad");
                  }}
                  className="w-full accent-emerald-500 h-1.5"
                />
              </div>
            </div>

            {/* Scrollable Layer List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredLayers.map((layer) => {
                const isVis = visibleLayerIds.has(layer.id);
                return (
                  <div
                    key={layer.id}
                    className={`group flex items-center gap-2 rounded-lg border px-2 py-1.5 transition ${
                      isVis
                        ? "border-slate-700/80 bg-slate-800/70"
                        : "border-transparent bg-slate-900/40 opacity-60"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleLayerVisibility(layer.id)}
                      className="text-slate-300 hover:text-white cursor-pointer shrink-0"
                      title={isVis ? "Hide layer" : "Show layer"}
                    >
                      {isVis ? (
                        <Eye className="size-3.5 text-emerald-400" />
                      ) : (
                        <EyeOff className="size-3.5 text-slate-500" />
                      )}
                    </button>

                    <span
                      className="size-3 rounded-sm border border-white/20 shrink-0"
                      style={{ backgroundColor: layer.color }}
                    />

                    <button
                      type="button"
                      onClick={() => soloLayer(layer.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                      title="Click to solo this layer in CAD view"
                    >
                      <div className="truncate text-[11px] font-bold text-slate-100 leading-tight">
                        {layer.displayName}
                      </div>
                      <div className="truncate text-[9.5px] font-mono text-slate-400">
                        {layer.filename} • {formatBytes(layer.sizeBytes)}
                      </div>
                    </button>
                  </div>
                );
              })}

              {project.ignoredFiles.length > 0 && (
                <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/60 p-2">
                  <div className="text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Skipped ({project.ignoredFiles.length})
                  </div>
                  {project.ignoredFiles.map((fn) => (
                    <div key={fn} className="truncate font-mono text-[9.5px] text-slate-500">
                      {fn}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* CENTER INTERACTIVE VIEWPORT */}
        <main className="relative flex flex-1 flex-col min-w-0 bg-[#0b1120] overflow-hidden">
          {!leftOpen && (
            <button
              type="button"
              onClick={() => setLeftOpen(true)}
              className="absolute top-3 left-3 z-20 flex size-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/90 text-slate-200 hover:bg-slate-800 cursor-pointer shadow-lg"
              title="Open Layer Panel"
            >
              <PanelLeftOpen className="size-4" />
            </button>
          )}
          {!rightOpen && (
            <button
              type="button"
              onClick={() => setRightOpen(true)}
              className="absolute top-3 right-3 z-20 flex size-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/90 text-slate-200 hover:bg-slate-800 cursor-pointer shadow-lg"
              title="Open Specs & DFM Panel"
            >
              <PanelRightOpen className="size-4" />
            </button>
          )}

          {viewTab === "3d" ? (
            texture3DTop && texture3DBottom ? (
              <GerberBoard3DPreview
                topCanvas={texture3DTop}
                bottomCanvas={texture3DBottom}
                widthMm={project.widthMm}
                heightMm={project.heightMm}
                layersCount={project.layerCount}
                solderMaskHex={activeMaskPreset.hex}
                isDark
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="size-7 animate-spin text-emerald-400" />
              </div>
            )
          ) : (
            <>
              {/* Floating Top CAD Toolbar */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900/90 px-1.5 py-1 shadow-xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setActiveTool("pan")}
                  className={`flex size-7.5 items-center justify-center rounded-lg transition cursor-pointer ${
                    activeTool === "pan"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                  title="Pan Tool"
                >
                  <Hand className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTool("measure");
                    setMeasurePts([]);
                  }}
                  className={`flex size-7.5 items-center justify-center rounded-lg transition cursor-pointer ${
                    activeTool === "measure"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                  title="Measure Distance (Click 2 Points)"
                >
                  <Ruler className="size-3.5" />
                </button>

                <span className="mx-0.5 h-5 w-px bg-slate-700" />

                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(10, z * 1.25))}
                  className="flex size-7.5 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.1, z / 1.25))}
                  className="flex size-7.5 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={fitToViewport}
                  className="flex size-7.5 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                  title="Fit Board to View"
                >
                  <Maximize className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRotationDeg((d) => (d + 90) % 360)}
                  className="flex size-7.5 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                  title="Rotate 90°"
                >
                  <RotateCw className="size-3.5" />
                </button>

                <span className="mx-0.5 h-5 w-px bg-slate-700" />

                <button
                  type="button"
                  onClick={() => setShowGrid((p) => !p)}
                  className={`flex size-7.5 items-center justify-center rounded-lg transition cursor-pointer ${
                    showGrid
                      ? "bg-slate-700 text-emerald-400"
                      : "text-slate-400 hover:bg-slate-800"
                  }`}
                  title="Toggle Grid"
                >
                  <Grid3X3 className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setUnit((u) => (u === "mm" ? "mil" : "mm"))}
                  className="rounded-lg px-2 py-1 font-mono text-[10.5px] font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                  title="Switch Unit (mm / mil)"
                >
                  {unit}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDrills((p) => !p)}
                  className={`hidden sm:inline-flex rounded-lg px-2 py-1 text-[10.5px] font-bold cursor-pointer ${
                    showDrills ? "bg-slate-700 text-amber-300" : "text-slate-400 hover:bg-slate-800"
                  }`}
                  title="Toggle Drilled Holes"
                >
                  Drills
                </button>
                <button
                  type="button"
                  onClick={() => setShowSilkscreen((p) => !p)}
                  className={`hidden sm:inline-flex rounded-lg px-2 py-1 text-[10.5px] font-bold cursor-pointer ${
                    showSilkscreen ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800"
                  }`}
                  title="Toggle Silkscreen"
                >
                  Silk
                </button>
                <button
                  type="button"
                  onClick={() => setShowPaste((p) => !p)}
                  className={`hidden sm:inline-flex rounded-lg px-2 py-1 text-[10.5px] font-bold cursor-pointer ${
                    showPaste ? "bg-slate-700 text-cyan-300" : "text-slate-400 hover:bg-slate-800"
                  }`}
                  title="Toggle Paste Stencil"
                >
                  Paste
                </button>
              </div>

              {/* Active Measurement Banner */}
              {activeTool === "measure" && (
                <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-slate-900/95 px-3.5 py-1.5 text-xs font-mono shadow-xl backdrop-blur-md">
                  {activeMeasurement ? (
                    <>
                      <span className="text-emerald-400 font-black">
                        D:{" "}
                        {unit === "mm"
                          ? `${activeMeasurement.d.toFixed(3)} mm`
                          : `${(activeMeasurement.d / 0.0254).toFixed(1)} mil`}
                      </span>
                      <span className="text-slate-300">
                        ΔX:{" "}
                        {unit === "mm"
                          ? `${activeMeasurement.dx.toFixed(3)}`
                          : `${(activeMeasurement.dx / 0.0254).toFixed(1)}`}
                      </span>
                      <span className="text-slate-300">
                        ΔY:{" "}
                        {unit === "mm"
                          ? `${activeMeasurement.dy.toFixed(3)}`
                          : `${(activeMeasurement.dy / 0.0254).toFixed(1)}`}
                      </span>
                    </>
                  ) : (
                    <span className="text-slate-300">
                      {measurePts.length === 0
                        ? "Click start point on PCB"
                        : "Click end point to measure"}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setMeasurePts([])}
                    className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              {/* Interactive Canvas */}
              <div
                ref={viewportRef}
                onPointerDown={handleViewportPointerDown}
                onPointerMove={handleViewportPointerMove}
                onPointerUp={handleViewportPointerUp}
                onWheel={handleViewportWheel}
                className={`relative h-full w-full touch-none select-none ${
                  activeTool === "measure" ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"
                }`}
              >
                <canvas ref={displayCanvasRef} className="block h-full w-full" />
              </div>

              {/* Bottom Status HUD */}
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1 font-mono text-[10.5px] text-slate-300 backdrop-blur-md">
                  <span>
                    X:{" "}
                    {cursorMm
                      ? unit === "mm"
                        ? cursorMm.xMm.toFixed(2)
                        : (cursorMm.xMm / 0.0254).toFixed(1)
                      : "—"}
                  </span>
                  <span>
                    Y:{" "}
                    {cursorMm
                      ? unit === "mm"
                        ? cursorMm.yMm.toFixed(2)
                        : (cursorMm.yMm / 0.0254).toFixed(1)
                      : "—"}
                  </span>
                  <span className="text-emerald-400 font-bold">{unit}</span>
                  <span className="text-slate-500">|</span>
                  <span>Zoom: {Math.round(zoom * 100)}%</span>
                  {rotationDeg !== 0 && <span>Rot: {rotationDeg}°</span>}
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1 font-mono text-[10px] text-slate-400 backdrop-blur-md">
                  {viewTab === "top"
                    ? "Top Bare PCB"
                    : viewTab === "bottom"
                    ? "Bottom Bare PCB (Mirrored)"
                    : "Multi-Layer CAD Overlay"}{" "}
                  • Drag to pan • Wheel to zoom
                </div>
              </div>
            </>
          )}
        </main>

        {/* RIGHT PANEL: SPECS & DFM ANALYSIS */}
        {rightOpen && (
          <aside className="flex w-72 lg:w-80 shrink-0 flex-col border-l border-slate-800 bg-slate-900/90 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-slate-800 px-2 py-2">
              <div className="flex flex-1 gap-1 rounded-lg bg-slate-950/70 p-0.5">
                <button
                  type="button"
                  onClick={() => setRightTab("specs")}
                  className={`flex-1 rounded-md py-1 text-xs font-bold transition cursor-pointer ${
                    rightTab === "specs"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Board &amp; Style
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab("dfm")}
                  className={`flex-1 rounded-md py-1 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1 ${
                    rightTab === "dfm"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <span>DFM Check</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[9px] font-black ${
                      dfm.warningCount > 0
                        ? "bg-red-500/20 text-red-300"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {dfm.score}
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setRightOpen(false)}
                className="ml-1.5 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                title="Collapse Specs Panel"
              >
                <PanelRightClose className="size-4" />
              </button>
            </div>

            {rightTab === "specs" ? (
              <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {/* Detected Board Specs Grid */}
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Detected Specifications
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    {[
                      { label: "Dimensions", value: `${project.widthMm.toFixed(2)} × ${project.heightMm.toFixed(2)} mm` },
                      { label: "Area", value: `${dfm.summary.areaCm2.toFixed(1)} cm²` },
                      { label: "Copper Layers", value: `${project.layerCount} Layers` },
                      {
                        label: "Min Trace",
                        value:
                          dfm.summary.minTraceMm !== null
                            ? `${dfm.summary.minTraceMm.toFixed(3)} mm`
                            : "Region",
                      },
                      {
                        label: "Min Hole",
                        value:
                          dfm.summary.minHoleMm !== null
                            ? `${dfm.summary.minHoleMm.toFixed(3)} mm`
                            : "N/A",
                      },
                      { label: "Total Holes", value: `${dfm.summary.totalHoles}` },
                      { label: "SMT Pads", value: `${dfm.summary.totalPads}` },
                      { label: "Traces", value: `${dfm.summary.totalTraces}` },
                    ].map((s) => (
                      <div
                        key={s.label}
                        className="rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-2"
                      >
                        <div className="text-[9.5px] text-slate-500">{s.label}</div>
                        <div className="font-mono text-[11px] font-bold text-slate-100 truncate">
                          {s.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Solder Mask Color Swatches */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Solder Mask Color
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400">
                      {activeMaskPreset.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {GERBER_MASK_PRESETS.map((preset) => {
                      const active = preset.id === maskPresetId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setMaskPresetId(preset.id)}
                          title={preset.name}
                          className={`flex h-8 w-full items-center justify-center rounded-lg border transition cursor-pointer ${
                            active
                              ? "border-emerald-400 ring-2 ring-emerald-500/40 scale-105"
                              : "border-white/15 opacity-85 hover:opacity-100"
                          }`}
                          style={{ backgroundColor: preset.hex }}
                        >
                          {active && (
                            <Check
                              className={`size-3.5 stroke-[3] ${
                                preset.id === "white" ? "text-slate-900" : "text-white"
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Surface Finish */}
                <div>
                  <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Surface Finish
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "enig" as GerberSurfaceFinish, label: "ENIG Gold" },
                      { id: "hasl" as GerberSurfaceFinish, label: "HASL" },
                      { id: "osp" as GerberSurfaceFinish, label: "OSP" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSurfaceFinish(f.id)}
                        className={`rounded-lg py-1.5 text-[11px] font-bold border transition cursor-pointer ${
                          surfaceFinish === f.id
                            ? "border-emerald-500 bg-emerald-600/20 text-emerald-300"
                            : "border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Silkscreen Color */}
                <div>
                  <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Silkscreen Color
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(["White", "Black", "Yellow", "None"] as GerberSilkscreenColor[]).map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => setSilkscreenColor(sc)}
                        className={`rounded-lg py-1.5 text-[11px] font-bold border transition cursor-pointer ${
                          silkscreenColor === sc
                            ? "border-emerald-500 bg-emerald-600/20 text-emerald-300"
                            : "border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white"
                        }`}
                      >
                        {sc}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Estimated Price + Order CTA */}
                <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/60 to-slate-950 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300">Est. Price (5 pcs)</span>
                    <span className="font-mono text-xl font-black text-emerald-400">
                      ${estPrice.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-400">
                    24–48H Quick-Turn • Free CAM Engineer DFM Review Included
                  </p>
                  <Link
                    href={quoteHref}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#f58220] hover:bg-[#e47212] py-2.5 text-xs font-black text-white shadow-md transition active:scale-95"
                  >
                    <span>Order / Quote This PCB</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              /* DFM ANALYSIS TAB */
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {/* Overall Score Card */}
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      DFM Readiness Score
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[10.5px]">
                      <span className="text-emerald-400 font-bold">{dfm.passCount} Pass</span>
                      <span className="text-amber-400 font-bold">{dfm.advisoryCount} Info</span>
                      <span className="text-red-400 font-bold">{dfm.warningCount} Warn</span>
                    </div>
                  </div>
                  <div
                    className={`flex size-12 items-center justify-center rounded-full border-2 font-mono text-base font-black ${
                      dfm.score >= 85
                        ? "border-emerald-500 text-emerald-400 bg-emerald-950/60"
                        : dfm.score >= 65
                        ? "border-amber-500 text-amber-400 bg-amber-950/60"
                        : "border-red-500 text-red-400 bg-red-950/60"
                    }`}
                  >
                    {dfm.score}
                  </div>
                </div>

                {/* Automated Check Items */}
                <div className="space-y-1.5">
                  {dfm.checks.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {c.status === "pass" ? (
                            <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                          ) : c.status === "advisory" ? (
                            <Info className="size-3.5 text-amber-400 shrink-0" />
                          ) : (
                            <AlertTriangle className="size-3.5 text-red-400 shrink-0" />
                          )}
                          <span className="text-[11px] font-bold text-slate-100 truncate">
                            {c.title}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] font-bold text-slate-300">
                          {c.measured}
                        </span>
                      </div>
                      <p className="mt-1 pl-5 text-[10px] leading-relaxed text-slate-400">
                        {c.description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Excellon Drill Tool Table */}
                {dfm.toolTable.length > 0 && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                      Drill Tool Table ({dfm.toolTable.length})
                    </div>
                    <table className="w-full text-[10px] font-mono">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-500 text-left">
                          <th className="py-1">Tool</th>
                          <th className="py-1">Dia</th>
                          <th className="py-1">Type</th>
                          <th className="py-1 text-right">Hits</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {dfm.toolTable.map((t, idx) => (
                          <tr key={`${t.sourceFile}-${t.toolCode}-${idx}`} className="text-slate-300">
                            <td className="py-1 font-bold text-emerald-400">{t.toolCode}</td>
                            <td className="py-1">
                              {unit === "mm"
                                ? `${t.diameterMm.toFixed(3)}mm`
                                : `${(t.diameterMm / 0.0254).toFixed(1)}mil`}
                            </td>
                            <td className="py-1">{t.holeType}</td>
                            <td className="py-1 text-right">{t.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleDownloadDfmReport}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600/50 bg-emerald-600/15 hover:bg-emerald-600/25 py-2 text-xs font-bold text-emerald-300 transition cursor-pointer"
                >
                  <Download className="size-3.5" />
                  <span>Download Full DFM Report</span>
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Drag-over overlay inside active workspace */}
        {isDragOver && (
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
            <div className="rounded-3xl border-2 border-dashed border-emerald-400 bg-slate-900/95 px-10 py-8 text-center shadow-2xl">
              <UploadCloud className="mx-auto size-12 text-emerald-400" />
              <div className="mt-3 text-lg font-black text-white">
                Drop to Replace Gerber Archive
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
