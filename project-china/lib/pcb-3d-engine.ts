import * as THREE from "three";

export type PcbSurfaceFinishId = "enig" | "hasl" | "osp" | "silver" | "hard_gold";
export type PcbViewMode = "normal" | "bare" | "xray";
export type PcbSilkscreenColor = "White" | "Black" | "Yellow" | "None";

export interface BarePcbTextureOptions {
  solderMaskHex: string;
  solderMaskId?: string;
  isMatte?: boolean;
  mode: PcbViewMode;
  surfaceFinish: PcbSurfaceFinishId;
  silkscreen?: PcbSilkscreenColor;
  material?: string;
  layers?: number;
  edgeConnector?: boolean;
  edgeConnectorSide?: "left" | "bottom";
  castellatedHoles?: boolean;
  headerText?: string;
  subText?: string;
  specText?: string;
  holeInsetRatioX?: number;
  holeInsetRatioZ?: number;
  holeRadiusRatio?: number;
}

export interface BarePcbTextureSet {
  topMap: THREE.CanvasTexture;
  topMetalnessMap: THREE.CanvasTexture;
  topRoughnessMap: THREE.CanvasTexture;
  topBumpMap: THREE.CanvasTexture;
  bottomMap: THREE.CanvasTexture;
  bottomMetalnessMap: THREE.CanvasTexture;
  bottomRoughnessMap: THREE.CanvasTexture;
  bottomBumpMap: THREE.CanvasTexture;
  edgeMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface StudioEnvironmentHandle {
  envMap: THREE.Texture;
  dispose: () => void;
}

export function normalizeSurfaceFinish(raw: string | undefined | null): PcbSurfaceFinishId {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("hard gold")) return "hard_gold";
  if (s.includes("enig") || s.includes("gold")) return "enig";
  if (s.includes("silver")) return "silver";
  if (s.includes("osp")) return "osp";
  return "hasl";
}

export function getFinishMetalHex(finish: PcbSurfaceFinishId): number {
  switch (finish) {
    case "hard_gold":
      return 0xdca624;
    case "enig":
      return 0xe6b83c;
    case "silver":
      return 0xf1f5f9;
    case "osp":
      return 0xd9733b;
    case "hasl":
    default:
      return 0xdde3ea;
  }
}

export function getFinishPadCss(finish: PcbSurfaceFinishId, isXRay = false): string {
  if (isXRay) return "#00f0ff";
  switch (finish) {
    case "hard_gold":
      return "#daa520";
    case "enig":
      return "#e6b83c";
    case "silver":
      return "#f1f5f9";
    case "osp":
      return "#d9733b";
    case "hasl":
    default:
      return "#d8e0e8";
  }
}

/**
 * Generates an offscreen studio softbox PMREM environment map for crisp metallic
 * pad reflections and subtle solder-mask clearcoat sheen.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  isDark: boolean
): StudioEnvironmentHandle {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const studioScene = new THREE.Scene();
  const disposables: Array<{ dispose: () => void }> = [];

  // Cyclorama dome
  const domeGeo = new THREE.SphereGeometry(30, 32, 16);
  const domeMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x16202e : 0xf4f7fa,
    side: THREE.BackSide,
  });
  studioScene.add(new THREE.Mesh(domeGeo, domeMat));
  disposables.push(domeGeo, domeMat);

  const addPanel = (
    w: number,
    h: number,
    colorHex: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    studioScene.add(mesh);
    disposables.push(geo, mat);
  };

  // Overhead warm-white main softbox
  addPanel(16, 10, isDark ? 0xfff5e4 : 0xffffff, [2, 14, 4]);
  // Cool-white angled strip light (left)
  addPanel(5, 16, isDark ? 0xdbeafe : 0xeff6ff, [-14, 8, 6]);
  // Overhead specular highlight strip (front-top)
  addPanel(14, 3.5, 0xffffff, [0, 10, 13]);
  // Subtle emerald-tinted rim panel (back)
  addPanel(15, 7, isDark ? 0x34d399 : 0x6ee7b7, [0, 7, -14]);
  // Soft bounce panel below
  addPanel(18, 12, isDark ? 0x334155 : 0xdde5ee, [0, -12, 2]);

  const rt = pmrem.fromScene(studioScene, 0.04);
  pmrem.dispose();
  disposables.forEach((d) => d.dispose());

  return {
    envMap: rt.texture,
    dispose: () => {
      rt.dispose();
    },
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function tintHex(hex: string, factor: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  if (factor >= 0) {
    return `rgb(${clamp(r + (255 - r) * factor)}, ${clamp(g + (255 - g) * factor)}, ${clamp(b + (255 - b) * factor)})`;
  }
  const f = 1 + factor;
  return `rgb(${clamp(r * f)}, ${clamp(g * f)}, ${clamp(b * f)})`;
}

function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

interface CanvasBundle {
  color: HTMLCanvasElement;
  cCtx: CanvasRenderingContext2D;
  metal: HTMLCanvasElement;
  mCtx: CanvasRenderingContext2D;
  rough: HTMLCanvasElement;
  rCtx: CanvasRenderingContext2D;
  bump: HTMLCanvasElement;
  bCtx: CanvasRenderingContext2D;
}

function createCanvasBundle(w: number, h: number): CanvasBundle | null {
  const make = () => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  const color = make();
  const metal = make();
  const rough = make();
  const bump = make();
  const cCtx = color.getContext("2d");
  const mCtx = metal.getContext("2d");
  const rCtx = rough.getContext("2d");
  const bCtx = bump.getContext("2d");
  if (!cCtx || !mCtx || !rCtx || !bCtx) return null;
  return { color, cCtx, metal, mCtx, rough, rCtx, bump, bCtx };
}

function makeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy = 8
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawMultiLayerEdgeCanvas(
  layers: number,
  material: string,
  mode: PcbViewMode
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const w = canvas.width;
  const h = canvas.height;
  const matLow = material.toLowerCase();

  if (mode === "xray") {
    ctx.fillStyle = "#041c28";
    ctx.fillRect(0, 0, w, h);
    const count = Math.max(2, Math.min(16, layers));
    for (let i = 1; i <= count; i++) {
      const y = (i * h) / (count + 1);
      ctx.fillStyle = "rgba(0, 240, 255, 0.85)";
      ctx.fillRect(0, y - 3, w, 6);
    }
    return canvas;
  }

  // Metal core backing when Aluminum or Copper Base
  if (matLow.includes("aluminum")) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#1d5d3d");
    grad.addColorStop(0.08, "#e6b83c");
    grad.addColorStop(0.16, "#f1f5f9");
    grad.addColorStop(0.24, "#cbd5e1");
    grad.addColorStop(0.55, "#94a3b8");
    grad.addColorStop(0.85, "#cbd5e1");
    grad.addColorStop(1, "#64748b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Horizontal brushed streaks
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (let y = 80; y < h; y += 6) ctx.fillRect(0, y, w, 2);
    return canvas;
  }

  if (matLow.includes("copper")) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#1d5d3d");
    grad.addColorStop(0.1, "#e6b83c");
    grad.addColorStop(0.18, "#c25c28");
    grad.addColorStop(0.55, "#9a3f16");
    grad.addColorStop(1, "#7c2d12");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,220,180,0.08)";
    for (let y = 90; y < h; y += 5) ctx.fillRect(0, y, w, 2);
    return canvas;
  }

  if (matLow.includes("rogers")) {
    ctx.fillStyle = "#cfc6b4";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(90,80,65,0.14)";
    for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
  } else {
    // Classic amber-brown FR-4 prepreg fiberglass laminate cross-section
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#6c5328");
    grad.addColorStop(0.15, "#876934");
    grad.addColorStop(0.5, "#6f5529");
    grad.addColorStop(0.85, "#876934");
    grad.addColorStop(1, "#5d4620");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fiberglass cloth striations
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? "rgba(255,235,190,0.08)" : "rgba(30,20,5,0.12)";
      ctx.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = "rgba(255,230,175,0.05)";
      ctx.fillRect(x, 0, 6, h);
    }
  }

  // Internal & outer copper planes matching layer count
  const copperPlanes = Math.max(2, Math.min(16, layers));
  const topMargin = 24;
  const bottomMargin = 24;
  const span = h - topMargin - bottomMargin;
  const stripeH = copperPlanes >= 10 ? 7 : copperPlanes >= 6 ? 9 : 12;

  for (let i = 0; i < copperPlanes; i++) {
    const t = copperPlanes === 1 ? 0.5 : i / (copperPlanes - 1);
    const y = topMargin + t * span;
    const isOuter = i === 0 || i === copperPlanes - 1;
    // Slight dark prepreg shadow bordering the copper foil
    ctx.fillStyle = "rgba(30, 18, 6, 0.55)";
    ctx.fillRect(0, y - stripeH / 2 - 3, w, stripeH + 6);
    // Copper foil stripe
    ctx.fillStyle = isOuter ? "#e6a84c" : "#cf8a32";
    ctx.fillRect(0, y - stripeH / 2, w, stripeH);
    // Specular highlight line
    ctx.fillStyle = "rgba(255, 240, 195, 0.45)";
    ctx.fillRect(0, y - 1, w, 2);
  }

  return canvas;
}

/**
 * Generates synchronized high-res PBR texture sets (color, metalness, roughness, bump)
 * for a pure bare PCB — zero electronic components.
 */
