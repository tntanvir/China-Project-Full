"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import * as THREE from "three";
import {
  ArrowRight,
  Check,
  Cpu,
  FlipHorizontal2,
  Layers,
  Microscope,
  Palette,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  BarePcbTextureSet,
  StudioEnvironmentHandle,
  createBarePcbTextureSet,
  createContactShadowMesh,
  createCornerPlatedBarrels,
  createGoldFingersGroup,
  createRoundedPcbGeometry,
  createStudioEnvironment,
  disposeGroupResources,
  getFinishMetalHex,
} from "@/lib/pcb-3d-engine";

// Solder mask color presets with realistic PBR parameters
export interface SolderMaskColor {
  id: string;
  name: string;
  bgHex: string;
  threeColor: number;
  textColor: string;
  desc: string;
}

export const SOLDER_MASK_COLORS: SolderMaskColor[] = [
  {
    id: "green",
    name: "Classic Emerald",
    bgHex: "#0a5c36",
    threeColor: 0x0a5c36,
    textColor: "text-emerald-500",
    desc: "Standard IPC Class 2/3 industry finish, optimal contrast for automated optical inspection (AOI).",
  },
  {
    id: "black",
    name: "Matte Obsidian",
    bgHex: "#14161a",
    threeColor: 0x14161a,
    textColor: "text-slate-400",
    desc: "Premium consumer tech finish with non-reflective matte finish, ideal for light-sensitive sensors.",
  },
  {
    id: "blue",
    name: "Cobalt Royal",
    bgHex: "#0f4c81",
    threeColor: 0x0f4c81,
    textColor: "text-sky-500",
    desc: "High-contrast developer & Arduino-standard blue, excellent for prototyping and test points.",
  },
  {
    id: "red",
    name: "Crimson Signal",
    bgHex: "#8c1818",
    threeColor: 0x8c1818,
    textColor: "text-rose-500",
    desc: "Distinctive prototype and audio engineering finish for immediate field revision identification.",
  },
  {
    id: "white",
    name: "Silk White",
    bgHex: "#e2e5ea",
    threeColor: 0xe2e5ea,
    textColor: "text-gray-600",
    desc: "High-reflectivity substrate designed for high-lumen LED arrays and automotive lighting PCBs.",
  },
  {
    id: "purple",
    name: "Velvet Purple",
    bgHex: "#451a66",
    threeColor: 0x451a66,
    textColor: "text-purple-400",
    desc: "Specialty designer grade with ENIG gold highlights, favored by open-hardware labs.",
  },
];

// Interactive Bare-PCB Inspection Highlights
interface HotspotInfo {
  id: string;
  title: string;
  tag: string;
  spec: string;
  details: string;
  tolerance: string;
}

const HOTSPOTS: HotspotInfo[] = [
  {
    id: "bga-pads",
    title: "BGA 0.4mm Fine-Pitch Pad Matrix",
    tag: "HDI Pad Geometry",
    spec: "Pitch: 0.4mm • Pad Dia: 0.22mm",
    details:
      "Laser Direct Imaging (LDI) defines razor-sharp solder mask dams and dogbone fanout pads ready for high-density automated SMT reflow.",
    tolerance: "Registration Accuracy ±12μm • AOI Verified",
  },
  {
    id: "enig-fingers",
    title: "ENIG Immersion Gold Edge Fingers",
    tag: "Surface Finish",
    spec: "Gold (Au): 2-3 μin • Nickel (Ni): 120-200 μin",
    details:
      "Planar Electroless Nickel Immersion Gold delivers mirror-flat solderability, corrosion resistance, and crisp edge-connector contact durability.",
    tolerance: "IPC-4552A Compliant • RoHS 3 Certified",
  },
  {
    id: "impedance-bus",
    title: "Controlled Impedance Trace Bus",
    tag: "Signal Integrity",
    spec: "Differential: 90Ω / 100Ω • Length Matched",
    details:
      "Precision etched 45° routing channels with serpentine delay-tuning meanders maintain tight phase balance for USB, PCIe, and DDR lines.",
    tolerance: "±5% Impedance Control • Polar Si9000",
  },
  {
    id: "vippo-vias",
    title: "VIPPO Microvia & Thermal Matrix",
    tag: "Drilling & Plating",
    spec: "Hole Size: 0.15mm • Annular Ring: 0.10mm",
    details:
      "Conductive copper-filled and planar-capped microvias with perimeter ground stitching fences minimize inductance and accelerate heat spreading.",
    tolerance: "Aspect Ratio up to 1:12 • IPC Class 3",
  },
  {
    id: "mounting-holes",
    title: "CNC Plated M3 Mounting Holes",
    tag: "Mechanical Routing",
    spec: "Bore: 3.2mm • 8-Spoke Thermal Relief",
    details:
      "Precision CNC-drilled corner bores with thick electroplated copper barrels and beveled board edges guarantee clean chassis grounding and fitment.",
    tolerance: "Outline Tolerance ±0.10mm • E-Test 100%",
  },
];

