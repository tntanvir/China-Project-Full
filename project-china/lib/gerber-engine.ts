import JSZip from "jszip";

export type GerberLayerRole =
  | "top_copper"
  | "bottom_copper"
  | "inner_copper"
  | "top_soldermask"
  | "bottom_soldermask"
  | "top_silkscreen"
  | "bottom_silkscreen"
  | "top_paste"
  | "bottom_paste"
  | "outline"
  | "drill_pth"
  | "drill_npth"
  | "drill_via"
  | "drill_drawing"
  | "document";

export type GerberPolarity = "dark" | "clear";

export interface Bounds2D {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface MacroPrimitive {
  code: number;
  exposure: 0 | 1;
  params: number[];
}

export type ApertureShape =
  | { type: "C"; diameter: number; hole?: number }
  | { type: "R"; width: number; height: number; hole?: number }
  | { type: "O"; width: number; height: number; hole?: number }
  | { type: "P"; diameter: number; vertices: number; rotation: number; hole?: number }
  | { type: "MACRO"; name: string; primitives: MacroPrimitive[] };

export interface GerberDrawCmd {
  kind: "line" | "arc";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx?: number;
  cy?: number;
  r?: number;
  ccw?: boolean; // true for G03 (CCW in Gerber Y-up), false for G02 (CW)
  apertureCode: number;
  polarity: GerberPolarity;
}

export interface GerberFlashCmd {
  x: number;
  y: number;
  apertureCode: number;
  polarity: GerberPolarity;
}

export interface GerberContourSeg {
  kind: "line" | "arc";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx?: number;
  cy?: number;
  r?: number;
  ccw?: boolean;
}

export interface GerberRegionCmd {
  contours: GerberContourSeg[][];
  polarity: GerberPolarity;
}

export interface DrillHit {
  x: number;
  y: number;
  diameterMm: number;
  toolCode: string;
  endX?: number;
  endY?: number;
}

export interface DrillToolSummary {
  toolCode: string;
  diameterMm: number;
  count: number;
  sourceFile: string;
  holeType: "PTH" | "NPTH" | "VIA";
}

export interface ParsedGerberLayer {
  id: string;
  filename: string;
  role: GerberLayerRole;
  displayName: string;
  color: string;
  sizeBytes: number;
  isDrill: boolean;
  units: "mm" | "in";
  bounds: Bounds2D | null;
  apertures: Map<number, ApertureShape>;
  draws: GerberDrawCmd[];
  flashes: GerberFlashCmd[];
  regions: GerberRegionCmd[];
  drills: DrillHit[];
  drillTools: DrillToolSummary[];
  stats: {
    traceCount: number;
    arcCount: number;
    padCount: number;
    regionCount: number;
    drillCount: number;
    minTraceMm: number | null;
    minHoleMm: number | null;
  };
}

export type DfmStatus = "pass" | "advisory" | "warning";

export interface DfmCheckItem {
  id: string;
  category: string;
  title: string;
  status: DfmStatus;
  measured: string;
  capability: string;
  description: string;
}

export interface DfmReport {
  score: number;
  passCount: number;
  advisoryCount: number;
  warningCount: number;
  checks: DfmCheckItem[];
  toolTable: DrillToolSummary[];
  summary: {
    widthMm: number;
    heightMm: number;
    areaCm2: number;
    layerCount: number;
    minTraceMm: number | null;
    minHoleMm: number | null;
    totalHoles: number;
    pthCount: number;
    npthCount: number;
    viaCount: number;
    totalPads: number;
    totalTraces: number;
    hasOutline: boolean;
    hasTopMask: boolean;
    hasBottomMask: boolean;
    hasTopSilk: boolean;
    hasBottomSilk: boolean;
    hasPaste: boolean;
  };
}

export interface ParsedGerberProject {
  archiveName: string;
  layers: ParsedGerberLayer[];
  ignoredFiles: string[];
  bounds: Bounds2D;
  widthMm: number;
  heightMm: number;
  layerCount: number;
  dfm: DfmReport;
  parsedAt: string;
}

export interface SolderMaskAppearancePreset {
  id: string;
  name: string;
  hex: string;
  isMatte?: boolean;
  quoteValue: string;
}

export const GERBER_MASK_PRESETS: SolderMaskAppearancePreset[] = [
  { id: "green", name: "Green", hex: "#0c6e3b", quoteValue: "Green" },
  { id: "matte_green", name: "Matte Green", hex: "#14532d", isMatte: true, quoteValue: "Matte Green" },
  { id: "black", name: "Black", hex: "#15181e", quoteValue: "Black" },
  { id: "matte_black", name: "Matte Black", hex: "#0d0f13", isMatte: true, quoteValue: "Matte Black" },
  { id: "blue", name: "Blue", hex: "#0d4b8e", quoteValue: "Blue" },
  { id: "red", name: "Red", hex: "#9b1c1c", quoteValue: "Red" },
  { id: "yellow", name: "Yellow", hex: "#b7860b", quoteValue: "Yellow" },
  { id: "purple", name: "Purple", hex: "#4c1d73", quoteValue: "Purple" },
  { id: "white", name: "White", hex: "#e7ebf0", quoteValue: "White" },
];

export type GerberSurfaceFinish = "enig" | "hasl" | "osp";
export type GerberSilkscreenColor = "White" | "Black" | "Yellow" | "None";

export interface RealisticBoardAppearance {
  solderMaskHex: string;
  surfaceFinish: GerberSurfaceFinish;
  silkscreenColor: GerberSilkscreenColor;
  showPaste: boolean;
  showDrills: boolean;
  showSilkscreen: boolean;
  showOutline: boolean;
}

const ROLE_META: Record<GerberLayerRole, { label: string; color: string }> = {
  top_copper: { label: "Top Copper", color: "#ef4444" },
  bottom_copper: { label: "Bottom Copper", color: "#3b82f6" },
  inner_copper: { label: "Inner Copper", color: "#f97316" },
  top_soldermask: { label: "Top Solder Mask", color: "#22c55e" },
  bottom_soldermask: { label: "Bottom Solder Mask", color: "#a855f7" },
  top_silkscreen: { label: "Top Silkscreen", color: "#f8fafc" },
  bottom_silkscreen: { label: "Bottom Silkscreen", color: "#fde047" },
  top_paste: { label: "Top Paste Mask", color: "#06b6d4" },
  bottom_paste: { label: "Bottom Paste Mask", color: "#14b8a6" },
  outline: { label: "Board Outline", color: "#ec4899" },
  drill_pth: { label: "Drill (PTH)", color: "#fbbf24" },
  drill_npth: { label: "Drill (NPTH)", color: "#fb7185" },
  drill_via: { label: "Drill (Via)", color: "#34d399" },
  drill_drawing: { label: "Drill Drawing", color: "#94a3b8" },
  document: { label: "Document", color: "#64748b" },
};

const NON_GERBER_EXTENSIONS = new Set([
  "json",
  "md",
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "svg",
  "csv",
  "xlsx",
  "xls",
  "doc",
  "docx",
  "zip",
  "rar",
  "7z",
  "html",
  "htm",
  "xml",
]);

function getBaseName(fullPath: string): string {
  const parts = fullPath.split(/[\\/]/);
  return parts[parts.length - 1] || fullPath;
}

function getExt(filename: string): string {
  const idx = filename.lastIndexOf(".");
  if (idx < 0) return "";
  return filename.slice(idx + 1).toLowerCase();
}

export function classifyGerberFile(
  filename: string,
  contentPreview = ""
): { role: GerberLayerRole; displayName: string; color: string; isDrill: boolean } | null {
  const base = getBaseName(filename);
  const low = base.toLowerCase();
  const ext = getExt(base);

  // Skip macOS metadata and readme/non-manufacturing files
  if (low.startsWith("._") || filename.includes("__MACOSX")) return null;
  if (NON_GERBER_EXTENSIONS.has(ext)) return null;
  if (ext === "txt" && (low.includes("how-to") || low.includes("readme") || low.includes("order") || low.includes("note"))) {
    return null;
  }

  // Check if content looks like Excellon drill even if extension is .txt or .drl
  const isExcellonHeader =
    /^\s*M48\b/m.test(contentPreview) ||
    /;\s*TYPE\s*=\s*(PLATED|NON_PLATED)/i.test(contentPreview) ||
    /^\s*T0?\d+C\d/m.test(contentPreview);

  if (ext === "drl" || ext === "xln" || ext === "exc" || ext === "drd" || (ext === "txt" && isExcellonHeader)) {
    let role: GerberLayerRole = "drill_pth";
    if (low.includes("npth") || /non[_-]?plated/i.test(contentPreview)) {
      role = "drill_npth";
    } else if (low.includes("via")) {
      role = "drill_via";
    }
    const meta = ROLE_META[role];
    return { role, displayName: meta.label, color: meta.color, isDrill: true };
  }

  // Check Gerber X2 %TF.FileFunction,...*%
  const ffMatch = contentPreview.match(/%TF\.FileFunction,([^%*]+)\*%/i);
  if (ffMatch) {
    const ff = ffMatch[1].toLowerCase();
    if (ff.includes("copper,l1,top")) return { role: "top_copper", displayName: ROLE_META.top_copper.label, color: ROLE_META.top_copper.color, isDrill: false };
    if (ff.includes("copper") && ff.includes(",bot")) return { role: "bottom_copper", displayName: ROLE_META.bottom_copper.label, color: ROLE_META.bottom_copper.color, isDrill: false };
    if (ff.includes("copper") && ff.includes(",inr")) return { role: "inner_copper", displayName: ROLE_META.inner_copper.label, color: ROLE_META.inner_copper.color, isDrill: false };
    if (ff.includes("soldermask,top")) return { role: "top_soldermask", displayName: ROLE_META.top_soldermask.label, color: ROLE_META.top_soldermask.color, isDrill: false };
    if (ff.includes("soldermask,bot")) return { role: "bottom_soldermask", displayName: ROLE_META.bottom_soldermask.label, color: ROLE_META.bottom_soldermask.color, isDrill: false };
    if (ff.includes("legend,top") || ff.includes("silkscreen,top")) return { role: "top_silkscreen", displayName: ROLE_META.top_silkscreen.label, color: ROLE_META.top_silkscreen.color, isDrill: false };
    if (ff.includes("legend,bot") || ff.includes("silkscreen,bot")) return { role: "bottom_silkscreen", displayName: ROLE_META.bottom_silkscreen.label, color: ROLE_META.bottom_silkscreen.color, isDrill: false };
    if (ff.includes("paste,top")) return { role: "top_paste", displayName: ROLE_META.top_paste.label, color: ROLE_META.top_paste.color, isDrill: false };
    if (ff.includes("paste,bot")) return { role: "bottom_paste", displayName: ROLE_META.bottom_paste.label, color: ROLE_META.bottom_paste.color, isDrill: false };
    if (ff.includes("profile")) return { role: "outline", displayName: ROLE_META.outline.label, color: ROLE_META.outline.color, isDrill: false };
  }

  // Classify by extension first
  const extMap: Record<string, GerberLayerRole> = {
    gtl: "top_copper",
    cmp: "top_copper",
    gbl: "bottom_copper",
    sol: "bottom_copper",
    gts: "top_soldermask",
    stc: "top_soldermask",
    gbs: "bottom_soldermask",
    sts: "bottom_soldermask",
    gto: "top_silkscreen",
    plc: "top_silkscreen",
    tsk: "top_silkscreen",
    gbo: "bottom_silkscreen",
    pls: "bottom_silkscreen",
    bsk: "bottom_silkscreen",
    gtp: "top_paste",
    crc: "top_paste",
    gbp: "bottom_paste",
    crs: "bottom_paste",
    gko: "outline",
    gml: "outline",
    gm1: "outline",
    oln: "outline",
    gdd: "drill_drawing",
    gdl: "document",
  };

  if (extMap[ext]) {
    const role = extMap[ext];
    return { role, displayName: ROLE_META[role].label, color: ROLE_META[role].color, isDrill: false };
  }

  // Inner copper layers (.g1..g16, .gl1..gl16, .gp1..gp16)
  if (/^g(l|p)?\d+$/.test(ext)) {
    const role: GerberLayerRole = "inner_copper";
    return { role, displayName: `Inner Copper (${ext.toUpperCase()})`, color: ROLE_META.inner_copper.color, isDrill: false };
  }

  // KiCad / Altium / EasyEDA filename patterns (e.g. .gbr, .ger)
  if (ext === "gbr" || ext === "ger" || ext === "art" || ext === "pho" || contentPreview.includes("%FSLA") || contentPreview.includes("%FSTA") || contentPreview.includes("%MO")) {
    let role: GerberLayerRole = "document";
    if (low.includes("outline") || low.includes("edge_cuts") || low.includes("profile") || low.includes("boardoutline")) role = "outline";
    else if (low.includes("drilldrawing") || low.includes("drill_drawing")) role = "drill_drawing";
    else if (low.includes("f_cu") || low.includes("toplayer") || low.includes("top_copper") || low.includes("topcopper")) role = "top_copper";
    else if (low.includes("b_cu") || low.includes("bottomlayer") || low.includes("bottom_copper") || low.includes("botcopper")) role = "bottom_copper";
    else if (/in\d+_cu|innerlayer|inner\d+|layer\d+/i.test(low)) role = "inner_copper";
    else if (low.includes("f_mask") || low.includes("topsoldermask") || low.includes("top_mask")) role = "top_soldermask";
    else if (low.includes("b_mask") || low.includes("bottomsoldermask") || low.includes("bot_mask")) role = "bottom_soldermask";
    else if (low.includes("f_silks") || low.includes("topsilkscreen") || low.includes("top_silk")) role = "top_silkscreen";
    else if (low.includes("b_silks") || low.includes("bottomsilkscreen") || low.includes("bot_silk")) role = "bottom_silkscreen";
    else if (low.includes("f_paste") || low.includes("toppastemask") || low.includes("top_paste")) role = "top_paste";
    else if (low.includes("b_paste") || low.includes("bottompastemask") || low.includes("bot_paste")) role = "bottom_paste";
    const meta = ROLE_META[role];
    return { role, displayName: meta.label, color: meta.color, isDrill: false };
  }

  return null;
}

// ============================================================================
// Safe Arithmetic Expression Evaluator for RS-274X Aperture Macros (%AM...*%)
// ============================================================================
function evaluateMacroExpr(exprRaw: string, args: number[]): number {
  let expr = exprRaw.trim();
  // Replace $1, $2, ... (longest index first to avoid $1 matching $10)
  expr = expr.replace(/\$(\d+)/g, (_, idxStr) => {
    const idx = parseInt(idxStr, 10) - 1;
    const val = idx >= 0 && idx < args.length ? args[idx] : 0;
    return `(${val})`;
  });
  // Convert Gerber multiplication 'x' or 'X' to '*'
  expr = expr.replace(/[xX]/g, "*");

  let pos = 0;
  const len = expr.length;

  const skipWs = () => {
    while (pos < len && /\s/.test(expr[pos])) pos++;
  };

  const parseNumber = (): number => {
    skipWs();
    const start = pos;
    while (pos < len && /[\d.]/.test(expr[pos])) pos++;
    if (pos === start) return 0;
    const n = parseFloat(expr.slice(start, pos));
    return Number.isFinite(n) ? n : 0;
  };

  const parsePrimary = (): number => {
    skipWs();
    if (pos >= len) return 0;
    const ch = expr[pos];
    if (ch === "+") {
      pos++;
      return parsePrimary();
    }
    if (ch === "-") {
      pos++;
      return -parsePrimary();
    }
    if (ch === "(") {
      pos++;
      const val = parseAddSub();
      skipWs();
      if (expr[pos] === ")") pos++;
      return val;
    }
    return parseNumber();
  };

  const parseMulDiv = (): number => {
    let left = parsePrimary();
    while (true) {
      skipWs();
      const ch = expr[pos];
      if (ch === "*") {
        pos++;
        left *= parsePrimary();
      } else if (ch === "/") {
        pos++;
        const rhs = parsePrimary();
        left = rhs !== 0 ? left / rhs : 0;
      } else {
        break;
      }
    }
    return left;
  };

  const parseAddSub = (): number => {
    let left = parseMulDiv();
    while (true) {
      skipWs();
      const ch = expr[pos];
      if (ch === "+") {
        pos++;
        left += parseMulDiv();
      } else if (ch === "-") {
        pos++;
        left -= parseMulDiv();
      } else {
        break;
      }
    }
    return left;
  };

  const res = parseAddSub();
  return Number.isFinite(res) ? res : 0;
}

function instantiateMacro(rawBody: string, args: number[]): MacroPrimitive[] {
  const primitives: MacroPrimitive[] = [];
  const blocks = rawBody
    .replace(/\r|\n/g, "")
    .split("*")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const blk of blocks) {
    if (blk.startsWith("0 ") || blk === "0") continue; // Comment primitive
    const parts = blk.split(",").map((p) => p.trim());
    const code = parseInt(parts[0], 10);
    if (!Number.isFinite(code)) continue;
    const vals = parts.slice(1).map((expr) => evaluateMacroExpr(expr, args));
    const exposure = vals[0] === 0 ? 0 : 1;
    primitives.push({ code, exposure, params: vals });
  }
  return primitives;
}