export function createBarePcbTextureSet(opts: BarePcbTextureOptions): BarePcbTextureSet {
  if (typeof document === "undefined") {
    const empty = new THREE.CanvasTexture({} as HTMLCanvasElement);
    return {
      topMap: empty,
      topMetalnessMap: empty,
      topRoughnessMap: empty,
      topBumpMap: empty,
      bottomMap: empty,
      bottomMetalnessMap: empty,
      bottomRoughnessMap: empty,
      bottomBumpMap: empty,
      edgeMap: empty,
      dispose: () => empty.dispose(),
    };
  }

  const {
    solderMaskHex,
    solderMaskId = "",
    isMatte = false,
    mode,
    surfaceFinish,
    silkscreen = "White",
    material = "FR-4",
    layers = 4,
    edgeConnector = false,
    edgeConnectorSide = "left",
    castellatedHoles = false,
    headerText = "FEITIAN PCB",
    subText = "IPC-A-600 CLASS 3 • UL 94V-0",
    specText = "",
    holeInsetRatioX = 0.055,
    holeInsetRatioZ = 0.082,
    holeRadiusRatio = 0.022,
  } = opts;

  const isBareMask =
    mode === "bare" ||
    solderMaskId.toLowerCase().includes("none") ||
    solderMaskId.toLowerCase().includes("bare");
  const isXRay = mode === "xray";
  const isWhiteMask = !isXRay && !isBareMask && luminance(solderMaskHex) > 0.72;
  const isBlackMask =
    !isXRay && !isBareMask && (solderMaskId.toLowerCase().includes("black") || luminance(solderMaskHex) < 0.14);
  const effectiveMatte = isMatte || isBlackMask;
  const matLow = material.toLowerCase();

  const padCss = getFinishPadCss(surfaceFinish, isXRay);
  const padHighlightCss = isXRay ? "#99f6e4" : tintHex(padCss, 0.35);

  // Base solder-mask roughness grayscale value
  const maskRoughHex = isXRay
    ? "#262626"
    : isBareMask
    ? "#888888"
    : effectiveMatte
    ? "#969696"
    : "#404040";

  // Metal pad roughness (mirror gleam for ENIG/Silver/Hard Gold, slight satin for HASL/OSP)
  const padRoughHex =
    isXRay
      ? "#1e1e1e"
      : surfaceFinish === "hasl"
      ? "#323232"
      : surfaceFinish === "osp"
      ? "#3c3c3c"
      : "#202020";

  // Sub-mask copper pour & trace color
  let baseFill = solderMaskHex;
  let pourColor = tintHex(solderMaskHex, isBlackMask ? 0.1 : isWhiteMask ? -0.06 : 0.14);
  let traceColor = tintHex(solderMaskHex, isBlackMask ? 0.16 : isWhiteMask ? -0.1 : 0.24);
  let isoDarkColor = tintHex(solderMaskHex, isBlackMask ? -0.35 : -0.32);

  if (isXRay) {
    baseFill = "#03131c";
    pourColor = "rgba(0, 180, 216, 0.16)";
    traceColor = "rgba(0, 240, 255, 0.85)";
    isoDarkColor = "#01090e";
  } else if (isBareMask) {
    baseFill = matLow.includes("rogers") ? "#dfd6c5" : "#9e7338";
    pourColor = "#c97434";
    traceColor = "#df8540";
    isoDarkColor = "#755122";
  } else if (matLow.includes("rogers")) {
    baseFill = "#dbd3c2";
    pourColor = "#c5baa5";
    traceColor = "#e6b83c";
    isoDarkColor = "#afa48e";
  }

  let silkColor = "#f8fafc";
  if (silkscreen === "Black" || isWhiteMask) silkColor = "#111827";
  else if (silkscreen === "Yellow") silkColor = "#facc15";
  if (isXRay) silkColor = "rgba(103, 232, 249, 0.85)";

  const drawFiberglassWeave = (cCtx: CanvasRenderingContext2D, bCtx: CanvasRenderingContext2D, w: number, h: number) => {
    const step = 12;
    cCtx.fillStyle = isXRay
      ? "rgba(0, 240, 255, 0.025)"
      : isWhiteMask
      ? "rgba(0, 0, 0, 0.022)"
      : "rgba(255, 255, 255, 0.032)";
    bCtx.fillStyle = "#707070";
    for (let x = 0; x < w; x += step) {
      cCtx.fillRect(x, 0, 5, h);
      bCtx.fillRect(x, 0, 4, h);
    }
    for (let y = 0; y < h; y += step) {
      cCtx.fillRect(0, y, w, 5);
      bCtx.fillRect(0, y, w, 4);
    }
  };

  // Helper to paint an exposed metallic pad consistently across all 4 PBR maps
  const paintPadRect = (
    b: CanvasBundle,
    x: number,
    y: number,
    w: number,
    h: number,
    radius = 3,
    isCopperOnly = false
  ) => {
    const { cCtx, mCtx, rCtx, bCtx } = b;
    const fill = isCopperOnly ? traceColor : padCss;
    drawRoundedRectPath(cCtx, x, y, w, h, radius);
    cCtx.fillStyle = fill;
    cCtx.fill();
    if (!isXRay && !isCopperOnly) {
      cCtx.strokeStyle = padHighlightCss;
      cCtx.lineWidth = 1.2;
      cCtx.stroke();
    }

    drawRoundedRectPath(mCtx, x, y, w, h, radius);
    mCtx.fillStyle = isCopperOnly ? "#d8d8d8" : "#f5f5f5";
    mCtx.fill();

    drawRoundedRectPath(rCtx, x, y, w, h, radius);
    rCtx.fillStyle = padRoughHex;
    rCtx.fill();

    drawRoundedRectPath(bCtx, x, y, w, h, radius);
    bCtx.fillStyle = "#dcdcdc";
    bCtx.fill();
  };

  const paintPadCircle = (
    b: CanvasBundle,
    cx: number,
    cy: number,
    r: number,
    drillR = 0
  ) => {
    const { cCtx, mCtx, rCtx, bCtx } = b;
    // Outer metallic annular ring
    cCtx.beginPath();
    cCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cCtx.fillStyle = padCss;
    cCtx.fill();

    mCtx.beginPath();
    mCtx.arc(cx, cy, r, 0, Math.PI * 2);
    mCtx.fillStyle = "#f5f5f5";
    mCtx.fill();

    rCtx.beginPath();
    rCtx.arc(cx, cy, r, 0, Math.PI * 2);
    rCtx.fillStyle = padRoughHex;
    rCtx.fill();

    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.fillStyle = "#dedede";
    bCtx.fill();

    if (drillR > 0) {
      cCtx.beginPath();
      cCtx.arc(cx, cy, drillR, 0, Math.PI * 2);
      cCtx.fillStyle = "#0b0f16";
      cCtx.fill();

      mCtx.beginPath();
      mCtx.arc(cx, cy, drillR, 0, Math.PI * 2);
      mCtx.fillStyle = "#080808";
      mCtx.fill();

      rCtx.beginPath();
      rCtx.arc(cx, cy, drillR, 0, Math.PI * 2);
      rCtx.fillStyle = "#f5f5f5";
      rCtx.fill();

      bCtx.beginPath();
      bCtx.arc(cx, cy, drillR, 0, Math.PI * 2);
      bCtx.fillStyle = "#060606";
      bCtx.fill();
    }
  };

  // Helper to paint a sub-mask trace with dark isolation margin + bump relief
  const paintTracePolyline = (
    b: CanvasBundle,
    pts: Array<[number, number]>,
    width: number,
    isoMargin = 5
  ) => {
    const strokePts = (ctx: CanvasRenderingContext2D, color: string, lw: number) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    };
    if (!isXRay) {
      strokePts(b.cCtx, isoDarkColor, width + isoMargin * 2);
      strokePts(b.bCtx, "#555555", width + isoMargin * 2);
    }
    strokePts(b.cCtx, traceColor, width);
    strokePts(b.bCtx, "#b4b4b4", width);
    if (isBareMask || isXRay) {
      strokePts(b.mCtx, isBareMask ? "#d8d8d8" : "#808080", width);
      strokePts(b.rCtx, isBareMask ? "#3a3a3a" : "#2e2e2e", width);
    }
  };

  const paintSilkText = (b: CanvasBundle, text: string, x: number, y: number, font: string, align: CanvasTextAlign = "left") => {
    if (silkscreen === "None" || isBareMask) return;
    b.cCtx.font = font;
    b.cCtx.fillStyle = silkColor;
    b.cCtx.textAlign = align;
    b.cCtx.fillText(text, x, y);

    b.mCtx.font = font;
    b.mCtx.fillStyle = "#000000";
    b.mCtx.textAlign = align;
    b.mCtx.fillText(text, x, y);

    b.rCtx.font = font;
    b.rCtx.fillStyle = "#c8c8c8";
    b.rCtx.textAlign = align;
    b.rCtx.fillText(text, x, y);

    b.bCtx.font = font;
    b.bCtx.fillStyle = "#e8e8e8";
    b.bCtx.textAlign = align;
    b.bCtx.fillText(text, x, y);
  };

  const paintSilkRect = (b: CanvasBundle, x: number, y: number, w: number, h: number, lw = 2.5) => {
    if (silkscreen === "None" || isBareMask) return;
    const draw = (ctx: CanvasRenderingContext2D, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.strokeRect(x, y, w, h);
    };
    draw(b.cCtx, silkColor);
    draw(b.mCtx, "#000000");
    draw(b.rCtx, "#c8c8c8");
    draw(b.bCtx, "#e8e8e8");
  };

  const paintSilkLine = (b: CanvasBundle, x1: number, y1: number, x2: number, y2: number, lw = 2.5) => {
    if (silkscreen === "None" || isBareMask) return;
    const draw = (ctx: CanvasRenderingContext2D, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    draw(b.cCtx, silkColor);
    draw(b.mCtx, "#000000");
    draw(b.rCtx, "#c8c8c8");
    draw(b.bCtx, "#e8e8e8");
  };

  // =========================================================================
  // 1. TOP FACE PBR ARTWORK (2048 × 1408)
  // =========================================================================
  const tw = 2048;
  const th = 1408;
  const top = createCanvasBundle(tw, th);

  if (top) {
    // Base substrate fills
    top.cCtx.fillStyle = baseFill;
    top.cCtx.fillRect(0, 0, tw, th);
    top.mCtx.fillStyle = "#000000";
    top.mCtx.fillRect(0, 0, tw, th);
    top.rCtx.fillStyle = maskRoughHex;
    top.rCtx.fillRect(0, 0, tw, th);
    top.bCtx.fillStyle = "#686868";
    top.bCtx.fillRect(0, 0, tw, th);

    drawFiberglassWeave(top.cCtx, top.bCtx, tw, th);

    // Subtle sub-mask copper ground pours with crisp margins
    const pourRegions: Array<[number, number, number, number]> = [
      [175, 110, tw - 350, 175],
      [175, th - 285, tw - 350, 175],
      [175, 315, 290, th - 630],
      [tw - 465, 315, 290, th - 630],
      [500, 315, tw - 1000, 130],
      [500, th - 445, tw - 1000, 130],
    ];
    pourRegions.forEach(([rx, ry, rw, rh]) => {
      drawRoundedRectPath(top.cCtx, rx, ry, rw, rh, 18);
      top.cCtx.fillStyle = pourColor;
      top.cCtx.fill();

      drawRoundedRectPath(top.bCtx, rx, ry, rw, rh, 18);
      top.bCtx.fillStyle = "#949494";
      top.bCtx.fill();

      if (isBareMask) {
        drawRoundedRectPath(top.mCtx, rx, ry, rw, rh, 18);
        top.mCtx.fillStyle = "#cfcfcf";
        top.mCtx.fill();
        drawRoundedRectPath(top.rCtx, rx, ry, rw, rh, 18);
        top.rCtx.fillStyle = "#3e3e3e";
        top.rCtx.fill();
      }
    });

    // High-density CAD grid lines in X-ray mode
    if (isXRay) {
      top.cCtx.strokeStyle = "rgba(0, 240, 255, 0.08)";
      top.cCtx.lineWidth = 1.5;
      for (let x = 0; x < tw; x += 64) {
        top.cCtx.beginPath();
        top.cCtx.moveTo(x, 0);
        top.cCtx.lineTo(x, th);
        top.cCtx.stroke();
      }
      for (let y = 0; y < th; y += 64) {
        top.cCtx.beginPath();
        top.cCtx.moveTo(0, y);
        top.cCtx.lineTo(tw, y);
        top.cCtx.stroke();
      }
    }

    const cx = tw * 0.5;
    const cy = th * 0.5;

    // 45° Differential High-Speed Routing Buses fanning out from center BGA
    const busLeftTop = 7;
    for (let i = 0; i < busLeftTop; i++) {
      const off = (i - (busLeftTop - 1) / 2) * 16;
      paintTracePolyline(
        top,
        [
          [cx - 170, cy - 110 + off],
          [cx - 300, cy - 110 + off],
          [cx - 430, cy - 230 + off],
          [560, cy - 230 + off],
          [505, 430 + i * 16],
        ],
        6,
        3
      );
    }

    const busRightTop = 8;
    for (let i = 0; i < busRightTop; i++) {
      const off = (i - (busRightTop - 1) / 2) * 16;
      paintTracePolyline(
        top,
        [
          [cx + 170, cy - 90 + off],
          [cx + 320, cy - 90 + off],
          [cx + 430, cy - 200 + off],
          [1470, cy - 200 + off],
          [1540, 420 + i * 16],
        ],
        6,
        3
      );
    }

    const busLeftBot = 8;
    for (let i = 0; i < busLeftBot; i++) {
      const off = (i - (busLeftBot - 1) / 2) * 16;
      paintTracePolyline(
        top,
        [
          [cx - 140 + off, cy + 170],
          [cx - 140 + off, cy + 280],
          [cx - 300 + off, cy + 380],
          [600, cy + 380 + off * 0.8],
          [490, 960 + i * 14],
        ],
        6,
        3
      );
    }

    const busRightBot = 9;
    for (let i = 0; i < busRightBot; i++) {
      const off = (i - (busRightBot - 1) / 2) * 16;
      paintTracePolyline(
        top,
        [
          [cx + 165, cy + 75 + off],
          [cx + 310, cy + 75 + off],
          [cx + 430, cy + 210 + off],
          [1500, cy + 210 + off],
          [1610, 930 + i * 13],
        ],
        6,
        3
      );
    }

    // Thick Power Distribution Buses (VCC/GND rails)
    paintTracePolyline(
      top,
      [
        [240, 210],
        [cx - 240, 210],
        [cx - 170, 280],
        [cx - 170, cy - 170],
      ],
      14,
      6
    );
    paintTracePolyline(
      top,
      [
        [tw - 240, 210],
        [cx + 240, 210],
        [cx + 170, 280],
        [cx + 170, cy - 170],
      ],
      14,
      6
    );
    paintTracePolyline(
      top,
      [
        [240, th - 210],
        [tw - 240, th - 210],
      ],
      12,
      5
    );

    // Serpentine Length-Matched Delay Tuning Meanders (Top & Bottom of BGA)
    const drawMeander = (startX: number, startY: number, cycles: number, amp: number, stepX: number) => {
      const pts: Array<[number, number]> = [[startX, startY]];
      let x = startX;
      for (let i = 0; i < cycles; i++) {
        pts.push([x, startY + (i % 2 === 0 ? -amp : amp)]);
        x += stepX;
        pts.push([x, startY + (i % 2 === 0 ? -amp : amp)]);
        pts.push([x, startY]);
        x += stepX * 0.55;
        pts.push([x, startY]);
      }
      paintTracePolyline(top, pts, 5, 2.5);
    };

    drawMeander(cx - 170, 355, 8, 28, 26);
    drawMeander(cx - 170, 395, 8, 22, 26);
    drawMeander(cx - 135, th - 365, 7, 26, 26);

    // USB-C differential pairs from right edge to central BGA
    for (let u = 0; u < 6; u++) {
      const uy = cy - 60 + u * 24;
      paintTracePolyline(
        top,
        [
          [tw - 195, uy],
          [tw - 380, uy],
          [tw - 460, uy + (u < 3 ? -30 : 30)],
          [cx + 185, cy + (u - 2.5) * 20],
        ],
        5,
        2.5
      );
    }

    // Symmetrical BGA Dogbone Fanout Pads & Microvias (14 × 14 Matrix)
    const bgaCount = 14;
    const bgaPitch = 25;
    const bgaHalf = ((bgaCount - 1) * bgaPitch) / 2;
    for (let r = 0; r < bgaCount; r++) {
      for (let c = 0; c < bgaCount; c++) {
        // Leave realistic inner power/ground cluster + dense perimeter ring
        const isEdge = r < 4 || r >= bgaCount - 4 || c < 4 || c >= bgaCount - 4;
        const isCenterCluster = r >= 5 && r <= 8 && c >= 5 && c <= 8;
        if (!isEdge && !isCenterCluster) continue;

        const px = cx - bgaHalf + c * bgaPitch;
        const py = cy - bgaHalf + r * bgaPitch;
        paintPadCircle(top, px, py, isCenterCluster ? 6.5 : 7.5, isCenterCluster ? 2.5 : 0);

        // Microvia dogbone for outer rows
        if (isEdge && (r + c) % 2 === 0) {
          const dx = c < bgaCount / 2 ? -9 : 9;
          const dy = r < bgaCount / 2 ? -9 : 9;
          paintTracePolyline(top, [[px, py], [px + dx, py + dy]], 3.5, 1);
          paintPadCircle(top, px + dx, py + dy, 4.2, 2.0);
        }
      }
    }

    // Left QFP-48 Bare SMT Pad Footprint
    const qfp1X = 435;
    const qfp1Y = 480;
    const qfpSpan = 88;
    const qfpPins = 12;
    const qfpStep = (qfpSpan * 2 - 20) / (qfpPins - 1);
    for (let i = 0; i < qfpPins; i++) {
      const p = -qfpSpan + 10 + i * qfpStep;
      paintPadRect(top, qfp1X + p - 4, qfp1Y - qfpSpan - 28, 8, 28, 2);
      paintPadRect(top, qfp1X + p - 4, qfp1Y + qfpSpan, 8, 28, 2);
      paintPadRect(top, qfp1X - qfpSpan - 28, qfp1Y + p - 4, 28, 8, 2);
      paintPadRect(top, qfp1X + qfpSpan, qfp1Y + p - 4, 28, 8, 2);
    }
    // Exposed thermal center pad with thermal via array
    paintPadRect(top, qfp1X - 46, qfp1Y - 46, 92, 92, 4);
    for (let vx = -28; vx <= 28; vx += 28) {
      for (let vy = -28; vy <= 28; vy += 28) {
        paintPadCircle(top, qfp1X + vx, qfp1Y + vy, 6, 3);
      }
    }

    // Right-Top SOIC-16 Bare SMT Pad Footprint
    const soicX = 1585;
    const soicY = 470;
    for (let p = 0; p < 8; p++) {
      const py = soicY - 84 + p * 24;
      paintPadRect(top, soicX - 82, py - 6, 38, 12, 2);
      paintPadRect(top, soicX + 44, py - 6, 38, 12, 2);
    }

    // Bottom-Left 2×6 Plated Through-Hole Header Array
    const hdrX = 435;
    const hdrY = 935;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 6; c++) {
        const hx = hdrX - 18 + r * 36;
        const hy = hdrY - 90 + c * 36;
        if (r === 0 && c === 0) {
          // Square Pin-1 pad
          paintPadRect(top, hx - 14, hy - 14, 28, 28, 3);
          top.cCtx.beginPath();
          top.cCtx.arc(hx, hy, 7.5, 0, Math.PI * 2);
          top.cCtx.fillStyle = "#0b0f16";
          top.cCtx.fill();
          top.bCtx.beginPath();
          top.bCtx.arc(hx, hy, 7.5, 0, Math.PI * 2);
          top.bCtx.fillStyle = "#060606";
          top.bCtx.fill();
          top.mCtx.beginPath();
          top.mCtx.arc(hx, hy, 7.5, 0, Math.PI * 2);
          top.mCtx.fillStyle = "#080808";
          top.mCtx.fill();
        } else {
          paintPadCircle(top, hx, hy, 14, 7.5);
        }
      }
    }

    // Right-Edge USB-C 24-Pin Bare SMT Pad Row + 4 Oval Plated Shield Slots
    const usbX = tw - 142;
    const usbY = cy;
    for (let i = 0; i < 16; i++) {
      const py = usbY - 75 + i * 10;
      paintPadRect(top, usbX - 58, py - 2.6, 26, 5.2, 1);
    }
    // 4 oval shield mounting slots
    const paintOvalSlot = (ox: number, oy: number, ow: number, oh: number) => {
      drawRoundedRectPath(top.cCtx, ox - ow / 2, oy - oh / 2, ow, oh, oh / 2);
      top.cCtx.fillStyle = padCss;
      top.cCtx.fill();
      drawRoundedRectPath(top.mCtx, ox - ow / 2, oy - oh / 2, ow, oh, oh / 2);
      top.mCtx.fillStyle = "#f5f5f5";
      top.mCtx.fill();
      drawRoundedRectPath(top.rCtx, ox - ow / 2, oy - oh / 2, ow, oh, oh / 2);
      top.rCtx.fillStyle = padRoughHex;
      top.rCtx.fill();
      drawRoundedRectPath(top.bCtx, ox - ow / 2, oy - oh / 2, ow, oh, oh / 2);
      top.bCtx.fillStyle = "#dcdcdc";
      top.bCtx.fill();

      drawRoundedRectPath(top.cCtx, ox - ow / 2 + 6, oy - oh / 2 + 6, ow - 12, oh - 12, (oh - 12) / 2);
      top.cCtx.fillStyle = "#0b0f16";
      top.cCtx.fill();
      drawRoundedRectPath(top.mCtx, ox - ow / 2 + 6, oy - oh / 2 + 6, ow - 12, oh - 12, (oh - 12) / 2);
      top.mCtx.fillStyle = "#080808";
      top.mCtx.fill();
      drawRoundedRectPath(top.rCtx, ox - ow / 2 + 6, oy - oh / 2 + 6, ow - 12, oh - 12, (oh - 12) / 2);
      top.rCtx.fillStyle = "#f5f5f5";
      top.rCtx.fill();
      drawRoundedRectPath(top.bCtx, ox - ow / 2 + 6, oy - oh / 2 + 6, ow - 12, oh - 12, (oh - 12) / 2);
      top.bCtx.fillStyle = "#060606";
      top.bCtx.fill();
    };
    paintOvalSlot(usbX - 38, usbY - 102, 42, 20);
    paintOvalSlot(usbX - 38, usbY + 102, 42, 20);
    paintOvalSlot(usbX + 18, usbY - 102, 42, 20);
    paintOvalSlot(usbX + 18, usbY + 102, 42, 20);

    // Bottom-Right QFN-20 bare pad ring + thermal pad
    const qfnX = 1605;
    const qfnY = 965;
    for (let i = 0; i < 5; i++) {
      const p = -36 + i * 18;
      paintPadRect(top, qfnX + p - 4.5, qfnY - 64, 9, 20, 2);
      paintPadRect(top, qfnX + p - 4.5, qfnY + 44, 9, 20, 2);
      paintPadRect(top, qfnX - 64, qfnY + p - 4.5, 20, 9, 2);
      paintPadRect(top, qfnX + 44, qfnY + p - 4.5, 20, 9, 2);
    }
    paintPadRect(top, qfnX - 30, qfnY - 30, 60, 60, 3);

    // Organized 0603 / 0402 Bare SMD Passive Pad Pairs around decoupling zones
    const paintSmdPair = (px: number, py: number, vertical = false) => {
      if (vertical) {
        paintPadRect(top, px - 10, py - 21, 20, 14, 2);
        paintPadRect(top, px - 10, py + 7, 20, 14, 2);
      } else {
        paintPadRect(top, px - 21, py - 10, 14, 20, 2);
        paintPadRect(top, px + 7, py - 10, 14, 20, 2);
      }
    };
    for (let i = 0; i < 6; i++) {
      paintSmdPair(cx - 265, cy - 125 + i * 50, false);
      paintSmdPair(cx + 265, cy - 125 + i * 50, false);
    }
    for (let i = 0; i < 6; i++) {
      paintSmdPair(cx - 125 + i * 50, cy - 255, true);
      paintSmdPair(cx - 125 + i * 50, cy + 255, true);
    }
    for (let i = 0; i < 5; i++) {
      paintSmdPair(690 + i * 52, 925, true);
      paintSmdPair(690 + i * 52, 1005, true);
      paintSmdPair(1180 + i * 52, 925, true);
      paintSmdPair(1180 + i * 52, 1005, true);
    }

    // Perimeter Ground-Plane Stitching Via Fence
    for (let x = 230; x <= tw - 230; x += 68) {
      paintPadCircle(top, x, 64, 7.5, 3.6);
      paintPadCircle(top, x, th - 64, 7.5, 3.6);
    }
    for (let y = 210; y <= th - 210; y += 68) {
      paintPadCircle(top, 58, y, 7.5, 3.6);
      paintPadCircle(top, tw - 58, y, 7.5, 3.6);
    }

    // Additional scattered ground vias in pours
    for (let x = 240; x < tw - 240; x += 140) {
      paintPadCircle(top, x, 195, 7, 3.3);
      paintPadCircle(top, x + 50, th - 195, 7, 3.3);
    }

    // Beveled Gold Edge Fingers (Left or Bottom)
    if (edgeConnector) {
      const fColor = isXRay ? "#00f0ff" : "#e6b83c";
      if (edgeConnectorSide === "left") {
        for (let y = 230; y <= th - 230; y += 44) {
          drawRoundedRectPath(top.cCtx, 14, y - 13, 88, 26, 4);
          top.cCtx.fillStyle = fColor;
          top.cCtx.fill();
          drawRoundedRectPath(top.mCtx, 14, y - 13, 88, 26, 4);
          top.mCtx.fillStyle = "#f8f8f8";
          top.mCtx.fill();
          drawRoundedRectPath(top.rCtx, 14, y - 13, 88, 26, 4);
          top.rCtx.fillStyle = "#1c1c1c";
          top.rCtx.fill();
          drawRoundedRectPath(top.bCtx, 14, y - 13, 88, 26, 4);
          top.bCtx.fillStyle = "#e0e0e0";
          top.bCtx.fill();
          // Trace stub into board
          paintTracePolyline(top, [[102, y], [148, y]], 6, 2);
          paintPadCircle(top, 148, y, 7, 3.5);
        }
      } else {
        for (let x = 260; x <= tw - 260; x += 48) {
          drawRoundedRectPath(top.cCtx, x - 14, th - 102, 28, 88, 4);
          top.cCtx.fillStyle = fColor;
          top.cCtx.fill();
          drawRoundedRectPath(top.mCtx, x - 14, th - 102, 28, 88, 4);
          top.mCtx.fillStyle = "#f8f8f8";
          top.mCtx.fill();
          drawRoundedRectPath(top.rCtx, x - 14, th - 102, 28, 88, 4);
          top.rCtx.fillStyle = "#1c1c1c";
          top.rCtx.fill();
          drawRoundedRectPath(top.bCtx, x - 14, th - 102, 28, 88, 4);
          top.bCtx.fillStyle = "#e0e0e0";
          top.bCtx.fill();
          paintTracePolyline(top, [[x, th - 102], [x, th - 148]], 6, 2);
          paintPadCircle(top, x, th - 148, 7, 3.5);
        }
      }
    }

    // Castellated Half-Hole Pads along Left & Right borders
    if (castellatedHoles) {
      for (let y = 260; y <= th - 260; y += 72) {
        paintPadCircle(top, 0, y, 22, 11);
        paintPadCircle(top, tw, y, 22, 11);
      }
    }

    // Corner M3 Mounting Hole Thermal-Relief Pad Rings (aligned with physical holes)
    const hx = tw * holeInsetRatioX;
    const hz = th * holeInsetRatioZ;
    const hr = tw * holeRadiusRatio;
    const cornerPositions: Array<[number, number]> = [
      [hx, hz],
      [tw - hx, hz],
      [hx, th - hz],
      [tw - hx, th - hz],
    ];
    cornerPositions.forEach(([mx, my]) => {
      // 8 thermal spokes
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        top.cCtx.strokeStyle = padCss;
        top.cCtx.lineWidth = 6;
        top.cCtx.beginPath();
        top.cCtx.moveTo(mx + Math.cos(ang) * (hr * 1.15), my + Math.sin(ang) * (hr * 1.15));
        top.cCtx.lineTo(mx + Math.cos(ang) * (hr * 2.05), my + Math.sin(ang) * (hr * 2.05));
        top.cCtx.stroke();

        top.mCtx.strokeStyle = "#f2f2f2";
        top.mCtx.lineWidth = 6;
        top.mCtx.beginPath();
        top.mCtx.moveTo(mx + Math.cos(ang) * (hr * 1.15), my + Math.sin(ang) * (hr * 1.15));
        top.mCtx.lineTo(mx + Math.cos(ang) * (hr * 2.05), my + Math.sin(ang) * (hr * 2.05));
        top.mCtx.stroke();
      }
      paintPadCircle(top, mx, my, hr * 1.72, hr * 0.98);
    });

    // Crisp Bare-PCB Silkscreen Courtyards, Designators, Fiducials & Traceability
    if (silkscreen !== "None" && !isBareMask) {
      // Empty placement courtyards
      paintSilkRect(top, cx - 210, cy - 210, 420, 420, 3.2);
      paintSilkRect(top, qfp1X - 130, qfp1Y - 130, 260, 260, 2.8);
      paintSilkRect(top, soicX - 102, soicY - 108, 204, 216, 2.8);
      paintSilkRect(top, hdrX - 42, hdrY - 118, 84, 236, 2.8);
      paintSilkRect(top, qfnX - 78, qfnY - 78, 156, 156, 2.5);
      paintSilkRect(top, usbX - 80, usbY - 122, 130, 244, 2.8);

      // Pin-1 indicators
      const paintDot = (dx: number, dy: number, r: number) => {
        top.cCtx.beginPath();
        top.cCtx.arc(dx, dy, r, 0, Math.PI * 2);
        top.cCtx.fillStyle = silkColor;
        top.cCtx.fill();
        top.bCtx.beginPath();
        top.bCtx.arc(dx, dy, r, 0, Math.PI * 2);
        top.bCtx.fillStyle = "#e8e8e8";
        top.bCtx.fill();
      };
      paintDot(cx - 228, cy - 222, 8);
      paintDot(qfp1X - 144, qfp1Y - 140, 7);
      paintDot(soicX - 116, soicY - 114, 6);
      paintDot(hdrX - 54, hdrY - 90, 6);

      // Component Reference Designators
      paintSilkText(top, "U1 • BGA-196", cx, cy - 225, "bold 20px 'JetBrains Mono', monospace", "center");
      paintSilkText(top, "U2 • QFP-48", qfp1X, qfp1Y - 144, "bold 18px 'JetBrains Mono', monospace", "center");
      paintSilkText(top, "U3 • SOIC-16", soicX, soicY - 122, "bold 18px 'JetBrains Mono', monospace", "center");
      paintSilkText(top, "U4 • QFN-20", qfnX, qfnY - 92, "bold 18px 'JetBrains Mono', monospace", "center");
      paintSilkText(top, "J1 • 2x6 PTH", hdrX, hdrY - 134, "bold 17px 'JetBrains Mono', monospace", "center");
      paintSilkText(top, "J2 • USB-C", usbX - 12, usbY - 138, "bold 18px 'JetBrains Mono', monospace", "center");

      // Main Branding & Spec Block
      paintSilkText(top, headerText, cx, 168, "bold 36px 'JetBrains Mono', monospace", "center");
      paintSilkText(top, subText, cx, 204, "bold 19px 'JetBrains Mono', monospace", "center");
      if (specText) {
        paintSilkText(top, specText, cx, th - 148, "bold 20px 'JetBrains Mono', monospace", "center");
      } else {
        paintSilkText(
          top,
          `${layers}L • ${material.toUpperCase()} • ${surfaceFinish.toUpperCase()} • REV 4.2`,
          cx,
          th - 148,
          "bold 20px 'JetBrains Mono', monospace",
          "center"
        );
      }
      paintSilkText(top, "RoHS Pb-FREE", tw - 225, 165, "bold 18px 'JetBrains Mono', monospace", "right");
      paintSilkText(top, "ESD SAFE", 225, 165, "bold 18px 'JetBrains Mono', monospace", "left");
      paintSilkText(top, "VCC / 3V3 / GND", 225, th - 148, "bold 16px 'JetBrains Mono', monospace", "left");
      paintSilkText(top, "100% AOI + FLYING PROBE", tw - 225, th - 148, "bold 16px 'JetBrains Mono', monospace", "right");

      // 2D DataMatrix Traceability Code
      const dmX = tw - 310;
      const dmY = th - 335;
      paintSilkRect(top, dmX, dmY, 96, 96, 2.5);
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const filled = r === 0 || c === 0 || (r * 7 + c * 11) % 3 === 0 || ((r + c) % 2 === 0 && (r === 7 || c === 7));
          if (filled) {
            top.cCtx.fillStyle = silkColor;
            top.cCtx.fillRect(dmX + 8 + c * 10, dmY + 8 + r * 10, 8.5, 8.5);
            top.bCtx.fillStyle = "#e8e8e8";
            top.bCtx.fillRect(dmX + 8 + c * 10, dmY + 8 + r * 10, 8.5, 8.5);
          }
        }
      }

      // Optical Alignment Fiducial Targets
      const paintFiducial = (fx: number, fy: number) => {
        paintPadCircle(top, fx, fy, 11, 0);
        top.cCtx.strokeStyle = silkColor;
        top.cCtx.lineWidth = 2.5;
        top.cCtx.beginPath();
        top.cCtx.arc(fx, fy, 20, 0, Math.PI * 2);
        top.cCtx.stroke();
        paintSilkLine(top, fx - 27, fy, fx - 14, fy, 2);
        paintSilkLine(top, fx + 14, fy, fx + 27, fy, 2);
        paintSilkLine(top, fx, fy - 27, fx, fy - 14, 2);
        paintSilkLine(top, fx, fy + 14, fx, fy + 27, 2);
      };
      paintFiducial(220, 250);
      paintFiducial(tw - 220, 250);
      paintFiducial(220, th - 250);
    }
  }

  // =========================================================================
  // 2. BOTTOM FACE PBR ARTWORK (1536 × 1056)
  // =========================================================================
  const bw = 1536;
  const bh = 1056;
  const bot = createCanvasBundle(bw, bh);

  if (bot) {
    const isAluBack = !isXRay && matLow.includes("aluminum");
    const isCuBack = !isXRay && matLow.includes("copper");

    if (isAluBack) {
      bot.cCtx.fillStyle = "#cbd5e1";
      bot.cCtx.fillRect(0, 0, bw, bh);
      bot.mCtx.fillStyle = "#e8e8e8";
      bot.mCtx.fillRect(0, 0, bw, bh);
      bot.rCtx.fillStyle = "#484848";
      bot.rCtx.fillRect(0, 0, bw, bh);
      bot.bCtx.fillStyle = "#808080";
      bot.bCtx.fillRect(0, 0, bw, bh);
      // Brushed metal finish lines
      for (let y = 0; y < bh; y += 3) {
        bot.cCtx.fillStyle = y % 6 === 0 ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.06)";
        bot.cCtx.fillRect(0, y, bw, 1.5);
        bot.bCtx.fillStyle = y % 6 === 0 ? "#909090" : "#707070";
        bot.bCtx.fillRect(0, y, bw, 1.5);
      }
    } else if (isCuBack) {
      bot.cCtx.fillStyle = "#b45324";
      bot.cCtx.fillRect(0, 0, bw, bh);
      bot.mCtx.fillStyle = "#e8e8e8";
      bot.mCtx.fillRect(0, 0, bw, bh);
      bot.rCtx.fillStyle = "#424242";
      bot.rCtx.fillRect(0, 0, bw, bh);
      bot.bCtx.fillStyle = "#808080";
      bot.bCtx.fillRect(0, 0, bw, bh);
      for (let y = 0; y < bh; y += 3) {
        bot.cCtx.fillStyle = y % 6 === 0 ? "rgba(255,225,190,0.12)" : "rgba(0,0,0,0.08)";
        bot.cCtx.fillRect(0, y, bw, 1.5);
      }
    } else {
      bot.cCtx.fillStyle = baseFill;
      bot.cCtx.fillRect(0, 0, bw, bh);
      bot.mCtx.fillStyle = "#000000";
      bot.mCtx.fillRect(0, 0, bw, bh);
      bot.rCtx.fillStyle = maskRoughHex;
      bot.rCtx.fillRect(0, 0, bw, bh);
      bot.bCtx.fillStyle = "#686868";
      bot.bCtx.fillRect(0, 0, bw, bh);

      drawFiberglassWeave(bot.cCtx, bot.bCtx, bw, bh);

      // Large hatched ground plane pour
      drawRoundedRectPath(bot.cCtx, 120, 88, bw - 240, bh - 176, 18);
      bot.cCtx.fillStyle = pourColor;
      bot.cCtx.fill();
      drawRoundedRectPath(bot.bCtx, 120, 88, bw - 240, bh - 176, 18);
      bot.bCtx.fillStyle = "#929292";
      bot.bCtx.fill();

      // Differential return traces on bottom layer
      for (let i = 0; i < 6; i++) {
        const y = 310 + i * 76;
        paintTracePolyline(
          bot,
          [
            [210, y],
            [520, y],
            [620, y + (i % 2 === 0 ? 32 : -32)],
            [920, y + (i % 2 === 0 ? 32 : -32)],
            [1020, y],
            [bw - 210, y],
          ],
          5.5,
          3
        );
      }

      // Ground stitching via grid & ICT test points
      for (let x = 200; x <= bw - 200; x += 110) {
        for (let y = 160; y <= bh - 160; y += 110) {
          paintPadCircle(bot, x, y, 7, 3.2);
        }
      }

      // Gold ICT bed-of-nails test point cluster
      for (let i = 0; i < 8; i++) {
        paintPadCircle(bot, 380 + i * 110, bh * 0.5, 13, 0);
      }

      // Corner mounting holes
      const bhx = bw * holeInsetRatioX;
      const bhz = bh * holeInsetRatioZ;
      const bhr = bw * holeRadiusRatio;
      [
        [bhx, bhz],
        [bw - bhx, bhz],
        [bhx, bh - bhz],
        [bw - bhx, bh - bhz],
      ].forEach(([mx, my]) => paintPadCircle(bot, mx, my, bhr * 1.72, bhr * 0.98));

      // Mirror bottom gold fingers if enabled
      if (edgeConnector) {
        const fColor = isXRay ? "#00f0ff" : "#e6b83c";
        if (edgeConnectorSide === "left") {
          for (let y = 172; y <= bh - 172; y += 33) {
            drawRoundedRectPath(bot.cCtx, 10, y - 9.5, 66, 19, 3);
            bot.cCtx.fillStyle = fColor;
            bot.cCtx.fill();
            drawRoundedRectPath(bot.mCtx, 10, y - 9.5, 66, 19, 3);
            bot.mCtx.fillStyle = "#f8f8f8";
            bot.mCtx.fill();
            drawRoundedRectPath(bot.rCtx, 10, y - 9.5, 66, 19, 3);
            bot.rCtx.fillStyle = "#1c1c1c";
            bot.rCtx.fill();
          }
        } else {
          for (let x = 195; x <= bw - 195; x += 36) {
            drawRoundedRectPath(bot.cCtx, x - 10.5, bh - 76, 21, 66, 3);
            bot.cCtx.fillStyle = fColor;
            bot.cCtx.fill();
            drawRoundedRectPath(bot.mCtx, x - 10.5, bh - 76, 21, 66, 3);
            bot.mCtx.fillStyle = "#f8f8f8";
            bot.mCtx.fill();
            drawRoundedRectPath(bot.rCtx, x - 10.5, bh - 76, 21, 66, 3);
            bot.rCtx.fillStyle = "#1c1c1c";
            bot.rCtx.fill();
          }
        }
      }

      // Bottom silkscreen
      if (silkscreen !== "None" && !isBareMask) {
        paintSilkText(bot, `${headerText} • BOTTOM LAYER`, bw * 0.5, bh * 0.25, "bold 28px 'JetBrains Mono', monospace", "center");
        paintSilkText(
          bot,
          "ISO 9001 • IATF 16949 • IPC-A-600 CLASS 3 • UL 94V-0",
          bw * 0.5,
          bh * 0.78,
          "bold 18px 'JetBrains Mono', monospace",
          "center"
        );
        paintSilkText(bot, "100% E-TEST PASSED", bw * 0.5, bh * 0.83, "bold 16px 'JetBrains Mono', monospace", "center");
      }
    }
  }

  // =========================================================================
  // 3. EDGE TEXTURE (256 × 512)
  // =========================================================================
  const edgeCanvas = drawMultiLayerEdgeCanvas(layers, material, mode);
  const edgeMap = makeTexture(edgeCanvas, true, 4);
  edgeMap.wrapS = THREE.RepeatWrapping;
  edgeMap.wrapT = THREE.ClampToEdgeWrapping;

  const fallback = document.createElement("canvas");
  fallback.width = 4;
  fallback.height = 4;

  const topMap = makeTexture(top?.color ?? fallback, true, 8);
  const topMetalnessMap = makeTexture(top?.metal ?? fallback, false, 8);
  const topRoughnessMap = makeTexture(top?.rough ?? fallback, false, 8);
  const topBumpMap = makeTexture(top?.bump ?? fallback, false, 8);

  const bottomMap = makeTexture(bot?.color ?? fallback, true, 8);
  const bottomMetalnessMap = makeTexture(bot?.metal ?? fallback, false, 8);
  const bottomRoughnessMap = makeTexture(bot?.rough ?? fallback, false, 8);
  const bottomBumpMap = makeTexture(bot?.bump ?? fallback, false, 8);

  return {
    topMap,
    topMetalnessMap,
    topRoughnessMap,
    topBumpMap,
    bottomMap,
    bottomMetalnessMap,
    bottomRoughnessMap,
    bottomBumpMap,
    edgeMap,
    dispose: () => {
      topMap.dispose();
      topMetalnessMap.dispose();
      topRoughnessMap.dispose();
      topBumpMap.dispose();
      bottomMap.dispose();
      bottomMetalnessMap.dispose();
      bottomRoughnessMap.dispose();
      bottomBumpMap.dispose();
      edgeMap.dispose();
    },
  };
}

