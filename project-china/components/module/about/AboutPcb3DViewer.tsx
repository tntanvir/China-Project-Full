"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Cpu,
  FlipHorizontal2,
  Maximize2,
  Minimize2,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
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

export interface SolderColor {
  id: string;
  name: string;
  hex: string;
  threeColor: number;
}

const COLOR_PRESETS: SolderColor[] = [
  { id: "green", name: "Emerald", hex: "#0a5c36", threeColor: 0x0a5c36 },
  { id: "black", name: "Obsidian", hex: "#16181d", threeColor: 0x16181d },
  { id: "blue", name: "Cobalt", hex: "#0e4b82", threeColor: 0x0e4b82 },
  { id: "purple", name: "Purple", hex: "#4a1c6d", threeColor: 0x4a1c6d },
  { id: "white", name: "White", hex: "#e5e7eb", threeColor: 0xe5e7eb },
];

const PCB_W = 8.8;
const PCB_H = 0.22;
const PCB_D = 5.8;
const HOLE_INSET = 0.48;
const HOLE_RADIUS = 0.2;

export default function AboutPcb3DViewer({
  className = "",
  initialColor = "green",
}: {
  className?: string;
  initialColor?: string;
}) {
  const { locale } = useLanguage();
  const isZh = locale === "zh";

  const mountRef = useRef<HTMLDivElement>(null);
  const [currentColor, setCurrentColor] = useState(initialColor);
  const [mode, setMode] = useState<"normal" | "bare" | "xray">("normal");
  const [isRotating, setIsRotating] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // References for Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const pcbGroupRef = useRef<THREE.Group | null>(null);
  const topMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const bottomMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const edgeMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const metalDetailMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const textureSetRef = useRef<BarePcbTextureSet | null>(null);
  const envRef = useRef<StudioEnvironmentHandle | null>(null);
  const shadowRef = useRef<{ mesh: THREE.Mesh; dispose: () => void } | null>(null);

  // Ref mirror to prevent stale closure inside animation loop
  const isRotatingRef = useRef(isRotating);
  useEffect(() => {
    isRotatingRef.current = isRotating;
  }, [isRotating]);

  // Smooth damped orbit & zoom refs
  const isDraggingRef = useRef(false);
  const prevMouseRef = useRef({ x: 0, y: 0 });
  const rotTargetRef = useRef({ x: 0.5, y: -0.4 });
  const currentRotRef = useRef({ x: 0.5, y: -0.4 });
  const zoomTargetRef = useRef(12.2);
  const currentZoomRef = useRef(12.2);

  const activeColor =
    COLOR_PRESETS.find((c) => c.id === currentColor) || COLOR_PRESETS[0];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, currentZoomRef.current);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.replaceChildren(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Studio Environment Reflections
    const env = createStudioEnvironment(renderer, true);
    envRef.current = env;
    scene.environment = env.envMap;

    // 5. Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.7);
    keyLight.position.set(8, 12, 10);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    fillLight.position.set(-10, -4, 8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 1.25);
    rimLight.position.set(0, 9, -12);
    scene.add(rimLight);

    // Floating studio contact shadow
    const shadow = createContactShadowMesh(11.5, 8.0, true);
    shadow.mesh.position.set(0, -2.5, 0);
    scene.add(shadow.mesh);
    shadowRef.current = shadow;

    // 6. Main Bare PCB Group (ZERO mounted electronic components)
    const pcbGroup = new THREE.Group();
    pcbGroupRef.current = pcbGroup;
    scene.add(pcbGroup);

    const textures = createBarePcbTextureSet({
      solderMaskHex: activeColor.hex,
      solderMaskId: activeColor.id,
      isMatte: activeColor.id === "black",
      mode,
      surfaceFinish: "enig",
      silkscreen: "White",
      material: "FR-4",
      layers: 6,
      edgeConnector: true,
      edgeConnectorSide: "bottom",
      headerText: "FT PCB • PRECISION MANUFACTURING",
      subText: "IATF 16949 / ISO 9001 / IPC-A-600 CLASS 3",
      specText: "2L-32L MULTI-LAYER PRECISION CORE • 100K M²/MO",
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
      clearcoat: activeColor.id === "black" ? 0.12 : 0.62,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.25,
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
      clearcoat: activeColor.id === "black" ? 0.12 : 0.56,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.25,
    });
    bottomMatRef.current = bottomMat;

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.edgeMap,
      roughness: 0.5,
      metalness: 0.28,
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
    pcbGroup.add(boardMesh);

    // Physical Bare-PCB Metallic Features (plated corner barrels + bottom gold edge fingers)
    const metalDetailMat = new THREE.MeshStandardMaterial({
      color: getFinishMetalHex("enig"),
      metalness: 0.96,
      roughness: 0.14,
      side: THREE.DoubleSide,
    });
    metalDetailMatRef.current = metalDetailMat;

    const barrels = createCornerPlatedBarrels(
      PCB_W,
      PCB_H,
      PCB_D,
      HOLE_INSET,
      HOLE_INSET,
      HOLE_RADIUS,
      metalDetailMat
    );
    pcbGroup.add(barrels);

    const goldFingers = createGoldFingersGroup(PCB_W, PCB_H, PCB_D, "bottom", metalDetailMat);
    pcbGroup.add(goldFingers);

    // 7. Smooth Damped Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (isRotatingRef.current && !isDraggingRef.current) {
        rotTargetRef.current.y += delta * 0.42;
      }

      currentRotRef.current.x += (rotTargetRef.current.x - currentRotRef.current.x) * 0.08;
      currentRotRef.current.y += (rotTargetRef.current.y - currentRotRef.current.y) * 0.08;
      currentZoomRef.current += (zoomTargetRef.current - currentZoomRef.current) * 0.1;

      if (pcbGroupRef.current) {
        pcbGroupRef.current.rotation.x = currentRotRef.current.x;
        pcbGroupRef.current.rotation.y = currentRotRef.current.y;
        pcbGroupRef.current.position.y = Math.sin(elapsed * 1.35) * 0.08;
      }

      if (cameraRef.current) {
        cameraRef.current.position.z = currentZoomRef.current;
      }

      renderer.render(scene, camera);
    };
    animate();

    // 8. Resize Listener
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      disposeGroupResources(pcbGroup);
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

  // Re-trigger resize when toggling fullscreen
  useEffect(() => {
    const timer = setTimeout(() => {
      const container = mountRef.current;
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    }, 60);
    return () => clearTimeout(timer);
  }, [isFullscreen]);

  // Update PBR textures when color or mode changes
  useEffect(() => {
    if (!topMatRef.current || !bottomMatRef.current || !edgeMatRef.current) return;

    const prevTextures = textureSetRef.current;
    const nextTextures = createBarePcbTextureSet({
      solderMaskHex: activeColor.hex,
      solderMaskId: activeColor.id,
      isMatte: activeColor.id === "black",
      mode,
      surfaceFinish: "enig",
      silkscreen: "White",
      material: "FR-4",
      layers: 6,
      edgeConnector: true,
      edgeConnectorSide: "bottom",
      headerText: "FT PCB • PRECISION MANUFACTURING",
      subText: "IATF 16949 / ISO 9001 / IPC-A-600 CLASS 3",
      specText: "2L-32L MULTI-LAYER PRECISION CORE • 100K M²/MO",
      holeInsetRatioX: HOLE_INSET / PCB_W,
      holeInsetRatioZ: HOLE_INSET / PCB_D,
      holeRadiusRatio: HOLE_RADIUS / PCB_W,
    });
    textureSetRef.current = nextTextures;

    const isXRay = mode === "xray";
    const isBare = mode === "bare";

    const applyFace = (mat: THREE.MeshPhysicalMaterial, isTop: boolean) => {
      mat.map = isTop ? nextTextures.topMap : nextTextures.bottomMap;
      mat.metalnessMap = isTop ? nextTextures.topMetalnessMap : nextTextures.bottomMetalnessMap;
      mat.roughnessMap = isTop ? nextTextures.topRoughnessMap : nextTextures.bottomRoughnessMap;
      mat.bumpMap = isTop ? nextTextures.topBumpMap : nextTextures.bottomBumpMap;
      mat.bumpScale = isBare ? 0.038 : 0.032;
      mat.transparent = isXRay;
      mat.opacity = isXRay ? 0.85 : 1.0;
      mat.clearcoat = isXRay ? 0.25 : isBare ? 0.08 : activeColor.id === "black" ? 0.12 : 0.62;
      mat.clearcoatRoughness = isBare ? 0.45 : activeColor.id === "black" ? 0.45 : 0.14;
      mat.needsUpdate = true;
    };

    applyFace(topMatRef.current, true);
    applyFace(bottomMatRef.current, false);

    edgeMatRef.current.map = nextTextures.edgeMap;
    edgeMatRef.current.roughness = isXRay ? 0.25 : 0.5;
    edgeMatRef.current.needsUpdate = true;

    if (metalDetailMatRef.current) {
      metalDetailMatRef.current.color.setHex(isXRay ? 0x00f0ff : getFinishMetalHex("enig"));
      metalDetailMatRef.current.needsUpdate = true;
    }

    prevTextures?.dispose();
  }, [activeColor, mode]);

  // Pointer drag handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    prevMouseRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - prevMouseRef.current.x;
    const deltaY = e.clientY - prevMouseRef.current.y;
    rotTargetRef.current.y += deltaX * 0.008;
    rotTargetRef.current.x = Math.max(-3.14, Math.min(3.14, rotTargetRef.current.x + deltaY * 0.008));
    prevMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    zoomTargetRef.current = Math.max(7.2, Math.min(20, zoomTargetRef.current + e.deltaY * 0.008));
  };

  const handleZoom = (direction: "in" | "out") => {
    const delta = direction === "in" ? -1.5 : 1.5;
    zoomTargetRef.current = Math.max(7.2, Math.min(20, zoomTargetRef.current + delta));
  };

  const handleFlip = () => {
    setIsFlipped((prev) => {
      const next = !prev;
      rotTargetRef.current.x = next ? -2.62 : 0.5;
      return next;
    });
  };

  return (
    <div
      className={`relative rounded-3xl border border-gray-200 dark:border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 shadow-2xl overflow-hidden select-none ${
        isFullscreen
          ? "fixed inset-0 z-50 rounded-none border-none"
          : "min-h-[460px] sm:min-h-[520px]"
      } ${className}`}
    >
      {/* 3D Canvas Mount Point */}
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Top HUD Header */}
      <div className="absolute top-2.5 sm:top-4 left-2.5 sm:left-4 right-2.5 sm:right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="rounded-xl sm:rounded-2xl bg-black/60 backdrop-blur-md px-2.5 sm:px-3.5 py-1 sm:py-1.5 border border-white/10 text-white flex items-center gap-1.5 sm:gap-2 shadow-lg">
            <Cpu className="size-3.5 sm:size-4 text-emerald-400 shrink-0" />
            <span className="text-[11px] sm:text-xs font-black tracking-wide truncate">
              {isZh ? "FT PCB 3D 交互式检测系统" : "FT PCB 3D Interactive Core"}
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-1.5 sm:px-2 py-0.2 rounded border border-emerald-800 shrink-0">
              WebGL PBR
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto">
          {/* Flip Top/Bottom */}
          <button
            type="button"
            onClick={handleFlip}
            title={isZh ? "翻转正反面" : isFlipped ? "Flip to Top Side" : "Flip to Bottom Side"}
            className="h-7 sm:h-8 px-2 rounded-lg sm:rounded-xl bg-black/60 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 flex items-center gap-1 text-[10px] font-bold backdrop-blur-md transition cursor-pointer"
          >
            <FlipHorizontal2 className="size-3 sm:size-3.5" />
            <span className="hidden sm:inline">{isFlipped ? (isZh ? "背面" : "Bottom") : isZh ? "正面" : "Top"}</span>
          </button>

          {/* Rotation Toggle */}
          <button
            type="button"
            onClick={() => setIsRotating((prev) => !prev)}
            title={
              isZh
                ? isRotating
                  ? "暂停自动旋转"
                  : "开启自动旋转"
                : isRotating
                ? "Pause Auto-Rotate"
                : "Start Auto-Rotate"
            }
            className={`size-7 sm:size-8 rounded-lg sm:rounded-xl flex items-center justify-center border text-xs transition cursor-pointer backdrop-blur-md ${
              isRotating
                ? "bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/30"
                : "bg-black/60 text-slate-300 border-white/10 hover:text-white"
            }`}
          >
            <RotateCw className="size-3 sm:size-3.5" />
          </button>

          {/* Zoom Buttons */}
          <button
            type="button"
            onClick={() => handleZoom("in")}
            title={isZh ? "放大视图" : "Zoom In"}
            className="size-7 sm:size-8 rounded-lg sm:rounded-xl bg-black/60 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 flex items-center justify-center backdrop-blur-md transition cursor-pointer"
          >
            <ZoomIn className="size-3 sm:size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom("out")}
            title={isZh ? "缩小视图" : "Zoom Out"}
            className="size-7 sm:size-8 rounded-lg sm:rounded-xl bg-black/60 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 flex items-center justify-center backdrop-blur-md transition cursor-pointer"
          >
            <ZoomOut className="size-3 sm:size-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            title={
              isZh
                ? isFullscreen
                  ? "退出全屏"
                  : "全屏沉浸浏览"
                : isFullscreen
                ? "Exit Fullscreen"
                : "Fullscreen 3D Viewer"
            }
            className="size-7 sm:size-8 rounded-lg sm:rounded-xl bg-black/60 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 flex items-center justify-center backdrop-blur-md transition cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="size-3 sm:size-3.5" /> : <Maximize2 className="size-3 sm:size-3.5" />}
          </button>
        </div>
      </div>

      {/* Bottom Controls Bar: Inspection Mode & Solder Mask Color */}
      <div className="absolute bottom-2.5 sm:bottom-4 left-2.5 sm:left-4 right-2.5 sm:right-4 z-20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pointer-events-none">
        {/* Inspection Mode Switcher */}
        <div className="flex items-center gap-1 bg-black/70 backdrop-blur-md p-1 rounded-xl sm:rounded-2xl border border-white/10 shadow-lg pointer-events-auto overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setMode("normal")}
            className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10.5px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${
              mode === "normal"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {isZh ? "成品裸板" : "Finished PCB"}
          </button>
          <button
            type="button"
            onClick={() => setMode("bare")}
            className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10.5px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${
              mode === "bare"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {isZh ? "裸板铜箔" : "Raw Copper"}
          </button>
          <button
            type="button"
            onClick={() => setMode("xray")}
            className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10.5px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${
              mode === "xray"
                ? "bg-cyan-600 text-white shadow-xs"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {isZh ? "X射线透视" : "X-Ray Layers"}
          </button>
        </div>

        {/* Color Palette Switcher */}
        <div className="flex items-center self-start sm:self-auto gap-1 sm:gap-1.5 bg-black/70 backdrop-blur-md p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border border-white/10 shadow-lg pointer-events-auto">
          {COLOR_PRESETS.map((color) => {
            const isSelected = color.id === currentColor;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => setCurrentColor(color.id)}
                title={`${color.name} Finish`}
                className={`size-6 rounded-full border-2 transition-all cursor-pointer relative ${
                  isSelected
                    ? "border-white scale-110 shadow-md ring-2 ring-emerald-500/50"
                    : "border-transparent opacity-70 hover:opacity-100 hover:scale-105"
                }`}
                style={{ backgroundColor: color.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Drag & Rotate Prompt Hint */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <span className="text-[10px] font-mono text-slate-400 bg-black/60 px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-xs whitespace-nowrap">
          {isZh
            ? "按住鼠标左键拖拽旋转 3D 板 • 滚轮缩放"
            : "Click & Drag to rotate 3D board • Scroll to zoom"}
        </span>
      </div>
    </div>
  );
}