function expandBounds(b: Bounds2D | null, x: number, y: number, pad = 0): Bounds2D {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return b ?? { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }
  if (!b) {
    return { minX: x - pad, minY: y - pad, maxX: x + pad, maxY: y + pad };
  }
  return {
    minX: Math.min(b.minX, x - pad),
    minY: Math.min(b.minY, y - pad),
    maxX: Math.max(b.maxX, x + pad),
    maxY: Math.max(b.maxY, y + pad),
  };
}

function getApertureRadiusMm(ap?: ApertureShape): number {
  if (!ap) return 0.1;
  switch (ap.type) {
    case "C":
    case "P":
      return ap.diameter / 2;
    case "R":
    case "O":
      return Math.max(ap.width, ap.height) / 2;
    case "MACRO": {
      let maxR = 0.1;
      for (const p of ap.primitives) {
        if (p.code === 1) {
          const dia = p.params[1] ?? 0;
          const cx = p.params[2] ?? 0;
          const cy = p.params[3] ?? 0;
          maxR = Math.max(maxR, Math.hypot(cx, cy) + Math.abs(dia) / 2);
        } else if (p.code === 4) {
          const n = Math.round(p.params[1] ?? 0);
          for (let i = 0; i <= n; i++) {
            const x = p.params[2 + i * 2] ?? 0;
            const y = p.params[3 + i * 2] ?? 0;
            maxR = Math.max(maxR, Math.hypot(x, y));
          }
        } else if (p.code === 20) {
          const w = p.params[1] ?? 0;
          maxR = Math.max(
            maxR,
            Math.hypot(p.params[2] ?? 0, p.params[3] ?? 0) + Math.abs(w) / 2,
            Math.hypot(p.params[4] ?? 0, p.params[5] ?? 0) + Math.abs(w) / 2
          );
        } else if (p.code === 21) {
          maxR = Math.max(
            maxR,
            Math.hypot(p.params[3] ?? 0, p.params[4] ?? 0) + Math.hypot(p.params[1] ?? 0, p.params[2] ?? 0) / 2
          );
        }
      }
      return maxR;
    }
  }
}

function getApertureWidthMm(ap?: ApertureShape): number | null {
  if (!ap) return null;
  if (ap.type === "C") return ap.diameter > 0 ? ap.diameter : null;
  if (ap.type === "R" || ap.type === "O") {
    const m = Math.min(ap.width, ap.height);
    return m > 0 ? m : null;
  }
  return null;
}

function parseGerberCoord(
  raw: string,
  decimals: number,
  integers: number,
  zeroSuppress: "L" | "T"
): number {
  const neg = raw.startsWith("-");
  const digits = raw.replace(/^[+-]/, "");
  if (digits.includes(".")) {
    const v = parseFloat(raw);
    return Number.isFinite(v) ? v : 0;
  }
  let val = 0;
  if (zeroSuppress === "L") {
    val = parseInt(digits, 10) / Math.pow(10, decimals);
  } else {
    const totalLen = integers + decimals;
    const padded = digits.padEnd(totalLen, "0");
    val = parseInt(padded, 10) / Math.pow(10, decimals);
  }
  if (!Number.isFinite(val)) return 0;
  return neg ? -val : val;
}