/**
 * Builds a CNC-rounded bare PCB ExtrudeGeometry with 4 real drilled corner mounting
 * holes, split into 3 clean material groups: [0 = Top, 1 = Bottom, 2 = Edge/Bevel/Holes].
 */
export function createRoundedPcbGeometry(
  dimX: number,
  dimY: number,
  dimZ: number,
  holeInsetX: number,
  holeInsetZ: number,
  holeRadius: number
): THREE.BufferGeometry {
  const halfX = dimX / 2;
  const halfZ = dimZ / 2;
  const cornerR = Math.max(0.06, Math.min(dimX, dimZ) * 0.032);

  // Shape in 2D XY (after rotateX(-PI/2), shape +Y maps to -Z)
  const shape = new THREE.Shape();
  shape.moveTo(-halfX + cornerR, -halfZ);
  shape.lineTo(halfX - cornerR, -halfZ);
  shape.quadraticCurveTo(halfX, -halfZ, halfX, -halfZ + cornerR);
  shape.lineTo(halfX, halfZ - cornerR);
  shape.quadraticCurveTo(halfX, halfZ, halfX - cornerR, halfZ);
  shape.lineTo(-halfX + cornerR, halfZ);
  shape.quadraticCurveTo(-halfX, halfZ, -halfX, halfZ - cornerR);
  shape.lineTo(-halfX, -halfZ + cornerR);
  shape.quadraticCurveTo(-halfX, -halfZ, -halfX + cornerR, -halfZ);

  // Safely clamp corner mounting holes inside board outline
  const safeR = Math.max(0.05, Math.min(holeRadius, Math.min(dimX, dimZ) * 0.065));
  const safeInsetX = Math.max(safeR * 2.1, Math.min(holeInsetX, halfX * 0.45));
  const safeInsetZ = Math.max(safeR * 2.1, Math.min(holeInsetZ, halfZ * 0.45));

  const holeCenters: Array<[number, number]> = [
    [-halfX + safeInsetX, -halfZ + safeInsetZ],
    [halfX - safeInsetX, -halfZ + safeInsetZ],
    [-halfX + safeInsetX, halfZ - safeInsetZ],
    [halfX - safeInsetX, halfZ - safeInsetZ],
  ];
  holeCenters.forEach(([hx, hy]) => {
    const hole = new THREE.Path();
    hole.absarc(hx, hy, safeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  });

  const bevelThickness = Math.min(0.015, dimY * 0.1);
  const bevelSize = Math.min(0.016, dimY * 0.1);
  const innerDepth = Math.max(0.02, dimY - bevelThickness * 2);

  const extruded = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 20,
  });

  extruded.rotateX(-Math.PI / 2);
  extruded.center();

  const nonIndexed = extruded.index ? extruded.toNonIndexed() : extruded;
  if (extruded !== nonIndexed) extruded.dispose();
  nonIndexed.computeVertexNormals();

  const posAttr = nonIndexed.getAttribute("position") as THREE.BufferAttribute;
  const normAttr = nonIndexed.getAttribute("normal") as THREE.BufferAttribute;
  const triCount = posAttr.count / 3;

  const topPos: number[] = [];
  const topNorm: number[] = [];
  const topUv: number[] = [];

  const botPos: number[] = [];
  const botNorm: number[] = [];
  const botUv: number[] = [];

  const edgePos: number[] = [];
  const edgeNorm: number[] = [];
  const edgeUv: number[] = [];

  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;

    const avgNy = (normAttr.getY(i0) + normAttr.getY(i1) + normAttr.getY(i2)) / 3;
    const targetPos = avgNy > 0.7 ? topPos : avgNy < -0.7 ? botPos : edgePos;
    const targetNorm = avgNy > 0.7 ? topNorm : avgNy < -0.7 ? botNorm : edgeNorm;
    const targetUv = avgNy > 0.7 ? topUv : avgNy < -0.7 ? botUv : edgeUv;

    for (const idx of [i0, i1, i2]) {
      const x = posAttr.getX(idx);
      const y = posAttr.getY(idx);
      const z = posAttr.getZ(idx);
      const nx = normAttr.getX(idx);
      const ny = normAttr.getY(idx);
      const nz = normAttr.getZ(idx);

      targetPos.push(x, y, z);
      targetNorm.push(nx, ny, nz);

      if (avgNy > 0.7) {
        // Top face: texture right-side-up & un-mirrored from top-down view
        const u = (x + halfX) / dimX;
        const v = 1 - (z + halfZ) / dimZ;
        targetUv.push(u, v);
      } else if (avgNy < -0.7) {
        // Bottom face
        const u = (x + halfX) / dimX;
        const v = (z + halfZ) / dimZ;
        targetUv.push(u, v);
      } else {
        // Edge / bevel / hole wall: wrap multilayer copper stripes horizontally
        const u = ((x + z) * 0.35) % 1;
        const v = Math.max(0, Math.min(1, (y + dimY / 2) / dimY));
        targetUv.push(u < 0 ? u + 1 : u, v);
      }
    }
  }

  nonIndexed.dispose();

  const finalGeo = new THREE.BufferGeometry();
  const mergedPos = new Float32Array([...topPos, ...botPos, ...edgePos]);
  const mergedNorm = new Float32Array([...topNorm, ...botNorm, ...edgeNorm]);
  const mergedUv = new Float32Array([...topUv, ...botUv, ...edgeUv]);

  finalGeo.setAttribute("position", new THREE.BufferAttribute(mergedPos, 3));
  finalGeo.setAttribute("normal", new THREE.BufferAttribute(mergedNorm, 3));
  finalGeo.setAttribute("uv", new THREE.BufferAttribute(mergedUv, 2));

  const topCount = topPos.length / 3;
  const botCount = botPos.length / 3;
  const edgeCount = edgePos.length / 3;

  finalGeo.addGroup(0, topCount, 0);
  finalGeo.addGroup(topCount, botCount, 1);
  finalGeo.addGroup(topCount + botCount, edgeCount, 2);

  return finalGeo;
}