const PCB_W = 10.5;
const PCB_H = 0.24;
const PCB_D = 7.0;
const HOLE_INSET = 0.58;
const HOLE_RADIUS = 0.23;

export default function PcbModel3DViewer() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const boardGroupRef = useRef<THREE.Group | null>(null);
  const topMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const bottomMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const edgeMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const metalDetailMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const textureSetRef = useRef<BarePcbTextureSet | null>(null);
  const envRef = useRef<StudioEnvironmentHandle | null>(null);
  const shadowRef = useRef<{ mesh: THREE.Mesh; dispose: () => void } | null>(null);
  const animFrameId = useRef<number | null>(null);

  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const fillLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);

  // Interactive UI states
  const [selectedColor, setSelectedColor] = useState<SolderMaskColor>(SOLDER_MASK_COLORS[0]);
  const [surfaceFinish, setSurfaceFinish] = useState<"enig" | "hasl">("enig");
  const [viewMode, setViewMode] = useState<"normal" | "bare" | "xray">("normal");
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [activeHotspot, setActiveHotspot] = useState<HotspotInfo | null>(HOTSPOTS[0]);

  // Ref mirrors to avoid stale closure inside requestAnimationFrame
  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  // Track dragging / orbit state with damping
  const isDragging = useRef(false);
  const prevPointer = useRef({ x: 0, y: 0 });
  const rotTarget = useRef({ x: 0.52, y: -0.42 });
  const currentRot = useRef({ x: 0.52, y: -0.42 });
  const zoomTarget = useRef(13.8);
  const currentZoom = useRef(13.8);

  // Dynamic Theme Light & Studio Environment Adjuster
  useEffect(() => {
    if (!rendererRef.current || !sceneRef.current) return;

    const prevEnv = envRef.current;
    const nextEnv = createStudioEnvironment(rendererRef.current, isDark);
    envRef.current = nextEnv;
    sceneRef.current.environment = nextEnv.envMap;
    prevEnv?.dispose();

    const prevShadow = shadowRef.current;
    const nextShadow = createContactShadowMesh(13.5, 9.5, isDark);
    nextShadow.mesh.position.set(0, -2.8, 0);
    if (prevShadow) {
      sceneRef.current.remove(prevShadow.mesh);
      prevShadow.dispose();
    }
    sceneRef.current.add(nextShadow.mesh);
    shadowRef.current = nextShadow;

    if (ambientLightRef.current && keyLightRef.current && rimLightRef.current && fillLightRef.current) {
      if (isDark) {
        ambientLightRef.current.intensity = 0.45;
        ambientLightRef.current.color.setHex(0xffffff);
        keyLightRef.current.intensity = 1.65;
        keyLightRef.current.color.setHex(0xfff7ed);
        fillLightRef.current.intensity = 0.9;
        rimLightRef.current.intensity = 1.3;
        rimLightRef.current.color.setHex(0x34d399);
      } else {
        ambientLightRef.current.intensity = 0.55;
        ambientLightRef.current.color.setHex(0xfffefb);
        keyLightRef.current.intensity = 1.85;
        keyLightRef.current.color.setHex(0xfff8ee);
        fillLightRef.current.intensity = 0.85;
        rimLightRef.current.intensity = 0.95;
        rimLightRef.current.color.setHex(0x10b981);
      }
    }

    if (topMatRef.current) {
      topMatRef.current.envMapIntensity = isDark ? 1.25 : 1.05;
      topMatRef.current.needsUpdate = true;
    }
    if (bottomMatRef.current) {
      bottomMatRef.current.envMapIntensity = isDark ? 1.25 : 1.05;
      bottomMatRef.current.needsUpdate = true;
    }
  }, [isDark]);

  // Initialize Three.js Scene, Studio Lighting, and Bare PCB 3D Model
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 480;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, currentZoom.current);
    cameraRef.current = camera;

    // 3. WebGL Renderer with Anti-Aliasing & ACES Filmic Tone Mapping
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;

    container.replaceChildren(renderer.domElement);

    // 4. Studio PMREM Environment Reflections
    const env = createStudioEnvironment(renderer, isDark);
    envRef.current = env;
    scene.environment = env.envMap;

    // 5. Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, isDark ? 0.45 : 0.55);
    ambientLightRef.current = ambientLight;
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, isDark ? 1.65 : 1.85);
    keyLight.position.set(9, 14, 11);
    keyLightRef.current = keyLight;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, isDark ? 0.9 : 0.85);
    fillLight.position.set(-11, -5, 9);
    fillLightRef.current = fillLight;
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(isDark ? 0x34d399 : 0x10b981, isDark ? 1.3 : 0.95);
    rimLight.position.set(0, 10, -13);
    rimLightRef.current = rimLight;
    scene.add(rimLight);

    // Soft floating studio contact shadow
    const shadow = createContactShadowMesh(13.5, 9.5, isDark);
    shadow.mesh.position.set(0, -2.8, 0);
    scene.add(shadow.mesh);
    shadowRef.current = shadow;

    // 6. Build Pure Bare PCB Group (ZERO mounted electronic components)
    const boardGroup = new THREE.Group();
    boardGroupRef.current = boardGroup;
    scene.add(boardGroup);

    const textures = createBarePcbTextureSet({
      solderMaskHex: selectedColor.bgHex,
      solderMaskId: selectedColor.id,
      isMatte: selectedColor.id === "black",
      mode: viewMode,
      surfaceFinish,
      silkscreen: "White",
      material: "FR-4",
      layers: 6,
      edgeConnector: true,
      edgeConnectorSide: "left",
      headerText: "FEITIAN PCB",
      subText: "IPC-A-600 CLASS 3 • UL 94V-0",
      specText: `6L • FR-4 TG170 • ${surfaceFinish.toUpperCase()} • BARE PCB`,
      holeInsetRatioX: HOLE_INSET / PCB_W,
      holeInsetRatioZ: HOLE_INSET / PCB_D,
      holeRadiusRatio: HOLE_RADIUS / PCB_W,
    });
    textureSetRef.current = textures;

    const topMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.topMap,
      metalnessMap: textures.topMetalnessMap,
      roughnessMap: textures.topRoughnessMap,
      bumpMap: textures.topBumpMap,
      bumpScale: 0.032,
      metalness: 1.0,
      roughness: 1.0,
      clearcoat: selectedColor.id === "black" ? 0.12 : 0.62,
      clearcoatRoughness: 0.14,
      envMapIntensity: isDark ? 1.25 : 1.05,
    });
    topMatRef.current = topMat;

    const bottomMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.bottomMap,
      metalnessMap: textures.bottomMetalnessMap,
      roughnessMap: textures.bottomRoughnessMap,
      bumpMap: textures.bottomBumpMap,
      bumpScale: 0.028,
      metalness: 1.0,
      roughness: 1.0,
      clearcoat: selectedColor.id === "black" ? 0.12 : 0.56,
      clearcoatRoughness: 0.16,
      envMapIntensity: isDark ? 1.25 : 1.05,
    });
    bottomMatRef.current = bottomMat;

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.edgeMap,
      roughness: 0.52,
      metalness: 0.25,
    });
    edgeMatRef.current = edgeMat;

    const boardGeo = createRoundedPcbGeometry(
      PCB_W,
      PCB_H,
      PCB_D,
      HOLE_INSET,
      HOLE_INSET,
      HOLE_RADIUS
    );
    const boardMesh = new THREE.Mesh(boardGeo, [topMat, bottomMat, edgeMat]);
    boardGroup.add(boardMesh);

    // Physical Bare-PCB Metallic Features (plated corner hole barrels + gold edge fingers)
    const metalDetailMat = new THREE.MeshStandardMaterial({
      color: getFinishMetalHex(surfaceFinish),
      metalness: 0.96,
      roughness: 0.14,
      side: THREE.DoubleSide,
    });
    metalDetailMatRef.current = metalDetailMat;

    const cornerBarrels = createCornerPlatedBarrels(
      PCB_W,
      PCB_H,
      PCB_D,
      HOLE_INSET,
      HOLE_INSET,
      HOLE_RADIUS,
      metalDetailMat
    );
    boardGroup.add(cornerBarrels);

    const goldFingers = createGoldFingersGroup(PCB_W, PCB_H, PCB_D, "left", metalDetailMat);
    boardGroup.add(goldFingers);

    // 7. Animation Loop with Damped Rotation & Gentle Studio Float
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (autoRotateRef.current && !isDragging.current) {
        rotTarget.current.y += delta * 0.4;
      }

      currentRot.current.x += (rotTarget.current.x - currentRot.current.x) * 0.08;
      currentRot.current.y += (rotTarget.current.y - currentRot.current.y) * 0.08;
      currentZoom.current += (zoomTarget.current - currentZoom.current) * 0.1;

      if (boardGroupRef.current) {
        boardGroupRef.current.rotation.x = currentRot.current.x;
        boardGroupRef.current.rotation.y = currentRot.current.y;
        boardGroupRef.current.position.y = Math.sin(elapsed * 1.4) * 0.09;
      }

      if (cameraRef.current) {
        cameraRef.current.position.z = currentZoom.current;
      }

      renderer.render(scene, camera);
    };

    animate();

    // 8. Resize Listener
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      if (!newW || !newH) return;
      cameraRef.current.aspect = newW / newH;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newW, newH);
    };

    window.addEventListener("resize", handleResize);

    // 9. Cleanup on Unmount
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener("resize", handleResize);
      disposeGroupResources(boardGroup);
      textureSetRef.current?.dispose();
      envRef.current?.dispose();
      shadowRef.current?.dispose();
      topMat.dispose();
      bottomMat.dispose();
      edgeMat.dispose();
      metalDetailMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Update Bare PCB PBR Materials when Color, Mode, or Finish changes
  useEffect(() => {
    if (!topMatRef.current || !bottomMatRef.current || !edgeMatRef.current) return;

    const prevTextures = textureSetRef.current;
    const nextTextures = createBarePcbTextureSet({
      solderMaskHex: selectedColor.bgHex,
      solderMaskId: selectedColor.id,
      isMatte: selectedColor.id === "black",
      mode: viewMode,
      surfaceFinish,
      silkscreen: "White",
      material: "FR-4",
      layers: 6,
      edgeConnector: true,
      edgeConnectorSide: "left",
      headerText: "FEITIAN PCB",
      subText: "IPC-A-600 CLASS 3 • UL 94V-0",
      specText: `6L • FR-4 TG170 • ${surfaceFinish.toUpperCase()} • BARE PCB`,
      holeInsetRatioX: HOLE_INSET / PCB_W,
      holeInsetRatioZ: HOLE_INSET / PCB_D,
      holeRadiusRatio: HOLE_RADIUS / PCB_W,
    });
    textureSetRef.current = nextTextures;

    const isXRay = viewMode === "xray";
    const isBare = viewMode === "bare";

    const applyFace = (mat: THREE.MeshPhysicalMaterial, isTop: boolean) => {
      mat.map = isTop ? nextTextures.topMap : nextTextures.bottomMap;
      mat.metalnessMap = isTop ? nextTextures.topMetalnessMap : nextTextures.bottomMetalnessMap;
      mat.roughnessMap = isTop ? nextTextures.topRoughnessMap : nextTextures.bottomRoughnessMap;
      mat.bumpMap = isTop ? nextTextures.topBumpMap : nextTextures.bottomBumpMap;
      mat.bumpScale = isBare ? 0.038 : 0.032;

      if (isXRay) {
        mat.color.setHex(0xffffff);
        mat.transparent = true;
        mat.opacity = 0.86;
        mat.clearcoat = 0.25;
        mat.clearcoatRoughness = 0.2;
      } else if (isBare) {
        mat.color.setHex(0xffffff);
        mat.transparent = false;
        mat.opacity = 1.0;
        mat.clearcoat = 0.08;
        mat.clearcoatRoughness = 0.45;
      } else {
        mat.color.setHex(0xffffff);
        mat.transparent = false;
        mat.opacity = 1.0;
        mat.clearcoat = selectedColor.id === "black" ? 0.12 : isTop ? 0.62 : 0.56;
        mat.clearcoatRoughness = selectedColor.id === "black" ? 0.45 : 0.14;
      }
      mat.needsUpdate = true;
    };

    applyFace(topMatRef.current, true);
    applyFace(bottomMatRef.current, false);

    edgeMatRef.current.map = nextTextures.edgeMap;
    edgeMatRef.current.roughness = isXRay ? 0.25 : 0.52;
    edgeMatRef.current.needsUpdate = true;

    if (metalDetailMatRef.current) {
      metalDetailMatRef.current.color.setHex(isXRay ? 0x00f0ff : getFinishMetalHex(surfaceFinish));
      metalDetailMatRef.current.roughness = surfaceFinish === "enig" ? 0.14 : 0.24;
      metalDetailMatRef.current.needsUpdate = true;
    }

    prevTextures?.dispose();
  }, [selectedColor, viewMode, surfaceFinish]);

  // Orbit / Touch Interaction Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDragging.current = true;
    prevPointer.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - prevPointer.current.x;
    const deltaY = e.clientY - prevPointer.current.y;

    rotTarget.current.y += deltaX * 0.007;
    rotTarget.current.x = Math.max(-3.14, Math.min(3.14, rotTarget.current.x + deltaY * 0.007));

    prevPointer.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDragging.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    zoomTarget.current = Math.max(8.5, Math.min(22, zoomTarget.current + e.deltaY * 0.008));
  };

  const handleFlip = () => {
    setIsFlipped((prev) => {
      const next = !prev;
      rotTarget.current.x = next ? -2.62 : 0.52;
      return next;
    });
  };

  const resetView = () => {
    rotTarget.current = { x: 0.52, y: -0.42 };
    zoomTarget.current = 13.8;
    setIsFlipped(false);
  };

  return (
    <section className="relative overflow-hidden py-16 sm:py-20 bg-[#f7f9fc] dark:bg-slate-950 text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800/80 transition-colors duration-300">
      <div className="relative mx-auto max-w-[1360px] px-4 sm:px-6">
        {/* Clean Minimal Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
              Interactive 3D Inspector
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Interactive 3D PCB Explorer
            </h2>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-slate-400 max-w-xl">
              Inspect bare PCB solder mask finishes, copper routing, ENIG gold pads, and multilayer tolerances in real time.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/pcb-quote"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 dark:bg-emerald-600 hover:bg-emerald-600 dark:hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <span>Quote This Spec</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* 3D Visualizer Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Main 3D Canvas Viewport (8 Columns) */}
          <div className="lg:col-span-8 flex flex-col justify-between rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/80 relative overflow-hidden group">
            {/* Top Toolbar Overlay */}
            <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2 pointer-events-auto">
              {/* Active Color Badge */}
              <div className="flex items-center gap-2 rounded-xl bg-white/95 dark:bg-slate-950/80 backdrop-blur-md border border-gray-200/90 dark:border-slate-800/90 px-3 py-1.5 text-xs shadow-xs">
                <span
                  className="size-3 rounded-full ring-2 ring-black/10 dark:ring-white/20"
                  style={{ backgroundColor: selectedColor.bgHex }}
                />
                <span className="font-bold text-gray-800 dark:text-slate-200">{selectedColor.name}</span>
                <span className="text-[10px] text-gray-400 dark:text-slate-500 font-mono hidden sm:inline">
                  {surfaceFinish.toUpperCase()}
                </span>
              </div>

              {/* View Control Buttons */}
              <div className="flex items-center gap-1 rounded-xl bg-white/95 dark:bg-slate-950/80 backdrop-blur-md border border-gray-200/90 dark:border-slate-800/90 p-1 text-gray-700 dark:text-slate-300 shadow-xs">
                <button
                  type="button"
                  onClick={handleFlip}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-300 transition cursor-pointer"
                  title={isFlipped ? "Flip to Top Side" : "Flip to Bottom Side"}
                >
                  <FlipHorizontal2 className="size-3.5" />
                  <span className="hidden sm:inline">{isFlipped ? "Bottom" : "Top"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((prev) => !prev)}
                  className={`flex size-7.5 items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
                    autoRotate
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-400"
                  }`}
                  title={autoRotate ? "Pause Turntable" : "Play Turntable"}
                >
                  <RotateCw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  className="flex size-7.5 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition cursor-pointer"
                  title="Reset 3D Angle"
                >
                  <RotateCcw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    zoomTarget.current = Math.max(8.5, zoomTarget.current - 1.8);
                  }}
                  className="flex size-7.5 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    zoomTarget.current = Math.min(22, zoomTarget.current + 1.8);
                  }}
                  className="flex size-7.5 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Three.js Interactive Canvas Container */}
            <div
              ref={mountRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onWheel={handleWheel}
              className="relative h-[420px] sm:h-[480px] w-full cursor-grab active:cursor-grabbing touch-none select-none"
            />

            {/* Bottom Interaction Guide */}
            <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <span className="flex items-center gap-1.5 rounded-lg bg-white/80 dark:bg-slate-950/70 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-gray-600 dark:text-slate-400 border border-gray-200/80 dark:border-slate-800/60 shadow-2xs">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Drag to rotate 360° • Scroll to zoom
              </span>
              <span className="text-[10px] font-mono text-gray-500 dark:text-slate-500 bg-white/80 dark:bg-slate-950/70 backdrop-blur-sm px-2 py-0.5 rounded border border-gray-200/80 dark:border-slate-800/60 shadow-2xs">
                Direct Wuping CAD/CAM Kernel
              </span>
            </div>
          </div>

          {/* Configuration & Engineering Spec Sidebar (4 Columns) */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            {/* 1. Solder Mask Color Switcher */}
            <div className="rounded-2xl border border-gray-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 p-4.5 backdrop-blur-xl shadow-xs dark:shadow-none">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-gray-800 dark:text-slate-300 flex items-center gap-1.5">
                  <Palette className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  Solder Mask Finish
                </span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  {selectedColor.name}
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SOLDER_MASK_COLORS.map((color) => {
                  const isSelected = selectedColor.id === color.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      title={`${color.name} - ${color.desc}`}
                      className={`relative flex h-10 w-full items-center justify-center rounded-xl transition-all cursor-pointer shadow-2xs ${
                        isSelected
                          ? "ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-900 scale-105 shadow-md"
                          : "opacity-80 hover:opacity-100 hover:scale-102 border border-black/10 dark:border-white/10"
                      }`}
                      style={{ backgroundColor: color.bgHex }}
                    >
                      {isSelected && (
                        <Check
                          className={`size-4 stroke-[3] ${
                            color.id === "white" ? "text-gray-900" : "text-white drop-shadow-md"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-[11px] text-gray-500 dark:text-slate-400 leading-tight">
                {selectedColor.desc}
              </p>
            </div>

            {/* 2. Layer & Finish Modes */}
            <div className="rounded-2xl border border-gray-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 p-4.5 backdrop-blur-xl shadow-xs dark:shadow-none">
              <span className="text-xs font-black uppercase tracking-wider text-gray-800 dark:text-slate-300 flex items-center gap-1.5 mb-2.5">
                <Layers className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                Inspection Layer Mode
              </span>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "normal", label: "Solder Mask" },
                  { id: "bare", label: "Raw Copper" },
                  { id: "xray", label: "X-Ray Stack" },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setViewMode(mode.id as "normal" | "bare" | "xray")}
                    className={`rounded-xl py-2 px-1 text-center transition cursor-pointer ${
                      viewMode === mode.id
                        ? "bg-emerald-600 text-white font-black shadow-xs"
                        : "bg-gray-100 hover:bg-gray-200/70 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-300 text-xs font-bold"
                    }`}
                  >
                    <div className="text-xs">{mode.label}</div>
                  </button>
                ))}
              </div>

              {/* Surface Finish Option */}
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-500 dark:text-slate-400">Surface Finish:</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSurfaceFinish("enig")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      surfaceFinish === "enig"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-black"
                        : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    ENIG Gold
                  </button>
                  <button
                    type="button"
                    onClick={() => setSurfaceFinish("hasl")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      surfaceFinish === "hasl"
                        ? "bg-gray-200 dark:bg-slate-700 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-600"
                        : "text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    HASL Lead-Free
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Interactive Hotspot Spec Card */}
            <div className="rounded-2xl border border-gray-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/80 p-4.5 backdrop-blur-xl shadow-xs dark:shadow-none flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-gray-800 dark:text-slate-300 flex items-center gap-1.5">
                    <Microscope className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    Feature Highlight
                  </span>
                  <span className="rounded bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-400">
                    {activeHotspot?.tag}
                  </span>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1 mb-2 scrollbar-none">
                  {HOTSPOTS.map((h, i) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setActiveHotspot(h)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 transition cursor-pointer ${
                        activeHotspot?.id === h.id
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 hover:bg-gray-200 dark:hover:text-slate-200"
                      }`}
                    >
                      P0{i + 1}
                    </button>
                  ))}
                </div>

                {activeHotspot && (
                  <div className="mt-2 space-y-1.5">
                    <h4 className="text-sm font-black text-gray-900 dark:text-white leading-tight">
                      {activeHotspot.title}
                    </h4>
                    <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      {activeHotspot.spec}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed">
                      {activeHotspot.details}
                    </p>
                    <div className="pt-2 mt-2 border-t border-gray-100 dark:border-slate-800 text-[10px] text-gray-500 dark:text-slate-400 font-mono flex items-center gap-1">
                      <ShieldCheck className="size-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>{activeHotspot.tolerance}</span>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/pcb-quote"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-black text-white shadow-md shadow-emerald-600/20 transition active:scale-95"
              >
                <span>Calculate PCB Price for this Spec</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Bottom Micro-Metrics Strip */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-gray-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-900/50 p-3.5 flex items-center gap-3 shadow-xs dark:shadow-none">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <Cpu className="size-4" />
            </span>
            <div>
              <div className="text-sm font-black text-gray-900 dark:text-white">1 - 32 Layers</div>
              <div className="text-[10px] text-gray-500 dark:text-slate-400">Rigid, Flex & Metal Core</div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-900/50 p-3.5 flex items-center gap-3 shadow-xs dark:shadow-none">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <Microscope className="size-4" />
            </span>
            <div>
              <div className="text-sm font-black text-gray-900 dark:text-white">3/3 mil Trace</div>
              <div className="text-[10px] text-gray-500 dark:text-slate-400">Laser Direct Imaging (LDI)</div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-900/50 p-3.5 flex items-center gap-3 shadow-xs dark:shadow-none">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="size-4" />
            </span>
            <div>
              <div className="text-sm font-black text-gray-900 dark:text-white">±5% Impedance</div>
              <div className="text-[10px] text-gray-500 dark:text-slate-400">Polar Si9000 Verified</div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-900/50 p-3.5 flex items-center gap-3 shadow-xs dark:shadow-none">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <Zap className="size-4" />
            </span>
            <div>
              <div className="text-sm font-black text-gray-900 dark:text-white">24H Quick Turn</div>
              <div className="text-[10px] text-gray-500 dark:text-slate-400">Rapid Prototype Dispatch</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