// ============================================================================
// RS-274X + Gerber X2 Parser
// ============================================================================
export function parseGerberContent(
  filename: string,
  content: string,
  sizeBytes: number,
  classification: { role: GerberLayerRole; displayName: string; color: string; isDrill: boolean }
): ParsedGerberLayer {
  const apertures = new Map<number, ApertureShape>();
  const macroDefs = new Map<string, string>();
  const draws: GerberDrawCmd[] = [];
  const flashes: GerberFlashCmd[] = [];
  const regions: GerberRegionCmd[] = [];

  let intDigits = 4;
  let decDigits = 5;
  let zeroSuppress: "L" | "T" = "L";
  let coordMode: "A" | "I" = "A";
  let unitScale = 1.0; // convert to mm
  let units: "mm" | "in" = "mm";

  let curX = 0;
  let curY = 0;
  let curAperture = 10;
  let interp: "G01" | "G02" | "G03" = "G01";
  let multiQuadrant = true; // G75 default in EasyEDA; G74 = single quadrant
  let polarity: GerberPolarity = "dark";
  let inRegion = false;
  let activeContours: GerberContourSeg[][] = [];
  let activeContour: GerberContourSeg[] = [];

  let bounds: Bounds2D | null = null;
  let minTraceMm: number | null = null;
  let arcCount = 0;

  // Tokenize extended parameters (%...%) and normal command blocks (...*)
  const normalized = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  let idx = 0;
  const len = normalized.length;

  const processParamBlock = (paramText: string) => {
    const cleaned = paramText.replace(/\n/g, "").trim();
    if (!cleaned) return;

    // Handle Aperture Macro %AMName*body*%
    if (cleaned.startsWith("AM")) {
      const starIdx = cleaned.indexOf("*");
      if (starIdx > 2) {
        const name = cleaned.slice(2, starIdx).trim();
        const body = cleaned.slice(starIdx + 1);
        macroDefs.set(name, body);
      }
      return;
    }

    const subCmds = cleaned.split("*").map((s) => s.trim()).filter(Boolean);
    for (const cmd of subCmds) {
      if (cmd.startsWith("FS")) {
        const m = cmd.match(/FS([LT])([AI])X(\d)(\d)Y(\d)(\d)/i);
        if (m) {
          zeroSuppress = m[1].toUpperCase() === "T" ? "T" : "L";
          coordMode = m[2].toUpperCase() === "I" ? "I" : "A";
          intDigits = parseInt(m[3], 10);
          decDigits = parseInt(m[4], 10);
        }
      } else if (cmd === "MOIN") {
        units = "in";
        unitScale = 25.4;
      } else if (cmd === "MOMM") {
        units = "mm";
        unitScale = 1.0;
      } else if (cmd === "LPD") {
        polarity = "dark";
      } else if (cmd === "LPC") {
        polarity = "clear";
      } else if (cmd.startsWith("AD")) {
        const m = cmd.match(/^ADD(\d+)([A-Za-z0-9_.\-$]+)(?:,(.*))?$/);
        if (m) {
          const code = parseInt(m[1], 10);
          const typeName = m[2];
          const params = (m[3] ?? "")
            .split("X")
            .filter((p) => p.length > 0)
            .map((p) => parseFloat(p) * unitScale);

          if (typeName === "C") {
            apertures.set(code, {
              type: "C",
              diameter: Math.max(0, params[0] ?? 0.1),
              hole: params[1] && params[1] > 0 ? params[1] : undefined,
            });
          } else if (typeName === "R") {
            apertures.set(code, {
              type: "R",
              width: Math.max(0, params[0] ?? 0.1),
              height: Math.max(0, params[1] ?? params[0] ?? 0.1),
              hole: params[2] && params[2] > 0 ? params[2] : undefined,
            });
          } else if (typeName === "O") {
            apertures.set(code, {
              type: "O",
              width: Math.max(0, params[0] ?? 0.1),
              height: Math.max(0, params[1] ?? params[0] ?? 0.1),
              hole: params[2] && params[2] > 0 ? params[2] : undefined,
            });
          } else if (typeName === "P") {
            apertures.set(code, {
              type: "P",
              diameter: Math.max(0, params[0] ?? 0.1),
              vertices: Math.max(3, Math.round((params[1] ?? 6) / unitScale)),
              rotation: (params[2] ?? 0) / unitScale,
              hole: params[3] && params[3] > 0 ? params[3] : undefined,
            });
          } else if (macroDefs.has(typeName)) {
            const rawMacro = macroDefs.get(typeName)!;
            // NOTE: Macro args should be converted to mm when unitScale === 25.4
            const macroArgs = (m[3] ?? "")
              .split("X")
              .filter((p) => p.length > 0)
              .map((p) => parseFloat(p));
            const scaledArgs = macroArgs.map((v) => v * unitScale);
            apertures.set(code, {
              type: "MACRO",
              name: typeName,
              primitives: instantiateMacro(rawMacro, scaledArgs),
            });
          } else {
            // Fallback circle
            apertures.set(code, { type: "C", diameter: Math.max(0.1, params[0] ?? 0.2) });
          }
        }
      }
    }
  };

  const processCommand = (rawCmd: string) => {
    const cmd = rawCmd.replace(/\n/g, "").trim();
    if (!cmd || cmd.startsWith("G04") || cmd === "M02" || cmd === "M00") return;

    // Region start / end
    if (cmd.includes("G36")) {
      inRegion = true;
      activeContours = [];
      activeContour = [];
      return;
    }
    if (cmd.includes("G37")) {
      if (activeContour.length > 0) {
        activeContours.push(activeContour);
        activeContour = [];
      }
      if (activeContours.length > 0) {
        regions.push({ contours: activeContours, polarity });
        activeContours = [];
      }
      inRegion = false;
      return;
    }

    // Legacy unit commands
    if (cmd === "G70") {
      units = "in";
      unitScale = 25.4;
      return;
    }
    if (cmd === "G71") {
      units = "mm";
      unitScale = 1.0;
      return;
    }

    // Quadrant mode
    if (cmd.includes("G74")) multiQuadrant = false;
    if (cmd.includes("G75")) multiQuadrant = true;

    // Extract G codes
    const gMatches = cmd.match(/G0?([123])/g);
    if (gMatches) {
      const last = gMatches[gMatches.length - 1];
      const num = last.replace(/G0?/, "");
      if (num === "1") interp = "G01";
      else if (num === "2") interp = "G02";
      else if (num === "3") interp = "G03";
    }

    // Extract D code
    const dMatch = cmd.match(/D(\d+)/);
    const dCode = dMatch ? parseInt(dMatch[1], 10) : null;

    // Aperture selection (D10+)
    if (dCode !== null && dCode >= 10) {
      curAperture = dCode;
      // Standalone G54D10 or D10 with no coordinates
      if (!/[XYIJ][+-]?[\d.]+/.test(cmd)) return;
    }

    // Coordinates
    const xM = cmd.match(/X([+-]?[\d.]+)/);
    const yM = cmd.match(/Y([+-]?[\d.]+)/);
    const iM = cmd.match(/I([+-]?[\d.]+)/);
    const jM = cmd.match(/J([+-]?[\d.]+)/);

    const hasXY = Boolean(xM || yM);
    let nextX = curX;
    let nextY = curY;
    if (xM) {
      const v = parseGerberCoord(xM[1], decDigits, intDigits, zeroSuppress) * unitScale;
      nextX = coordMode === "I" ? curX + v : v;
    }
    if (yM) {
      const v = parseGerberCoord(yM[1], decDigits, intDigits, zeroSuppress) * unitScale;
      nextY = coordMode === "I" ? curY + v : v;
    }
    const iOff = iM ? parseGerberCoord(iM[1], decDigits, intDigits, zeroSuppress) * unitScale : 0;
    const jOff = jM ? parseGerberCoord(jM[1], decDigits, intDigits, zeroSuppress) * unitScale : 0;

    // Determine effective operation code (D01, D02, D03)
    const op = dCode !== null && dCode <= 3 ? dCode : hasXY ? 1 : null;

    if (op === 2) {
      // Move (pen up)
      if (inRegion && activeContour.length > 0) {
        activeContours.push(activeContour);
        activeContour = [];
      }
      curX = nextX;
      curY = nextY;
      return;
    }

    if (op === 3) {
      // Flash
      curX = nextX;
      curY = nextY;
      if (!inRegion) {
        const r = getApertureRadiusMm(apertures.get(curAperture));
        bounds = expandBounds(bounds, curX, curY, r);
        flashes.push({ x: curX, y: curY, apertureCode: curAperture, polarity });
      }
      return;
    }

    if (op === 1 && (hasXY || iM || jM)) {
      const x1 = curX;
      const y1 = curY;
      const x2 = nextX;
      const y2 = nextY;
      const ap = apertures.get(curAperture);
      const pad = inRegion ? 0 : getApertureRadiusMm(ap);

      if (!inRegion) {
        const tw = getApertureWidthMm(ap);
        if (tw !== null && tw > 0.01) {
          minTraceMm = minTraceMm === null ? tw : Math.min(minTraceMm, tw);
        }
      }

      if (interp === "G01") {
        bounds = expandBounds(bounds, x1, y1, pad);
        bounds = expandBounds(bounds, x2, y2, pad);
        if (inRegion) {
          activeContour.push({ kind: "line", x1, y1, x2, y2 });
        } else {
          draws.push({ kind: "line", x1, y1, x2, y2, apertureCode: curAperture, polarity });
        }
      } else {
        // Circular arc (G02 CW / G03 CCW)
        const ccw = interp === "G03";
        let cx = x1 + iOff;
        let cy = y1 + jOff;
        if (!multiQuadrant) {
          // Single-quadrant mode: try all 4 sign combinations and pick closest radius match
          const candidates: Array<[number, number]> = [
            [x1 + Math.abs(iOff), y1 + Math.abs(jOff)],
            [x1 - Math.abs(iOff), y1 + Math.abs(jOff)],
            [x1 + Math.abs(iOff), y1 - Math.abs(jOff)],
            [x1 - Math.abs(iOff), y1 - Math.abs(jOff)],
          ];
          let bestErr = Infinity;
          for (const [tcx, tcy] of candidates) {
            const r1 = Math.hypot(x1 - tcx, y1 - tcy);
            const r2 = Math.hypot(x2 - tcx, y2 - tcy);
            const err = Math.abs(r1 - r2);
            if (err < bestErr) {
              bestErr = err;
              cx = tcx;
              cy = tcy;
            }
          }
        }
        const r = Math.hypot(x1 - cx, y1 - cy);
        bounds = expandBounds(bounds, x1, y1, pad);
        bounds = expandBounds(bounds, x2, y2, pad);
        arcCount++;

        if (inRegion) {
          activeContour.push({ kind: "arc", x1, y1, x2, y2, cx, cy, r, ccw });
        } else {
          draws.push({ kind: "arc", x1, y1, x2, y2, cx, cy, r, ccw, apertureCode: curAperture, polarity });
        }
      }

      curX = x2;
      curY = y2;
    }
  };

  while (idx < len) {
    const ch = normalized[idx];
    if (ch === "%") {
      const end = normalized.indexOf("%", idx + 1);
      if (end === -1) break;
      processParamBlock(normalized.slice(idx + 1, end));
      idx = end + 1;
    } else {
      const nextStar = normalized.indexOf("*", idx);
      const nextPct = normalized.indexOf("%", idx);
      if (nextStar === -1 && nextPct === -1) break;
      if (nextPct !== -1 && (nextStar === -1 || nextPct < nextStar)) {
        processCommand(normalized.slice(idx, nextPct));
        idx = nextPct;
      } else {
        processCommand(normalized.slice(idx, nextStar));
        idx = nextStar + 1;
      }
    }
  }

  return {
    id: `${classification.role}-${filename}-${Math.random().toString(36).slice(2, 7)}`,
    filename: getBaseName(filename),
    role: classification.role,
    displayName: classification.displayName,
    color: classification.color,
    sizeBytes,
    isDrill: false,
    units,
    bounds,
    apertures,
    draws,
    flashes,
    regions,
    drills: [],
    drillTools: [],
    stats: {
      traceCount: draws.length,
      arcCount,
      padCount: flashes.length,
      regionCount: regions.length,
      drillCount: 0,
      minTraceMm,
      minHoleMm: null,
    },
  };
}