export function createCornerPlatedBarrels(
  dimX: number,
  dimY: number,
  dimZ: number,
  holeInsetX: number,
  holeInsetZ: number,
  holeRadius: number,
  metalMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  group.name = "cornerPlatedBarrels";

  const halfX = dimX / 2;
  const halfZ = dimZ / 2;
  const safeR = Math.max(0.05, Math.min(holeRadius, Math.min(dimX, dimZ) * 0.065));
  const safeInsetX = Math.max(safeR * 2.1, Math.min(holeInsetX, halfX * 0.45));
  const safeInsetZ = Math.max(safeR * 2.1, Math.min(holeInsetZ, halfZ * 0.45));

  const barrelGeo = new THREE.CylinderGeometry(safeR * 0.985, safeR * 0.985, dimY + 0.012, 24, 1, true);
  const ringGeo = new THREE.RingGeometry(safeR * 0.96, safeR * 1.62, 28);

  const positions: Array<[number, number]> = [
    [-halfX + safeInsetX, -halfZ + safeInsetZ],
    [halfX - safeInsetX, -halfZ + safeInsetZ],
    [-halfX + safeInsetX, halfZ - safeInsetZ],
    [halfX - safeInsetX, halfZ - safeInsetZ],
  ];

  positions.forEach(([px, pz]) => {
    const barrel = new THREE.Mesh(barrelGeo, metalMat);
    barrel.position.set(px, 0, pz);
    group.add(barrel);

    const topRing = new THREE.Mesh(ringGeo, metalMat);
    topRing.rotation.x = -Math.PI / 2;
    topRing.position.set(px, dimY / 2 + 0.004, pz);
    group.add(topRing);

    const botRing = new THREE.Mesh(ringGeo, metalMat);
    botRing.rotation.x = Math.PI / 2;
    botRing.position.set(px, -dimY / 2 - 0.004, pz);
    group.add(botRing);
  });

  return group;
}