// ============================================================================
// Excellon Drill Parser (.DRL / .XLN / .TXT)
// ============================================================================
export function parseExcellonContent(
  filename: string,
  content: string,
  sizeBytes: number,
  classification: { role: GerberLayerRole; displayName: string; color: string; isDrill: boolean }
): ParsedGerberLayer {
  const lines = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const tools = new Map<string, number>(); // toolCode -> diameter in mm
  const toolCounts = new Map<string, number>();
  const drills: DrillHit[] = [];

  let isMetric = true;
  let zeroMode: "LZ" | "TZ" = "LZ";
  let intDigits = 4;
  let decDigits = 5;
  let inHeader = true;
  let activeTool = "";
  let prevX = 0;
  let prevY = 0;
  let bounds: Bounds2D | null = null;

  const parseExCoord = (raw: string): number => {
    const scale = isMetric ? 1.0 : 25.4;
    if (raw.includes(".")) {
      const v = parseFloat(raw);
      return Number.isFinite(v) ? v * scale : 0;
    }
    const neg = raw.startsWith("-");
    const digits = raw.replace(/^[+-]/, "");
    let v = 0;
    if (zeroMode === "LZ") {
      // Leading zeros present or explicit format — divide by 10^decDigits
      v = parseInt(digits, 10) / Math.pow(10, decDigits);
    } else {
      const padded = digits.padEnd(intDigits + decDigits, "0");
      v = parseInt(padded, 10) / Math.pow(10, decDigits);
    }
    if (!Number.isFinite(v)) return 0;
    return (neg ? -v : v) * scale;
  };

  const holeType: "PTH" | "NPTH" | "VIA" =
    classification.role === "drill_npth" ? "NPTH" : classification.role === "drill_via" ? "VIA" : "PTH";

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith(";")) continue;

    if (line === "M48") {
      inHeader = true;
      continue;
    }
    if (line === "%" || line === "M95") {
      inHeader = false;
      continue;
    }
    if (line === "M30" || line === "M00") break;

    if (/^METRIC/i.test(line)) {
      isMetric = true;
      if (line.toUpperCase().includes("TZ")) zeroMode = "TZ";
      if (line.toUpperCase().includes("LZ")) zeroMode = "LZ";
      const fmt = line.match(/(0+)\.(0+)/);
      if (fmt) {
        intDigits = fmt[1].length;
        decDigits = fmt[2].length;
      }
      continue;
    }
    if (/^INCH/i.test(line)) {
      isMetric = false;
      if (line.toUpperCase().includes("TZ")) zeroMode = "TZ";
      if (line.toUpperCase().includes("LZ")) zeroMode = "LZ";
      const fmt = line.match(/(0+)\.(0+)/);
      if (fmt) {
        intDigits = fmt[1].length;
        decDigits = fmt[2].length;
      }
      continue;
    }

    // Tool definition: T01C0.30500
    const toolDef = line.match(/^T0*(\d+)(?:[FS]\d+)?C([\d.]+)/i);
    if (toolDef) {
      const tCode = `T${toolDef[1].padStart(2, "0")}`;
      const rawDia = parseFloat(toolDef[2]);
      const diaMm = rawDia * (isMetric ? 1.0 : 25.4);
      if (Number.isFinite(diaMm) && diaMm > 0) {
        tools.set(tCode, diaMm);
      }
      continue;
    }

    // Tool selection
    const toolSel = line.match(/^T0*(\d+)$/i);
    if (toolSel) {
      const num = parseInt(toolSel[1], 10);
      if (num > 0) {
        activeTool = `T${String(num).padStart(2, "0")}`;
        inHeader = false;
      }
      continue;
    }

    if (inHeader) continue;

    // G85 slot: X1Y1G85X2Y2
    const slotMatch = line.match(
      /(?:X([+-]?[\d.]+))?(?:Y([+-]?[\d.]+))?G85(?:X([+-]?[\d.]+))?(?:Y([+-]?[\d.]+))?/i
    );
    if (slotMatch && (slotMatch[1] || slotMatch[2] || slotMatch[3] || slotMatch[4])) {
      const x1 = slotMatch[1] ? parseExCoord(slotMatch[1]) : prevX;
      const y1 = slotMatch[2] ? parseExCoord(slotMatch[2]) : prevY;
      const x2 = slotMatch[3] ? parseExCoord(slotMatch[3]) : x1;
      const y2 = slotMatch[4] ? parseExCoord(slotMatch[4]) : y1;
      const diaMm = tools.get(activeTool) ?? 0.8;
      drills.push({ x: x1, y: y1, endX: x2, endY: y2, diameterMm: diaMm, toolCode: activeTool || "T01" });
      toolCounts.set(activeTool || "T01", (toolCounts.get(activeTool || "T01") ?? 0) + 1);
      bounds = expandBounds(bounds, x1, y1, diaMm / 2);
      bounds = expandBounds(bounds, x2, y2, diaMm / 2);
      prevX = x2;
      prevY = y2;
      continue;
    }

    // Standard drill hit
    const xM = line.match(/X([+-]?[\d.]+)/i);
    const yM = line.match(/Y([+-]?[\d.]+)/i);
    if (xM || yM) {
      const x = xM ? parseExCoord(xM[1]) : prevX;
      const y = yM ? parseExCoord(yM[1]) : prevY;
      const tCode = activeTool || "T01";
      const diaMm = tools.get(tCode) ?? 0.8;
      drills.push({ x, y, diameterMm: diaMm, toolCode: tCode });
      toolCounts.set(tCode, (toolCounts.get(tCode) ?? 0) + 1);
      bounds = expandBounds(bounds, x, y, diaMm / 2);
      prevX = x;
      prevY = y;
    }
  }

  const drillTools: DrillToolSummary[] = [];
  let minHoleMm: number | null = null;
  for (const [toolCode, count] of toolCounts.entries()) {
    const diameterMm = tools.get(toolCode) ?? 0.8;
    if (diameterMm > 0) {
      minHoleMm = minHoleMm === null ? diameterMm : Math.min(minHoleMm, diameterMm);
    }
    drillTools.push({
      toolCode,
      diameterMm,
      count,
      sourceFile: getBaseName(filename),
      holeType,
    });
  }
  drillTools.sort((a, b) => a.diameterMm - b.diameterMm);

  return {
    id: `${classification.role}-${filename}-${Math.random().toString(36).slice(2, 7)}`,
    filename: getBaseName(filename),
    role: classification.role,
    displayName: classification.displayName,
    color: classification.color,
    sizeBytes,
    isDrill: true,
    units: isMetric ? "mm" : "in",
    bounds,
    apertures: new Map(),
    draws: [],
    flashes: [],
    regions: [],
    drills,
    drillTools,
    stats: {
      traceCount: 0,
      arcCount: 0,
      padCount: 0,
      regionCount: 0,
      drillCount: drills.length,
      minTraceMm: null,
      minHoleMm,
    },
  };
}