export function createGoldFingersGroup(
  dimX: number,
  dimY: number,
  dimZ: number,
  side: "left" | "bottom",
  goldMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  group.name = "goldFingersGroup";

  if (side === "left") {
    const span = dimZ * 0.68;
    const count = 14;
    const step = span / (count - 1);
    const fGeo = new THREE.BoxGeometry(0.42, 0.009, step * 0.56);
    for (let i = 0; i < count; i++) {
      const z = -span / 2 + i * step;
      const topF = new THREE.Mesh(fGeo, goldMat);
      topF.position.set(-dimX / 2 + 0.25, dimY / 2 + 0.004, z);
      group.add(topF);

      const botF = new THREE.Mesh(fGeo, goldMat);
      botF.position.set(-dimX / 2 + 0.25, -dimY / 2 - 0.004, z);
      group.add(botF);
    }
  } else {
    const span = dimX * 0.66;
    const count = 16;
    const step = span / (count - 1);
    const fGeo = new THREE.BoxGeometry(step * 0.56, 0.009, 0.42);
    for (let i = 0; i < count; i++) {
      const x = -span / 2 + i * step;
      const topF = new THREE.Mesh(fGeo, goldMat);
      topF.position.set(x, dimY / 2 + 0.004, dimZ / 2 - 0.25);
      group.add(topF);

      const botF = new THREE.Mesh(fGeo, goldMat);
      botF.position.set(x, -dimY / 2 - 0.004, dimZ / 2 - 0.25);
      group.add(botF);
    }
  }

  return group;
}