// ============================================================================
// Automated DFM Analysis Engine
// ============================================================================
export function runDfmAnalysis(
  layers: ParsedGerberLayer[],
  bounds: Bounds2D
): DfmReport {
  const widthMm = Math.max(0, bounds.maxX - bounds.minX);
  const heightMm = Math.max(0, bounds.maxY - bounds.minY);
  const areaCm2 = (widthMm * heightMm) / 100;

  const hasTopCu = layers.some((l) => l.role === "top_copper");
  const hasBotCu = layers.some((l) => l.role === "bottom_copper");
  const innerCount = layers.filter((l) => l.role === "inner_copper").length;
  const rawCuCount = (hasTopCu ? 1 : 0) + (hasBotCu ? 1 : 0) + innerCount;
  const layerCount = rawCuCount <= 1 ? 1 : rawCuCount === 2 ? 2 : rawCuCount % 2 === 0 ? rawCuCount : rawCuCount + 1;

  const outlineLayer = layers.find((l) => l.role === "outline");
  const hasOutline = Boolean(outlineLayer && outlineLayer.draws.length >= 2);
  const hasTopMask = layers.some((l) => l.role === "top_soldermask" && (l.flashes.length > 0 || l.regions.length > 0 || l.draws.length > 0));
  const hasBottomMask = layers.some((l) => l.role === "bottom_soldermask" && (l.flashes.length > 0 || l.regions.length > 0 || l.draws.length > 0));
  const hasTopSilk = layers.some((l) => l.role === "top_silkscreen" && (l.draws.length > 0 || l.regions.length > 0));
  const hasBottomSilk = layers.some((l) => l.role === "bottom_silkscreen" && (l.draws.length > 0 || l.regions.length > 0));
  const hasPaste = layers.some((l) => (l.role === "top_paste" || l.role === "bottom_paste") && (l.flashes.length > 0 || l.draws.length > 0 || l.regions.length > 0));

  const copperLayers = layers.filter((l) =>
    l.role === "top_copper" || l.role === "bottom_copper" || l.role === "inner_copper"
  );
  let minTraceMm: number | null = null;
  let totalPads = 0;
  let totalTraces = 0;
  for (const cu of copperLayers) {
    totalPads += cu.stats.padCount;
    totalTraces += cu.stats.traceCount;
    if (cu.stats.minTraceMm !== null) {
      minTraceMm = minTraceMm === null ? cu.stats.minTraceMm : Math.min(minTraceMm, cu.stats.minTraceMm);
    }
  }

  const drillLayers = layers.filter((l) => l.isDrill);
  const toolTable: DrillToolSummary[] = [];
  let minHoleMm: number | null = null;
  let pthCount = 0;
  let npthCount = 0;
  let viaCount = 0;
  let drillOutsideOutline = false;

  for (const dl of drillLayers) {
    toolTable.push(...dl.drillTools);
    if (dl.role === "drill_npth") npthCount += dl.stats.drillCount;
    else if (dl.role === "drill_via") viaCount += dl.stats.drillCount;
    else pthCount += dl.stats.drillCount;

    if (dl.stats.minHoleMm !== null) {
      minHoleMm = minHoleMm === null ? dl.stats.minHoleMm : Math.min(minHoleMm, dl.stats.minHoleMm);
    }

    if (outlineLayer?.bounds && dl.bounds) {
      const tol = 0.5;
      if (
        dl.bounds.minX < outlineLayer.bounds.minX - tol ||
        dl.bounds.maxX > outlineLayer.bounds.maxX + tol ||
        dl.bounds.minY < outlineLayer.bounds.minY - tol ||
        dl.bounds.maxY > outlineLayer.bounds.maxY + tol
      ) {
        drillOutsideOutline = true;
      }
    }
  }
  toolTable.sort((a, b) => a.diameterMm - b.diameterMm);
  const totalHoles = pthCount + npthCount + viaCount;

  const checks: DfmCheckItem[] = [];

  // 1. Dimensions
  const dimValid = widthMm >= 5 && heightMm >= 5 && widthMm <= 600 && heightMm <= 600;
  checks.push({
    id: "dims",
    category: "Mechanical",
    title: "Board Dimensions",
    status: dimValid ? "pass" : "advisory",
    measured: `${widthMm.toFixed(2)} × ${heightMm.toFixed(2)} mm`,
    capability: "10 × 10 – 500 × 600 mm",
    description: dimValid
      ? "Board dimensions are within standard quick-turn production panel limits."
      : "Verify dimensions — unusually small or oversized board detected.",
  });

  // 2. Outline
  checks.push({
    id: "outline",
    category: "Mechanical",
    title: "Board Outline Layer",
    status: hasOutline ? "pass" : "warning",
    measured: hasOutline ? `Detected (${outlineLayer?.draws.length} segments)` : "Missing",
    capability: "Closed contour (.GKO/.GM1)",
    description: hasOutline
      ? "Board profile contour detected cleanly for CNC milling and V-cut routing."
      : "No dedicated board outline layer found; CAM engineers will infer outline from copper bounds.",
  });

  // 3. Copper Layer Stack
  checks.push({
    id: "layers",
    category: "Stackup",
    title: "Detected Copper Layers",
    status: rawCuCount > 0 ? "pass" : "warning",
    measured: `${layerCount} Layer${layerCount > 1 ? "s" : ""}`,
    capability: "1 – 32 Layers",
    description:
      rawCuCount > 0
        ? `Found ${[hasTopCu && "Top", hasBotCu && "Bottom", innerCount > 0 && `${innerCount} Inner`].filter(Boolean).join(", ")} copper layer(s).`
        : "No copper layer files detected in archive.",
  });

  // 4. Min Trace Width
  const traceMil = minTraceMm !== null ? minTraceMm / 0.0254 : null;
  checks.push({
    id: "min-trace",
    category: "Copper",
    title: "Minimum Trace Width",
    status:
      minTraceMm === null
        ? "advisory"
        : minTraceMm >= 0.127
        ? "pass"
        : minTraceMm >= 0.075
        ? "advisory"
        : "warning",
    measured: minTraceMm !== null ? `${minTraceMm.toFixed(3)} mm (${traceMil!.toFixed(1)} mil)` : "Region-only",
    capability: "≥ 0.075 mm (3 mil)",
    description:
      minTraceMm === null
        ? "No stroke-based traces detected; board may use copper regions only."
        : minTraceMm >= 0.127
        ? "Standard etching capability — zero extra cost surcharge."
        : minTraceMm >= 0.075
        ? "Fine-line trace detected; LDI precision imaging recommended."
        : "Below 3 mil minimum capability — review before manufacturing.",
  });

  // 5. Min Drill Diameter
  const holeMil = minHoleMm !== null ? minHoleMm / 0.0254 : null;
  checks.push({
    id: "min-hole",
    category: "Drilling",
    title: "Minimum Drill Hole Size",
    status:
      minHoleMm === null
        ? "advisory"
        : minHoleMm >= 0.25
        ? "pass"
        : minHoleMm >= 0.15
        ? "advisory"
        : "warning",
    measured: minHoleMm !== null ? `${minHoleMm.toFixed(3)} mm (${holeMil!.toFixed(1)} mil)` : "No drill file",
    capability: "≥ 0.15 mm (6 mil)",
    description:
      minHoleMm === null
        ? "No Excellon drill file found in archive."
        : minHoleMm >= 0.25
        ? "Standard mechanical CNC drilling — optimal yield and cost."
        : minHoleMm >= 0.15
        ? "Micro-drill diameter detected; verify aspect ratio against board thickness."
        : "Hole below 0.15 mm mechanical limit — laser via process required.",
  });

  // 6. Drill Alignment
  checks.push({
    id: "drill-align",
    category: "Drilling",
    title: "Drill-to-Outline Alignment",
    status: !drillLayers.length ? "advisory" : drillOutsideOutline ? "warning" : "pass",
    measured: !drillLayers.length ? "N/A" : drillOutsideOutline ? "Offset detected" : "Aligned",
    capability: "Inside profile ±0.5 mm",
    description: !drillLayers.length
      ? "Upload Excellon .DRL file to validate drill coordinate registration."
      : drillOutsideOutline
      ? "One or more drill hits fall outside the board outline bounds."
      : "All drill hits fall cleanly inside the board outline profile.",
  });

  // 7. Solder Mask
  checks.push({
    id: "solder-mask",
    category: "Mask",
    title: "Solder Mask Openings",
    status: hasTopMask || hasBottomMask ? (hasTopMask && hasBottomMask ? "pass" : "advisory") : "warning",
    measured:
      hasTopMask && hasBottomMask
        ? "Top & Bottom"
        : hasTopMask
        ? "Top Only"
        : hasBottomMask
        ? "Bottom Only"
        : "Missing",
    capability: "Min dam ≥ 0.10 mm",
    description:
      hasTopMask && hasBottomMask
        ? "Both top and bottom solder mask layers present for pad exposure."
        : hasTopMask || hasBottomMask
        ? "Single-sided solder mask openings detected; opposite side will be fully masked."
        : "No solder mask layer detected in archive.",
  });

  // 8. Silkscreen
  checks.push({
    id: "silkscreen",
    category: "Legend",
    title: "Silkscreen Legend Layers",
    status: hasTopSilk || hasBottomSilk ? "pass" : "advisory",
    measured:
      hasTopSilk && hasBottomSilk
        ? "Top & Bottom"
        : hasTopSilk
        ? "Top Only"
        : hasBottomSilk
        ? "Bottom Only"
        : "None",
    capability: "Min line ≥ 0.15 mm",
    description:
      hasTopSilk || hasBottomSilk
        ? "Component designators and polarity markings present; openings auto-clipped."
        : "No silkscreen layer provided — board will be produced without legend text.",
  });

  // 9. Paste Stencil
  checks.push({
    id: "paste",
    category: "Assembly",
    title: "SMT Paste Mask (Stencil)",
    status: hasPaste ? "pass" : "advisory",
    measured: hasPaste ? "Included" : "Not Included",
    capability: "Laser-cut stainless stencil",
    description: hasPaste
      ? "Solder paste apertures ready for SMD stencil fabrication and SMT assembly."
      : "Optional — add .GTP/.GBP if ordering SMT assembly or SMD stencil.",
  });

  // 10. Drill Summary
  checks.push({
    id: "hole-count",
    category: "Drilling",
    title: "Total Hole & Via Count",
    status: totalHoles > 0 ? "pass" : "advisory",
    measured: `${totalHoles} (${pthCount} PTH • ${viaCount} Via • ${npthCount} NPTH)`,
    capability: "100% E-Test verified",
    description:
      totalHoles > 0
        ? `Parsed ${toolTable.length} unique drill tool size(s) across ${drillLayers.length} file(s).`
        : "Zero drill hits found.",
  });

  const passCount = checks.filter((c) => c.status === "pass").length;
  const advisoryCount = checks.filter((c) => c.status === "advisory").length;
  const warningCount = checks.filter((c) => c.status === "warning").length;

  const score = Math.max(
    40,
    Math.min(100, Math.round(100 - warningCount * 15 - advisoryCount * 4))
  );

  return {
    score,
    passCount,
    advisoryCount,
    warningCount,
    checks,
    toolTable,
    summary: {
      widthMm,
      heightMm,
      areaCm2,
      layerCount,
      minTraceMm,
      minHoleMm,
      totalHoles,
      pthCount,
      npthCount,
      viaCount,
      totalPads,
      totalTraces,
      hasOutline,
      hasTopMask,
      hasBottomMask,
      hasTopSilk,
      hasBottomSilk,
      hasPaste,
    },
  };
}

// ============================================================================
// Archive (.zip) & Loose Files Loader
// ============================================================================
const ROLE_ORDER: Record<GerberLayerRole, number> = {
  outline: 0,
  top_copper: 1,
  inner_copper: 2,
  bottom_copper: 3,
  top_soldermask: 4,
  bottom_soldermask: 5,
  top_silkscreen: 6,
  bottom_silkscreen: 7,
  top_paste: 8,
  bottom_paste: 9,
  drill_pth: 10,
  drill_via: 11,
  drill_npth: 12,
  drill_drawing: 13,
  document: 14,
};

export async function loadGerberArchive(
  input: File | File[]
): Promise<ParsedGerberProject> {
  const entries: Array<{ name: string; text: string; size: number }> = [];
  const ignoredFiles: string[] = [];
  let archiveName = "Uploaded_Gerber.zip";

  if (Array.isArray(input)) {
    archiveName = input.length === 1 ? input[0].name : `${input.length}_Gerber_Files`;
    for (const f of input) {
      if (f.name.toLowerCase().endsWith(".zip")) {
        const zip = await JSZip.loadAsync(await f.arrayBuffer());
        archiveName = f.name;
        const zipEntries = Object.values(zip.files).filter((z) => !z.dir);
        for (const z of zipEntries) {
          const text = await z.async("string");
          entries.push({ name: z.name, text, size: text.length });
        }
      } else {
        const text = await f.text();
        entries.push({ name: f.name, text, size: f.size });
      }
    }
  } else {
    archiveName = input.name;
    if (input.name.toLowerCase().endsWith(".zip")) {
      const zip = await JSZip.loadAsync(await input.arrayBuffer());
      const zipEntries = Object.values(zip.files).filter((z) => !z.dir);
      for (const z of zipEntries) {
        const text = await z.async("string");
        entries.push({ name: z.name, text, size: text.length });
      }
    } else {
      const text = await input.text();
      entries.push({ name: input.name, text, size: input.size });
    }
  }

  const layers: ParsedGerberLayer[] = [];

  for (const entry of entries) {
    const preview = entry.text.slice(0, 1200);
    const cls = classifyGerberFile(entry.name, preview);
    if (!cls) {
      ignoredFiles.push(getBaseName(entry.name));
      continue;
    }

    if (cls.isDrill) {
      layers.push(parseExcellonContent(entry.name, entry.text, entry.size, cls));
    } else {
      layers.push(parseGerberContent(entry.name, entry.text, entry.size, cls));
    }
  }

  if (layers.length === 0) {
    throw new Error(
      "No valid RS-274X Gerber or Excellon drill files were found. Please upload a .zip exported from EasyEDA, KiCad, Altium, or Eagle."
    );
  }

  layers.sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);

  // Compute master bounds (prefer outline layer if valid)
  const outlineLayer = layers.find((l) => l.role === "outline" && l.bounds !== null);
  let masterBounds: Bounds2D | null = null;
  if (outlineLayer?.bounds) {
    masterBounds = { ...outlineLayer.bounds };
  } else {
    for (const l of layers) {
      if (!l.bounds || l.role === "document" || l.role === "drill_drawing") continue;
      if (!masterBounds) {
        masterBounds = { ...l.bounds };
      } else {
        masterBounds = {
          minX: Math.min(masterBounds.minX, l.bounds.minX),
          minY: Math.min(masterBounds.minY, l.bounds.minY),
          maxX: Math.max(masterBounds.maxX, l.bounds.maxX),
          maxY: Math.max(masterBounds.maxY, l.bounds.maxY),
        };
      }
    }
  }

  const bounds: Bounds2D = masterBounds ?? { minX: 0, minY: 0, maxX: 50, maxY: 50 };
  const widthMm = Math.max(1, bounds.maxX - bounds.minX);
  const heightMm = Math.max(1, bounds.maxY - bounds.minY);
  const dfm = runDfmAnalysis(layers, bounds);

  return {
    archiveName,
    layers,
    ignoredFiles,
    bounds,
    widthMm,
    heightMm,
    layerCount: dfm.summary.layerCount,
    dfm,
    parsedAt: new Date().toISOString(),
  };
}