export function createCastellatedEdgesGroup(
  dimX: number,
  dimY: number,
  dimZ: number,
  metalMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  group.name = "castellatedEdgesGroup";

  const span = dimZ * 0.62;
  const count = 9;
  const step = span / (count - 1);
  const scallopGeo = new THREE.CylinderGeometry(0.08, 0.08, dimY + 0.012, 12, 1, true, 0, Math.PI);

  for (let i = 0; i < count; i++) {
    const z = -span / 2 + i * step;

    const left = new THREE.Mesh(scallopGeo, metalMat);
    left.position.set(-dimX / 2 - 0.005, 0, z);
    left.rotation.y = Math.PI;
    group.add(left);

    const right = new THREE.Mesh(scallopGeo, metalMat);
    right.position.set(dimX / 2 + 0.005, 0, z);
    group.add(right);
  }

  return group;
}

export function createContactShadowMesh(
  width: number,
  depth: number,
  isDark: boolean
): { mesh: THREE.Mesh; dispose: () => void } {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
    grad.addColorStop(0, isDark ? "rgba(0, 0, 0, 0.52)" : "rgba(15, 23, 42, 0.24)");
    grad.addColorStop(0.55, isDark ? "rgba(0, 0, 0, 0.22)" : "rgba(15, 23, 42, 0.09)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;

  const geo = new THREE.PlaneGeometry(width, depth);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;

  return {
    mesh,
    dispose: () => {
      geo.dispose();
      mat.dispose();
      tex.dispose();
    },
  };
}

/**
 * Builds a bare-PCB multi-layer exploded stackup group (zero mounted components).
 * Shows vertically spaced Solder Mask, Copper Signal/Plane layers, and FR-4/Metal Cores.
 */
export function createExplodedStackupGroup(
  dimX: number,
  dimZ: number,
  layerCount: number,
  solderMaskHex: string,
  surfaceFinish: PcbSurfaceFinishId,
  material: string
): THREE.Group {
  const group = new THREE.Group();
  group.name = "explodedStackupGroup";

  const matLow = material.toLowerCase();
  const isAlu = matLow.includes("aluminum");
  const isCu = matLow.includes("copper");
  const clampedLayers = Math.max(2, Math.min(8, layerCount % 2 === 0 ? layerCount : layerCount + 1));

  // Build ordered layer stack top -> bottom
  interface LayerSpec {
    thickness: number;
    color: number;
    opacity: number;
    roughness: number;
    metalness: number;
  }

  const stack: LayerSpec[] = [
    {
      thickness: 0.032,
      color: new THREE.Color(solderMaskHex).getHex(),
      opacity: 0.86,
      roughness: 0.25,
      metalness: 0.08,
    },
    {
      thickness: 0.028,
      color: getFinishMetalHex(surfaceFinish),
      opacity: 0.96,
      roughness: 0.18,
      metalness: 0.94,
    },
  ];

  const innerCoreCount = Math.max(1, clampedLayers - 1);
  for (let i = 0; i < innerCoreCount; i++) {
    const isLast = i === innerCoreCount - 1;
    // Dielectric prepreg / core
    stack.push({
      thickness: 0.068,
      color: matLow.includes("rogers") ? 0xd9d0bd : 0x9c7238,
      opacity: 0.68,
      roughness: 0.6,
      metalness: 0.05,
    });
    if (!isLast) {
      // Internal copper plane
      stack.push({
        thickness: 0.024,
        color: 0xd98a32,
        opacity: 0.92,
        roughness: 0.24,
        metalness: 0.9,
      });
    }
  }

  // Bottom copper
  stack.push({
    thickness: 0.028,
    color: getFinishMetalHex(surfaceFinish),
    opacity: 0.96,
    roughness: 0.18,
    metalness: 0.94,
  });

  // Bottom solder mask or metal backing core
  stack.push({
    thickness: isAlu || isCu ? 0.095 : 0.032,
    color: isAlu ? 0xcbd5e1 : isCu ? 0xb45324 : new THREE.Color(solderMaskHex).getHex(),
    opacity: isAlu || isCu ? 0.98 : 0.86,
    roughness: isAlu || isCu ? 0.28 : 0.25,
    metalness: isAlu || isCu ? 0.9 : 0.08,
  });

  const gap = Math.max(0.28, 2.2 / Math.max(3, stack.length));
  const totalH = (stack.length - 1) * gap;

  stack.forEach((layer, idx) => {
    const y = totalH / 2 - idx * gap;
    const geo = new THREE.BoxGeometry(dimX, layer.thickness, dimZ);
    const mat = new THREE.MeshPhysicalMaterial({
      color: layer.color,
      transparent: layer.opacity < 0.99,
      opacity: layer.opacity,
      roughness: layer.roughness,
      metalness: layer.metalness,
      clearcoat: layer.metalness < 0.2 ? 0.35 : 0,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = y;

    // Subtle crisp edge outline for engineering CAD feel
    const edgeGeo = new THREE.EdgesGeometry(geo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: layer.metalness > 0.5 ? 0xfef3c7 : 0x94a3b8,
      transparent: true,
      opacity: 0.45,
    });
    mesh.add(new THREE.LineSegments(edgeGeo, edgeMat));
    group.add(mesh);
  });

  // 4 subtle vertical alignment guide rails through board corners
  const guideInsetX = Math.max(0.32, dimX * 0.055);
  const guideInsetZ = Math.max(0.32, dimZ * 0.082);
  const guideGeo = new THREE.CylinderGeometry(0.014, 0.014, totalH + 0.5, 8);
  const guideMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.4,
  });
  [
    [-dimX / 2 + guideInsetX, -dimZ / 2 + guideInsetZ],
    [dimX / 2 - guideInsetX, -dimZ / 2 + guideInsetZ],
    [-dimX / 2 + guideInsetX, dimZ / 2 - guideInsetZ],
    [dimX / 2 - guideInsetX, dimZ / 2 - guideInsetZ],
  ].forEach(([gx, gz]) => {
    const rail = new THREE.Mesh(guideGeo, guideMat);
    rail.position.set(gx, 0, gz);
    group.add(rail);
  });

  return group;
}

export function disposeGroupResources(group: THREE.Object3D | null) {
  if (!group) return;
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      if (obj.geometry) geometries.add(obj.geometry);
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => materials.add(m));
      } else if (obj.material) {
        materials.add(obj.material);
      }
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}