// ============================================================================
// High-DPI Offscreen Canvas Layer Renderer & Realistic Bare-PCB Compositor
// ============================================================================
function drawApertureFlashOnCtx(
  ctx: CanvasRenderingContext2D,
  ap: ApertureShape | undefined,
  x: number,
  y: number,
  color: string
) {
  if (!ap) {
    ctx.beginPath();
    ctx.arc(x, y, 0.15, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const punchHole = (holeDia?: number) => {
    if (!holeDia || holeDia <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, holeDia / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (ap.type === "C") {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.01, ap.diameter / 2), 0, Math.PI * 2);
    ctx.fill();
    punchHole(ap.hole);
    return;
  }

  if (ap.type === "R") {
    ctx.fillRect(x - ap.width / 2, y - ap.height / 2, ap.width, ap.height);
    punchHole(ap.hole);
    return;
  }

  if (ap.type === "O") {
    const w = ap.width;
    const h = ap.height;
    const r = Math.min(w, h) / 2;
    drawRoundedRectPath(ctx, x - w / 2, y - h / 2, w, h, r);
    ctx.fill();
    punchHole(ap.hole);
    return;
  }

  if (ap.type === "P") {
    const r = ap.diameter / 2;
    const rotRad = (ap.rotation * Math.PI) / 180;
    ctx.beginPath();
    for (let i = 0; i < ap.vertices; i++) {
      const a = rotRad + (i * Math.PI * 2) / ap.vertices;
      const vx = x + Math.cos(a) * r;
      const vy = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    punchHole(ap.hole);
    return;
  }

  if (ap.type === "MACRO") {
    ctx.save();
    ctx.translate(x, y);
    for (const prim of ap.primitives) {
      const isDark = prim.exposure === 1;
      ctx.save();
      if (!isDark) {
        ctx.globalCompositeOperation = "destination-out";
      } else {
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
      }

      const p = prim.params;
      if (prim.code === 1) {
        // Circle: exposure, diameter, cx, cy, [rotation]
        const dia = p[1] ?? 0.2;
        const cx = p[2] ?? 0;
        const cy = p[3] ?? 0;
        const rot = ((p[4] ?? 0) * Math.PI) / 180;
        if (rot) ctx.rotate(rot);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(0.005, Math.abs(dia) / 2), 0, Math.PI * 2);
        ctx.fill();
      } else if (prim.code === 4) {
        // Outline polygon: exposure, nVerts, x0, y0, ..., xn, yn, rotation
        const nVerts = Math.round(p[1] ?? 0);
        const rotIdx = 2 + (nVerts + 1) * 2;
        const rot = ((p[rotIdx] ?? 0) * Math.PI) / 180;
        if (rot) ctx.rotate(rot);
        if (nVerts >= 2) {
          ctx.beginPath();
          ctx.moveTo(p[2] ?? 0, p[3] ?? 0);
          for (let i = 1; i <= nVerts; i++) {
            ctx.lineTo(p[2 + i * 2] ?? 0, p[3 + i * 2] ?? 0);
          }
          ctx.closePath();
          ctx.fill();
        }
      } else if (prim.code === 5) {
        // Regular polygon: exposure, nVerts, cx, cy, dia, rotation
        const n = Math.max(3, Math.round(p[1] ?? 4));
        const cx = p[2] ?? 0;
        const cy = p[3] ?? 0;
        const r = Math.abs(p[4] ?? 0.2) / 2;
        const rot = ((p[5] ?? 0) * Math.PI) / 180;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = rot + (i * Math.PI * 2) / n;
          const vx = cx + Math.cos(a) * r;
          const vy = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
      } else if (prim.code === 20) {
        // Vector line: exposure, width, sx, sy, ex, ey, rotation
        const lw = Math.abs(p[1] ?? 0.1);
        const sx = p[2] ?? 0;
        const sy = p[3] ?? 0;
        const ex = p[4] ?? 0;
        const ey = p[5] ?? 0;
        const rot = ((p[6] ?? 0) * Math.PI) / 180;
        if (rot) ctx.rotate(rot);
        ctx.lineWidth = Math.max(0.005, lw);
        ctx.lineCap = "butt";
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      } else if (prim.code === 21) {
        // Center rectangle: exposure, w, h, cx, cy, rotation
        const rw = Math.abs(p[1] ?? 0.2);
        const rh = Math.abs(p[2] ?? 0.2);
        const cx = p[3] ?? 0;
        const cy = p[4] ?? 0;
        const rot = ((p[5] ?? 0) * Math.PI) / 180;
        ctx.translate(cx, cy);
        if (rot) ctx.rotate(rot);
        ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
      } else if (prim.code === 22) {
        // Lower-left rectangle: exposure, w, h, llx, lly, rotation
        const rw = Math.abs(p[1] ?? 0.2);
        const rh = Math.abs(p[2] ?? 0.2);
        const llx = p[3] ?? 0;
        const lly = p[4] ?? 0;
        const rot = ((p[5] ?? 0) * Math.PI) / 180;
        if (rot) ctx.rotate(rot);
        ctx.fillRect(llx, lly, rw, rh);
      } else if (prim.code === 7) {
        // Thermal: cx, cy, outerDia, innerDia, gap, rot
        const cx = p[0] ?? 0;
        const cy = p[1] ?? 0;
        const outerR = Math.abs(p[2] ?? 0.4) / 2;
        const innerR = Math.abs(p[3] ?? 0.2) / 2;
        const gap = Math.abs(p[4] ?? 0.08);
        const rot = ((p[5] ?? 0) * Math.PI) / 180;
        ctx.translate(cx, cy);
        if (rot) ctx.rotate(rot);
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-outerR - 0.1, -gap / 2, (outerR + 0.1) * 2, gap);
        ctx.fillRect(-gap / 2, -outerR - 0.1, gap, (outerR + 0.1) * 2);
      }
      ctx.restore();
    }
    ctx.restore();
  }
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

export function renderLayerCanvas(
  layer: ParsedGerberLayer,
  bounds: Bounds2D,
  options: { color?: string; maxSizePx?: number; padPx?: number } = {}
): { canvas: HTMLCanvasElement; scale: number; padPx: number } {
  const maxSizePx = options.maxSizePx ?? 1800;
  const padPx = options.padPx ?? 36;
  const bw = Math.max(1, bounds.maxX - bounds.minX);
  const bh = Math.max(1, bounds.maxY - bounds.minY);
  const scale = (maxSizePx - padPx * 2) / Math.max(bw, bh);
  const cw = Math.max(64, Math.round(bw * scale + padPx * 2));
  const ch = Math.max(64, Math.round(bh * scale + padPx * 2));

  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { canvas, scale, padPx };

  const color = options.color ?? layer.color;

  // Gerber Y-up coordinate transform
  ctx.save();
  ctx.translate(padPx - bounds.minX * scale, padPx + bounds.maxY * scale);
  ctx.scale(scale, -scale);

  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (layer.isDrill) {
    for (const hit of layer.drills) {
      const r = Math.max(0.05, hit.diameterMm / 2);
      if (hit.endX !== undefined && hit.endY !== undefined) {
        ctx.lineWidth = r * 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(hit.x, hit.y);
        ctx.lineTo(hit.endX, hit.endY);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(hit.x, hit.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return { canvas, scale, padPx };
  }

  // 1. Regions (G36..G37)
  for (const reg of layer.regions) {
    ctx.save();
    if (reg.polarity === "clear") {
      ctx.globalCompositeOperation = "destination-out";
    }
    ctx.beginPath();
    for (const contour of reg.contours) {
      if (contour.length === 0) continue;
      ctx.moveTo(contour[0].x1, contour[0].y1);
      for (const seg of contour) {
        if (seg.kind === "line") {
          ctx.lineTo(seg.x2, seg.y2);
        } else if (seg.cx !== undefined && seg.cy !== undefined && seg.r !== undefined) {
          const a1 = Math.atan2(seg.y1 - seg.cy, seg.x1 - seg.cx);
          const a2 = Math.atan2(seg.y2 - seg.cy, seg.x2 - seg.cx);
          // In Gerber Y-up under scale(s, -s): G02 (CW) -> anticlockwise=true, G03 (CCW) -> anticlockwise=false
          ctx.arc(seg.cx, seg.cy, seg.r, a1, a2, !seg.ccw);
        }
      }
      ctx.closePath();
    }
    ctx.fill("evenodd");
    ctx.restore();
  }

  // 2. Draws (lines & arcs)
  for (const d of layer.draws) {
    const ap = layer.apertures.get(d.apertureCode);
    const lw = Math.max(0.03, getApertureWidthMm(ap) ?? 0.15);
    ctx.save();
    if (d.polarity === "clear") {
      ctx.globalCompositeOperation = "destination-out";
    }
    ctx.lineWidth = lw;
    ctx.strokeStyle = color;
    ctx.beginPath();
    if (d.kind === "line") {
      ctx.moveTo(d.x1, d.y1);
      ctx.lineTo(d.x2, d.y2);
    } else if (d.cx !== undefined && d.cy !== undefined && d.r !== undefined) {
      const a1 = Math.atan2(d.y1 - d.cy, d.x1 - d.cx);
      const a2 = Math.atan2(d.y2 - d.cy, d.x2 - d.cx);
      if (Math.hypot(d.x1 - d.x2, d.y1 - d.y2) < 1e-4) {
        ctx.arc(d.cx, d.cy, d.r, 0, Math.PI * 2);
      } else {
        ctx.arc(d.cx, d.cy, d.r, a1, a2, !d.ccw);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  // 3. Flashes (pads)
  for (const f of layer.flashes) {
    const ap = layer.apertures.get(f.apertureCode);
    ctx.save();
    if (f.polarity === "clear") {
      ctx.globalCompositeOperation = "destination-out";
    }
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    drawApertureFlashOnCtx(ctx, ap, f.x, f.y, color);
    ctx.restore();
  }

  ctx.restore();
  return { canvas, scale, padPx };
}

function buildOutlineClipPath(
  ctx: CanvasRenderingContext2D,
  outlineLayer: ParsedGerberLayer | undefined,
  bounds: Bounds2D,
  scale: number,
  padPx: number
) {
  ctx.save();
  ctx.translate(padPx - bounds.minX * scale, padPx + bounds.maxY * scale);
  ctx.scale(scale, -scale);

  if (outlineLayer && outlineLayer.draws.length >= 3) {
    // Chain segments into an ordered closed loop
    const segs = [...outlineLayer.draws];
    const used = new Array(segs.length).fill(false);
    const ordered: Array<{ seg: GerberDrawCmd; reversed: boolean }> = [];

    ordered.push({ seg: segs[0], reversed: false });
    used[0] = true;
    let curX = segs[0].x2;
    let curY = segs[0].y2;
    const tol = 0.25;

    for (let step = 1; step < segs.length; step++) {
      let bestIdx = -1;
      let bestRev = false;
      let bestDist = tol;

      for (let i = 0; i < segs.length; i++) {
        if (used[i]) continue;
        const d1 = Math.hypot(segs[i].x1 - curX, segs[i].y1 - curY);
        const d2 = Math.hypot(segs[i].x2 - curX, segs[i].y2 - curY);
        if (d1 < bestDist) {
          bestDist = d1;
          bestIdx = i;
          bestRev = false;
        }
        if (d2 < bestDist) {
          bestDist = d2;
          bestIdx = i;
          bestRev = true;
        }
      }

      if (bestIdx === -1) break;
      used[bestIdx] = true;
      ordered.push({ seg: segs[bestIdx], reversed: bestRev });
      curX = bestRev ? segs[bestIdx].x1 : segs[bestIdx].x2;
      curY = bestRev ? segs[bestIdx].y1 : segs[bestIdx].y2;
    }

    if (ordered.length >= 3) {
      ctx.beginPath();
      const first = ordered[0];
      ctx.moveTo(first.reversed ? first.seg.x2 : first.seg.x1, first.reversed ? first.seg.y2 : first.seg.y1);
      for (const { seg, reversed } of ordered) {
        const ex = reversed ? seg.x1 : seg.x2;
        const ey = reversed ? seg.y1 : seg.y2;
        if (seg.kind === "line") {
          ctx.lineTo(ex, ey);
        } else if (seg.cx !== undefined && seg.cy !== undefined && seg.r !== undefined) {
          const sx = reversed ? seg.x2 : seg.x1;
          const sy = reversed ? seg.y2 : seg.y1;
          const a1 = Math.atan2(sy - seg.cy, sx - seg.cx);
          const a2 = Math.atan2(ey - seg.cy, ex - seg.cx);
          const ccw = reversed ? !seg.ccw : Boolean(seg.ccw);
          ctx.arc(seg.cx, seg.cy, seg.r, a1, a2, !ccw);
        }
      }
      ctx.closePath();
      ctx.restore();
      return;
    }
  }

  // Fallback rounded rectangle matching bounds
  const r = Math.min(2.5, (bounds.maxX - bounds.minX) * 0.04, (bounds.maxY - bounds.minY) * 0.04);
  drawRoundedRectPath(
    ctx,
    bounds.minX,
    bounds.minY,
    bounds.maxX - bounds.minX,
    bounds.maxY - bounds.minY,
    r
  );
  ctx.restore();
}

function tintSolderMaskSubCopper(maskHex: string): string {
  const clean = maskHex.replace("#", "");
  const num = parseInt(clean.padEnd(6, "0"), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const boost = (v: number) => Math.min(255, Math.round(v + (255 - v) * 0.24));
  return `rgb(${boost(r)}, ${boost(g)}, ${boost(b)})`;
}

function getFinishPadColor(finish: GerberSurfaceFinish): string {
  if (finish === "enig") return "#e6b83c";
  if (finish === "osp") return "#d9733b";
  return "#dde3ea";
}

function getSilkCss(silk: GerberSilkscreenColor, maskHex: string): string {
  if (silk === "Black") return "#111827";
  if (silk === "Yellow") return "#facc15";
  const clean = maskHex.replace("#", "");
  const num = parseInt(clean.padEnd(6, "0"), 16);
  const lum = (0.299 * ((num >> 16) & 255) + 0.587 * ((num >> 8) & 255) + 0.114 * (num & 255)) / 255;
  return lum > 0.72 ? "#111827" : "#f8fafc";
}

export function renderRealisticBoardCanvas(
  project: ParsedGerberProject,
  side: "top" | "bottom",
  appearance: RealisticBoardAppearance,
  maxSizePx = 1800,
  padPx = 36
): { canvas: HTMLCanvasElement; scale: number; padPx: number } {
  const { bounds, layers } = project;
  const bw = Math.max(1, bounds.maxX - bounds.minX);
  const bh = Math.max(1, bounds.maxY - bounds.minY);
  const scale = (maxSizePx - padPx * 2) / Math.max(bw, bh);
  const cw = Math.max(64, Math.round(bw * scale + padPx * 2));
  const ch = Math.max(64, Math.round(bh * scale + padPx * 2));

  const work = document.createElement("canvas");
  work.width = cw;
  work.height = ch;
  const ctx = work.getContext("2d");
  if (!ctx) return { canvas: work, scale, padPx };

  const outlineLayer = layers.find((l) => l.role === "outline");
  const copperLayer = layers.find((l) => l.role === (side === "top" ? "top_copper" : "bottom_copper"));
  const maskLayer = layers.find((l) => l.role === (side === "top" ? "top_soldermask" : "bottom_soldermask"));
  const silkLayer = layers.find((l) => l.role === (side === "top" ? "top_silkscreen" : "bottom_silkscreen"));
  const pasteLayer = layers.find((l) => l.role === (side === "top" ? "top_paste" : "bottom_paste"));
  const drillLayers = layers.filter((l) => l.isDrill);

  // 1. Clip to board outline & fill solder mask base
  ctx.save();
  buildOutlineClipPath(ctx, outlineLayer, bounds, scale, padPx);
  ctx.clip();

  ctx.fillStyle = appearance.solderMaskHex;
  ctx.fillRect(0, 0, cw, ch);

  // 2. Subtle sub-mask copper traces & pours
  if (copperLayer) {
    const cuSub = renderLayerCanvas(copperLayer, bounds, {
      color: tintSolderMaskSubCopper(appearance.solderMaskHex),
      maxSizePx,
      padPx,
    });
    ctx.drawImage(cuSub.canvas, 0, 0);
  }

  // 3. Exposed metallic pads (Copper ∩ SolderMaskOpening)
  const padColor = getFinishPadColor(appearance.surfaceFinish);
  if (maskLayer && copperLayer) {
    const maskOpen = renderLayerCanvas(maskLayer, bounds, { color: padColor, maxSizePx, padPx });
    const cuWhite = renderLayerCanvas(copperLayer, bounds, { color: "#ffffff", maxSizePx, padPx });
    const padCtx = maskOpen.canvas.getContext("2d");
    if (padCtx) {
      // Mask-opening clipped by copper so exposed pads shine in ENIG/HASL/OSP
      padCtx.globalCompositeOperation = "destination-in";
      padCtx.drawImage(cuWhite.canvas, 0, 0);
      padCtx.globalCompositeOperation = "source-over";
    }
    ctx.drawImage(maskOpen.canvas, 0, 0);
  } else if (copperLayer) {
    // No mask layer present — render copper directly
    const cuMetal = renderLayerCanvas(copperLayer, bounds, { color: padColor, maxSizePx, padPx });
    ctx.drawImage(cuMetal.canvas, 0, 0);
  }

  // 4. Crisp Silkscreen (clipped OUT of solder mask openings so ink never covers pads)
  if (appearance.showSilkscreen && appearance.silkscreenColor !== "None" && silkLayer) {
    const silkCanvas = renderLayerCanvas(silkLayer, bounds, {
      color: getSilkCss(appearance.silkscreenColor, appearance.solderMaskHex),
      maxSizePx,
      padPx,
    }).canvas;
    if (maskLayer) {
      const sCtx = silkCanvas.getContext("2d");
      const maskCut = renderLayerCanvas(maskLayer, bounds, { color: "#000000", maxSizePx, padPx }).canvas;
      if (sCtx) {
        sCtx.globalCompositeOperation = "destination-out";
        sCtx.drawImage(maskCut, 0, 0);
        sCtx.globalCompositeOperation = "source-over";
      }
    }
    ctx.drawImage(silkCanvas, 0, 0);
  }

  // 5. Optional Solder Paste Stencil Overlay
  if (appearance.showPaste && pasteLayer) {
    const pasteCanvas = renderLayerCanvas(pasteLayer, bounds, {
      color: "rgba(186, 230, 253, 0.72)",
      maxSizePx,
      padPx,
    }).canvas;
    ctx.drawImage(pasteCanvas, 0, 0);
  }

  // 6. Real drilled holes punched through board with metallic PTH/Via barrel rings
  if (appearance.showDrills && drillLayers.length > 0) {
    ctx.save();
    ctx.translate(padPx - bounds.minX * scale, padPx + bounds.maxY * scale);
    ctx.scale(scale, -scale);

    for (const dl of drillLayers) {
      const isPlated = dl.role !== "drill_npth";
      for (const hit of dl.drills) {
        const r = Math.max(0.05, hit.diameterMm / 2);
        if (hit.endX !== undefined && hit.endY !== undefined) {
          if (isPlated) {
            ctx.strokeStyle = padColor;
            ctx.lineWidth = r * 2 + 0.14;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(hit.x, hit.y);
            ctx.lineTo(hit.endX, hit.endY);
            ctx.stroke();
          }
          ctx.globalCompositeOperation = "destination-out";
          ctx.lineWidth = r * 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(hit.x, hit.y);
          ctx.lineTo(hit.endX, hit.endY);
          ctx.stroke();
          ctx.globalCompositeOperation = "source-over";
        } else {
          if (isPlated) {
            ctx.fillStyle = padColor;
            ctx.beginPath();
            ctx.arc(hit.x, hit.y, r + 0.06, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath();
          ctx.arc(hit.x, hit.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = "source-over";
        }
      }
    }
    ctx.restore();
  }

  ctx.restore();

  // Crisp subtle edge highlight around board outline
  if (appearance.showOutline) {
    ctx.save();
    buildOutlineClipPath(ctx, outlineLayer, bounds, scale, padPx);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Mirror horizontally for Bottom View so it looks like flipping the physical PCB
  if (side === "bottom") {
    const flipped = document.createElement("canvas");
    flipped.width = cw;
    flipped.height = ch;
    const fCtx = flipped.getContext("2d");
    if (fCtx) {
      fCtx.translate(cw, 0);
      fCtx.scale(-1, 1);
      fCtx.drawImage(work, 0, 0);
    }
    return { canvas: flipped, scale, padPx };
  }

  return { canvas: work, scale, padPx };
}

export function generateDfmHtmlReport(project: ParsedGerberProject): string {
  const { dfm } = project;
  const rows = dfm.checks
    .map(
      (c) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:700">${c.category}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0">${c.title}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-family:monospace">${c.measured}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-family:monospace">${c.capability}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:700;color:${
          c.status === "pass" ? "#047857" : c.status === "advisory" ? "#b45309" : "#dc2626"
        }">${c.status.toUpperCase()}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:12px">${c.description}</td>
      </tr>`
    )
    .join("");

  const toolRows = dfm.toolTable
    .map(
      (t) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-family:monospace">${t.toolCode}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-family:monospace">${t.diameterMm.toFixed(3)} mm (${(t.diameterMm / 0.0254).toFixed(1)} mil)</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">${t.holeType}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-family:monospace">${t.count}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:12px;color:#475569">${t.sourceFile}</td>
      </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>FT PCB DFM Report — ${project.archiveName}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:32px">
  <div style="max-width:1040px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #059669;padding-bottom:16px;margin-bottom:24px">
      <div>
        <div style="font-size:12px;font-weight:800;color:#059669;letter-spacing:0.12em">FT PCB • CAM / DFM REPORT</div>
        <h1 style="margin:6px 0 0;font-size:24px">${project.archiveName}</h1>
        <p style="margin:4px 0 0;color:#64748b;font-size:13px">Generated ${new Date(project.parsedAt).toLocaleString()}</p>
      </div>
      <div style="text-align:right">
        <div style="font-size:40px;font-weight:900;color:${dfm.score >= 85 ? "#059669" : dfm.score >= 65 ? "#d97706" : "#dc2626"}">${dfm.score}/100</div>
        <div style="font-size:12px;color:#475569">${dfm.passCount} Pass • ${dfm.advisoryCount} Advisory • ${dfm.warningCount} Warning</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:28px">
      <div style="background:#f1f5f9;padding:12px 14px;border-radius:10px">
        <div style="font-size:11px;color:#64748b">DIMENSIONS</div>
        <div style="font-size:16px;font-weight:800;font-family:monospace">${dfm.summary.widthMm.toFixed(2)} × ${dfm.summary.heightMm.toFixed(2)} mm</div>
      </div>
      <div style="background:#f1f5f9;padding:12px 14px;border-radius:10px">
        <div style="font-size:11px;color:#64748b">LAYERS</div>
        <div style="font-size:16px;font-weight:800">${dfm.summary.layerCount} Layers</div>
      </div>
      <div style="background:#f1f5f9;padding:12px 14px;border-radius:10px">
        <div style="font-size:11px;color:#64748b">MIN HOLE</div>
        <div style="font-size:16px;font-weight:800;font-family:monospace">${dfm.summary.minHoleMm !== null ? `${dfm.summary.minHoleMm.toFixed(3)} mm` : "N/A"}</div>
      </div>
      <div style="background:#f1f5f9;padding:12px 14px;border-radius:10px">
        <div style="font-size:11px;color:#64748b">TOTAL HOLES</div>
        <div style="font-size:16px;font-weight:800;font-family:monospace">${dfm.summary.totalHoles}</div>
      </div>
    </div>

    <h2 style="font-size:16px;margin:0 0 10px">Automated DFM Checks</h2>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:28px">
      <thead>
        <tr style="background:#f8fafc;text-align:left">
          <th style="padding:10px 12px;border-bottom:2px solid #cbd5e1">Category</th>
          <th style="padding:10px 12px;border-bottom:2px solid #cbd5e1">Check</th>
          <th style="padding:10px 12px;border-bottom:2px solid #cbd5e1">Measured</th>
          <th style="padding:10px 12px;border-bottom:2px solid #cbd5e1">Capability</th>
          <th style="padding:10px 12px;border-bottom:2px solid #cbd5e1">Status</th>
          <th style="padding:10px 12px;border-bottom:2px solid #cbd5e1">Details</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <h2 style="font-size:16px;margin:0 0 10px">Excellon Drill Tool Table</h2>
    <table style="width:100%;border-collapse:collapse;font-size:13px">
      <thead>
        <tr style="background:#f8fafc;text-align:left">
          <th style="padding:8px 12px;border-bottom:2px solid #cbd5e1">Tool</th>
          <th style="padding:8px 12px;border-bottom:2px solid #cbd5e1">Diameter</th>
          <th style="padding:8px 12px;border-bottom:2px solid #cbd5e1">Type</th>
          <th style="padding:8px 12px;border-bottom:2px solid #cbd5e1">Hits</th>
          <th style="padding:8px 12px;border-bottom:2px solid #cbd5e1">Source File</th>
        </tr>
      </thead>
      <tbody>${toolRows || '<tr><td colspan="5" style="padding:12px;color:#64748b">No drill hits detected.</td></tr>'}</tbody>
    </table>
  </div>
</body>
</html>`;
}
