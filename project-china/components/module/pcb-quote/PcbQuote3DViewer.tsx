"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";
import {
  Box,
  Check,
  Compass,
  Expand,
  Eye,
  FlipHorizontal2,
  Layers3,
  Maximize2,
  RotateCcw,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";
import {
  BarePcbTextureSet,
  PcbSilkscreenColor,
  StudioEnvironmentHandle,
  createBarePcbTextureSet,
  createCastellatedEdgesGroup,
  createContactShadowMesh,
  createCornerPlatedBarrels,
  createExplodedStackupGroup,
  createGoldFingersGroup,
  createRoundedPcbGeometry,
  createStudioEnvironment,
  disposeGroupResources,
  getFinishMetalHex,
  normalizeSurfaceFinish,
} from "@/lib/pcb-3d-engine";

export interface PcbQuote3DViewerProps {
  length: string;
  width: string;
  thickness: string;
  layers: string;
  solderMask: string;
  silkscreen: string;
  surfaceFinish: string;
  material: string;
  edgeConnector?: string;
  castellatedHoles?: string;
  finishedCopper?: string;
  viaProcess?: string;
  boardType?: string;
  className?: string;
}

// Master Color definitions matching the Quote form options exactly
export const SOLDER_MASK_PALETTE: Record<
  string,
  {
    bgHex: string;
    threeHex: number;
    traceColor: string;
    reliefColor: string;
    label: string;
    isMatte?: boolean;
    isBare?: boolean;
  }
> = {
  Green: {
    bgHex: "#137536",
    threeHex: 0x137536,
    traceColor: "rgba(34, 197, 94, 0.45)",
    reliefColor: "rgba(10, 77, 34, 0.6)",
    label: "Classic Green",
  },
  Red: {
    bgHex: "#b91c1c",
    threeHex: 0xb91c1c,
    traceColor: "rgba(252, 165, 165, 0.4)",
    reliefColor: "rgba(127, 29, 29, 0.65)",
    label: "Crimson Red",
  },
  Yellow: {
    bgHex: "#ca8a04",
    threeHex: 0xca8a04,
    traceColor: "rgba(254, 240, 138, 0.45)",
    reliefColor: "rgba(133, 77, 14, 0.6)",
    label: "Signal Yellow",
  },
  Blue: {
    bgHex: "#1d4ed8",
    threeHex: 0x1d4ed8,
    traceColor: "rgba(147, 197, 253, 0.45)",
    reliefColor: "rgba(30, 58, 138, 0.65)",
    label: "Cobalt Blue",
  },
  White: {
    bgHex: "#f8fafc",
    threeHex: 0xf8fafc,
    traceColor: "rgba(148, 163, 184, 0.4)",
    reliefColor: "rgba(203, 213, 225, 0.6)",
    label: "Silk White",
  },
  Black: {
    bgHex: "#18181b",
    threeHex: 0x18181b,
    traceColor: "rgba(82, 82, 91, 0.55)",
    reliefColor: "rgba(39, 39, 42, 0.7)",
    label: "Obsidian Black",
  },
  Purple: {
    bgHex: "#7e22ce",
    threeHex: 0x7e22ce,
    traceColor: "rgba(216, 180, 254, 0.45)",
    reliefColor: "rgba(88, 28, 135, 0.65)",
    label: "Velvet Purple",
  },
  "Matte Black": {
    bgHex: "#09090b",
    threeHex: 0x09090b,
    traceColor: "rgba(63, 63, 70, 0.55)",
    reliefColor: "rgba(24, 24, 27, 0.7)",
    isMatte: true,
    label: "Matte Black",
  },
  "Matte Green": {
    bgHex: "#14532d",
    threeHex: 0x14532d,
    traceColor: "rgba(34, 197, 94, 0.4)",
    reliefColor: "rgba(20, 83, 45, 0.7)",
    isMatte: true,
    label: "Matte Green",
  },
  None: {
    bgHex: "#9c6832",
    threeHex: 0x9c6832,
    traceColor: "rgba(217, 119, 6, 0.8)",
    reliefColor: "rgba(180, 83, 9, 0.9)",
    isBare: true,
    label: "Bare FR-4",
  },
};

function normalizeSilkscreen(val: string): PcbSilkscreenColor {
  if (val === "Black" || val === "Yellow" || val === "None") return val;
  return "White";
}

export default function PcbQuote3DViewer({
  length,
  width,
  thickness,
  layers,
  solderMask,
  silkscreen,
  surfaceFinish,
  material,
  edgeConnector = "No",
  castellatedHoles = "No",
  finishedCopper = "1oz Cu",
  viaProcess = "Tenting vias",
  className = "",
}: PcbQuote3DViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const fullscreenMountRef = useRef<HTMLDivElement>(null);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const boardGroupRef = useRef<THREE.Group | null>(null);
  const boardMeshRef = useRef<THREE.Mesh | null>(null);
  const detailGroupRef = useRef<THREE.Group | null>(null);
  const stackupGroupRef = useRef<THREE.Group | null>(null);
  const animFrameId = useRef<number | null>(null);

  // PBR Materials & Resources
  const topMaterialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const bottomMaterialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const edgeMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const metalDetailMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const textureSetRef = useRef<BarePcbTextureSet | null>(null);
  const envRef = useRef<StudioEnvironmentHandle | null>(null);
  const shadowRef = useRef<{ mesh: THREE.Mesh; dispose: () => void } | null>(null);

  // Lights References
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const fillLightRef = useRef<THREE.DirectionalLight | null>(null);

  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  // Interactive controls
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isXRay, setIsXRay] = useState(false);
  const [isExploded, setIsExploded] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<"iso" | "top" | "bottom" | "side">("iso");
  const [syncedBadgeText, setSyncedBadgeText] = useState<string | null>(null);

  // Ref mirror to avoid stale closure inside requestAnimationFrame
  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  // Parsed Numerical Inputs
  const lengthNum = Math.max(10, Math.min(600, parseFloat(length) || 100));
  const widthNum = Math.max(10, Math.min(600, parseFloat(width) || 100));
  const thicknessNum = Math.max(0.4, Math.min(3.2, parseFloat(thickness) || 1.6));
  const layerCount = Math.max(1, parseInt(layers) || 2);
  const finishId = normalizeSurfaceFinish(surfaceFinish);
  const hasEdgeFingers = edgeConnector === "Yes" || surfaceFinish.includes("Hard Gold");
  const hasCastellated = castellatedHoles === "Yes";

  // Dynamic 3D Dimensions
  const aspectRatio = lengthNum / widthNum;
  const baseScale = Math.min(1.35, Math.max(0.72, Math.sqrt((lengthNum * widthNum) / 10000)));
  const dimX = Math.min(13.0, Math.max(4.8, 8.5 * Math.sqrt(aspectRatio) * baseScale * 0.85));
  const dimZ = Math.min(10.0, Math.max(3.8, (6.0 / Math.sqrt(aspectRatio)) * baseScale * 0.85));
  const dimY = Math.max(0.08, Math.min(0.65, (thicknessNum / 1.6) * 0.28));

  const holeInsetX = Math.max(0.28, dimX * 0.055);
  const holeInsetZ = Math.max(0.28, dimZ * 0.082);
  const holeRadius = Math.max(0.11, Math.min(0.24, dimX * 0.022));

  // Inertia Drag & Camera State
  const isDragging = useRef(false);
  const prevPointer = useRef({ x: 0, y: 0 });
  const rotTarget = useRef({ x: 0.55, y: -0.45 });
  const currentRot = useRef({ x: 0.55, y: -0.45 });
  const zoomTarget = useRef(13.8);
  const currentZoom = useRef(13.8);

  // Preset Camera Angles
  const setCameraView = (view: "iso" | "top" | "bottom" | "side") => {
    setCameraPreset(view);
    if (view === "iso") {
      rotTarget.current = { x: 0.55, y: -0.45 };
      zoomTarget.current = isExpanded ? 15.2 : 13.8;
      setIsFlipped(false);
    } else if (view === "top") {
      rotTarget.current = { x: 1.56, y: 0.0 };
      zoomTarget.current = isExpanded ? 14.0 : 12.6;
      setIsFlipped(false);
    } else if (view === "bottom") {
      rotTarget.current = { x: -1.56, y: 0.0 };
      zoomTarget.current = isExpanded ? 14.0 : 12.6;
      setIsFlipped(true);
    } else if (view === "side") {
      rotTarget.current = { x: 0.08, y: -Math.PI / 2 };
      zoomTarget.current = isExpanded ? 13.0 : 11.5;
      setIsFlipped(false);
    }
  };

  // Flip 180° Top / Bottom Side
  const handleFlip = () => {
    setIsFlipped((prev) => {
      const next = !prev;
      rotTarget.current.x = next ? -2.6 : 0.55;
      return next;
    });
  };

  // Reset 3D Angle
  const handleResetAngle = () => {
    setCameraView("iso");
  };

  // Keyboard shortcut: Escape exits fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isExpanded) {
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded]);

  // 1. Initialize Three.js Scene & Pure Bare PCB Model
  useEffect(() => {
    const targetMount = isExpanded ? fullscreenMountRef.current : mountRef.current;
    if (!targetMount) return;

    const w = targetMount.clientWidth || (isExpanded ? window.innerWidth : 360);
    const h = targetMount.clientHeight || (isExpanded ? window.innerHeight : 260);
    const useDarkEnv = isDark || isExpanded;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(0, 0, currentZoom.current);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;

    targetMount.replaceChildren(renderer.domElement);

    // Studio PMREM Environment Reflections
    const env = createStudioEnvironment(renderer, useDarkEnv);
    envRef.current = env;
    scene.environment = env.envMap;

    // Studio Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, useDarkEnv ? 0.48 : 0.6);
    ambientLightRef.current = ambientLight;
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, useDarkEnv ? 1.75 : 1.9);
    keyLight.position.set(10, 15, 12);
    keyLightRef.current = keyLight;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.9);
    fillLight.position.set(-12, -7, 10);
    fillLightRef.current = fillLight;
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(useDarkEnv ? 0x34d399 : 0x10b981, useDarkEnv ? 1.35 : 1.0);
    rimLight.position.set(0, 12, -13);
    rimLightRef.current = rimLight;
    scene.add(rimLight);

    // Subtle floating contact shadow
    const shadow = createContactShadowMesh(11.5, 8.5, useDarkEnv);
    shadow.mesh.position.set(0, -2.5, 0);
    scene.add(shadow.mesh);
    shadowRef.current = shadow;

    // Master Bare Board Group (ZERO mounted electronic components)
    const boardGroup = new THREE.Group();
    boardGroupRef.current = boardGroup;
    scene.add(boardGroup);

    const maskCfg = SOLDER_MASK_PALETTE[solderMask] || SOLDER_MASK_PALETTE.Green;

    const initialTextures = createBarePcbTextureSet({
      solderMaskHex: maskCfg.bgHex,
      solderMaskId: solderMask,
      isMatte: maskCfg.isMatte,
      mode: isXRay ? "xray" : maskCfg.isBare ? "bare" : "normal",
      surfaceFinish: finishId,
      silkscreen: normalizeSilkscreen(silkscreen),
      material,
      layers: layerCount,
      edgeConnector: hasEdgeFingers,
      edgeConnectorSide: "bottom",
      castellatedHoles: hasCastellated,
      headerText: "FEITIAN ELECTRONIC TECH",
      subText: `JOB: FT-${lengthNum}x${widthNum} • ${layers} • ${material}`,
      specText: `${lengthNum}x${widthNum}x${thicknessNum}mm | ${surfaceFinish} | MASK: ${solderMask}`,
      holeInsetRatioX: holeInsetX / dimX,
      holeInsetRatioZ: holeInsetZ / dimZ,
      holeRadiusRatio: holeRadius / dimX,
    });
    textureSetRef.current = initialTextures;

    const topMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: initialTextures.topMap,
      metalnessMap: initialTextures.topMetalnessMap,
      roughnessMap: initialTextures.topRoughnessMap,
      bumpMap: initialTextures.topBumpMap,
      bumpScale: 0.032,
      metalness: 1.0,
      roughness: 1.0,
      clearcoat: maskCfg.isMatte ? 0.1 : 0.62,
      clearcoatRoughness: maskCfg.isMatte ? 0.45 : 0.14,
      envMapIntensity: useDarkEnv ? 1.25 : 1.05,
    });
    topMaterialRef.current = topMat;

    const bottomMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: initialTextures.bottomMap,
      metalnessMap: initialTextures.bottomMetalnessMap,
      roughnessMap: initialTextures.bottomRoughnessMap,
      bumpMap: initialTextures.bottomBumpMap,
      bumpScale: 0.028,
      metalness: 1.0,
      roughness: 1.0,
      clearcoat: material === "Aluminum" || material === "Copper Base" ? 0.25 : maskCfg.isMatte ? 0.1 : 0.56,
      clearcoatRoughness: maskCfg.isMatte ? 0.45 : 0.16,
      envMapIntensity: useDarkEnv ? 1.25 : 1.05,
    });
    bottomMaterialRef.current = bottomMat;

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: initialTextures.edgeMap,
      roughness: 0.52,
      metalness: 0.28,
    });
    edgeMaterialRef.current = edgeMat;

    const metalDetailMat = new THREE.MeshStandardMaterial({
      color: isXRay ? 0x00f0ff : getFinishMetalHex(finishId),
      metalness: 0.96,
      roughness: finishId === "enig" || finishId === "hard_gold" ? 0.14 : 0.24,
      side: THREE.DoubleSide,
    });
    metalDetailMatRef.current = metalDetailMat;

    // CNC-rounded board mesh with real drilled mounting holes
    const boardGeo = createRoundedPcbGeometry(dimX, dimY, dimZ, holeInsetX, holeInsetZ, holeRadius);
    const boardMesh = new THREE.Mesh(boardGeo, [topMat, bottomMat, edgeMat]);
    boardMesh.visible = !isExploded;
    boardMeshRef.current = boardMesh;
    boardGroup.add(boardMesh);

    // Physical bare-PCB metallic details group (corner plated barrels, optional gold fingers & castellations)
    const detailGroup = new THREE.Group();
    detailGroup.name = "bareMetalDetailsGroup";
    detailGroup.visible = !isExploded;
    detailGroup.add(
      createCornerPlatedBarrels(dimX, dimY, dimZ, holeInsetX, holeInsetZ, holeRadius, metalDetailMat)
    );
    if (hasEdgeFingers) {
      detailGroup.add(createGoldFingersGroup(dimX, dimY, dimZ, "bottom", metalDetailMat));
    }
    if (hasCastellated) {
      detailGroup.add(createCastellatedEdgesGroup(dimX, dimY, dimZ, metalDetailMat));
    }
    detailGroupRef.current = detailGroup;
    boardGroup.add(detailGroup);

    // Exploded bare-PCB multi-layer stackup group
    const stackupGroup = createExplodedStackupGroup(
      dimX,
      dimZ,
      layerCount,
      maskCfg.bgHex,
      finishId,
      material
    );
    stackupGroup.visible = isExploded;
    stackupGroupRef.current = stackupGroup;
    boardGroup.add(stackupGroup);

    // Animation Loop
    const clock = new THREE.Clock();
    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (autoRotateRef.current && !isDragging.current) {
        rotTarget.current.y += delta * 0.4;
      }

      currentRot.current.x += (rotTarget.current.x - currentRot.current.x) * 0.09;
      currentRot.current.y += (rotTarget.current.y - currentRot.current.y) * 0.09;
      currentZoom.current += (zoomTarget.current - currentZoom.current) * 0.1;

      if (boardGroupRef.current) {
        boardGroupRef.current.rotation.x = currentRot.current.x;
        boardGroupRef.current.rotation.y = currentRot.current.y;
        boardGroupRef.current.position.y = Math.sin(elapsed * 1.4) * 0.07;
      }

      if (cameraRef.current) {
        cameraRef.current.position.z = currentZoom.current;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      const mount = isExpanded ? fullscreenMountRef.current : mountRef.current;
      if (!mount || !rendererRef.current || !cameraRef.current) return;
      const newW = mount.clientWidth;
      const newH = mount.clientHeight;
      if (!newW || !newH) return;
      cameraRef.current.aspect = newW / newH;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newW, newH);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener("resize", handleResize);
      disposeGroupResources(detailGroupRef.current);
      disposeGroupResources(stackupGroupRef.current);
      boardMeshRef.current?.geometry.dispose();
      textureSetRef.current?.dispose();
      envRef.current?.dispose();
      shadowRef.current?.dispose();
      topMat.dispose();
      bottomMat.dispose();
      edgeMat.dispose();
      metalDetailMat.dispose();
      renderer.dispose();
    };
  }, [isExpanded]);

  // 2. LIVE REACTIVE CONFIGURATION UPDATER
  useEffect(() => {
    if (
      !boardMeshRef.current ||
      !boardGroupRef.current ||
      !topMaterialRef.current ||
      !bottomMaterialRef.current ||
      !edgeMaterialRef.current ||
      !metalDetailMatRef.current
    ) {
      return;
    }

    setSyncedBadgeText(`${solderMask} • ${thicknessNum}mm • ${layers}`);
    const timer = setTimeout(() => setSyncedBadgeText(null), 1800);

    const maskCfg = SOLDER_MASK_PALETTE[solderMask] || SOLDER_MASK_PALETTE.Green;

    // A. Regenerate synchronized PBR textures
    const prevTextures = textureSetRef.current;
    const nextTextures = createBarePcbTextureSet({
      solderMaskHex: maskCfg.bgHex,
      solderMaskId: solderMask,
      isMatte: maskCfg.isMatte,
      mode: isXRay ? "xray" : maskCfg.isBare ? "bare" : "normal",
      surfaceFinish: finishId,
      silkscreen: normalizeSilkscreen(silkscreen),
      material,
      layers: layerCount,
      edgeConnector: hasEdgeFingers,
      edgeConnectorSide: "bottom",
      castellatedHoles: hasCastellated,
      headerText: "FEITIAN ELECTRONIC TECH",
      subText: `JOB: FT-${lengthNum}x${widthNum} • ${layers} • ${material}`,
      specText: `${lengthNum}x${widthNum}x${thicknessNum}mm | ${surfaceFinish} | MASK: ${solderMask}`,
      holeInsetRatioX: holeInsetX / dimX,
      holeInsetRatioZ: holeInsetZ / dimZ,
      holeRadiusRatio: holeRadius / dimX,
    });
    textureSetRef.current = nextTextures;

    // B. Update PBR face materials
    const applyFace = (mat: THREE.MeshPhysicalMaterial, isTop: boolean) => {
      mat.map = isTop ? nextTextures.topMap : nextTextures.bottomMap;
      mat.metalnessMap = isTop ? nextTextures.topMetalnessMap : nextTextures.bottomMetalnessMap;
      mat.roughnessMap = isTop ? nextTextures.topRoughnessMap : nextTextures.bottomRoughnessMap;
      mat.bumpMap = isTop ? nextTextures.topBumpMap : nextTextures.bottomBumpMap;
      mat.bumpScale = maskCfg.isBare ? 0.038 : 0.032;
      mat.transparent = isXRay;
      mat.opacity = isXRay ? 0.85 : 1.0;
      mat.clearcoat = isXRay
        ? 0.25
        : maskCfg.isBare
        ? 0.08
        : maskCfg.isMatte
        ? 0.1
        : isTop
        ? 0.62
        : 0.56;
      mat.clearcoatRoughness = maskCfg.isMatte ? 0.45 : 0.14;
      mat.needsUpdate = true;
    };

    applyFace(topMaterialRef.current, true);
    applyFace(bottomMaterialRef.current, false);

    edgeMaterialRef.current.map = nextTextures.edgeMap;
    edgeMaterialRef.current.roughness = isXRay ? 0.25 : 0.52;
    edgeMaterialRef.current.needsUpdate = true;

    metalDetailMatRef.current.color.setHex(isXRay ? 0x00f0ff : getFinishMetalHex(finishId));
    metalDetailMatRef.current.roughness = finishId === "enig" || finishId === "hard_gold" ? 0.14 : 0.24;
    metalDetailMatRef.current.needsUpdate = true;

    prevTextures?.dispose();

    // C. Rebuild rounded board geometry with live scaled dimensions
    boardMeshRef.current.geometry.dispose();
    boardMeshRef.current.geometry = createRoundedPcbGeometry(
      dimX,
      dimY,
      dimZ,
      holeInsetX,
      holeInsetZ,
      holeRadius
    );
    boardMeshRef.current.visible = !isExploded;

    // D. Rebuild physical bare-PCB metallic details (plated barrels, gold fingers, castellations)
    if (detailGroupRef.current) {
      boardGroupRef.current.remove(detailGroupRef.current);
      disposeGroupResources(detailGroupRef.current);
    }
    const nextDetailGroup = new THREE.Group();
    nextDetailGroup.name = "bareMetalDetailsGroup";
    nextDetailGroup.visible = !isExploded;
    nextDetailGroup.add(
      createCornerPlatedBarrels(dimX, dimY, dimZ, holeInsetX, holeInsetZ, holeRadius, metalDetailMatRef.current)
    );
    if (hasEdgeFingers) {
      nextDetailGroup.add(createGoldFingersGroup(dimX, dimY, dimZ, "bottom", metalDetailMatRef.current));
    }
    if (hasCastellated) {
      nextDetailGroup.add(createCastellatedEdgesGroup(dimX, dimY, dimZ, metalDetailMatRef.current));
    }
    detailGroupRef.current = nextDetailGroup;
    boardGroupRef.current.add(nextDetailGroup);

    // E. Rebuild exploded bare-PCB multi-layer stackup group
    if (stackupGroupRef.current) {
      boardGroupRef.current.remove(stackupGroupRef.current);
      disposeGroupResources(stackupGroupRef.current);
    }
    const nextStackup = createExplodedStackupGroup(
      dimX,
      dimZ,
      layerCount,
      maskCfg.bgHex,
      finishId,
      material
    );
    nextStackup.visible = isExploded;
    stackupGroupRef.current = nextStackup;
    boardGroupRef.current.add(nextStackup);

    return () => clearTimeout(timer);
  }, [
    solderMask,
    silkscreen,
    surfaceFinish,
    finishId,
    layers,
    layerCount,
    material,
    lengthNum,
    widthNum,
    thicknessNum,
    hasEdgeFingers,
    hasCastellated,
    isXRay,
    isExploded,
    dimX,
    dimY,
    dimZ,
    holeInsetX,
    holeInsetZ,
    holeRadius,
    isExpanded,
  ]);

  // 3. Theme Light & Studio Environment Adjustment
  useEffect(() => {
    const useDarkEnv = isDark || isExpanded;
    if (!rendererRef.current || !sceneRef.current) return;

    const prevEnv = envRef.current;
    const nextEnv = createStudioEnvironment(rendererRef.current, useDarkEnv);
    envRef.current = nextEnv;
    sceneRef.current.environment = nextEnv.envMap;
    prevEnv?.dispose();

    const prevShadow = shadowRef.current;
    const nextShadow = createContactShadowMesh(11.5, 8.5, useDarkEnv);
    nextShadow.mesh.position.set(0, -2.5, 0);
    if (prevShadow) {
      sceneRef.current.remove(prevShadow.mesh);
      prevShadow.dispose();
    }
    sceneRef.current.add(nextShadow.mesh);
    shadowRef.current = nextShadow;

    if (
      ambientLightRef.current &&
      keyLightRef.current &&
      rimLightRef.current &&
      fillLightRef.current
    ) {
      ambientLightRef.current.intensity = useDarkEnv ? 0.48 : 0.6;
      keyLightRef.current.intensity = useDarkEnv ? 1.75 : 1.9;
      fillLightRef.current.intensity = 0.9;
      rimLightRef.current.intensity = useDarkEnv ? 1.35 : 1.0;
      rimLightRef.current.color.setHex(useDarkEnv ? 0x34d399 : 0x10b981);
    }

    if (topMaterialRef.current) {
      topMaterialRef.current.envMapIntensity = useDarkEnv ? 1.25 : 1.05;
      topMaterialRef.current.needsUpdate = true;
    }
    if (bottomMaterialRef.current) {
      bottomMaterialRef.current.envMapIntensity = useDarkEnv ? 1.25 : 1.05;
      bottomMaterialRef.current.needsUpdate = true;
    }
  }, [isDark, isExpanded]);

  // Touch & Mouse Drag handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDragging.current = true;
    prevPointer.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - prevPointer.current.x;
    const deltaY = e.clientY - prevPointer.current.y;

    rotTarget.current.y += deltaX * 0.008;
    rotTarget.current.x = Math.max(-3.14, Math.min(3.14, rotTarget.current.x + deltaY * 0.008));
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
    zoomTarget.current = Math.max(8.0, Math.min(24, zoomTarget.current + e.deltaY * 0.008));
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. NORMAL SIDEBAR / EMBEDDED CARD VIEW                                    */}
      {/* ========================================================================= */}
      <div
        className={`rounded-2xl border border-gray-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md overflow-hidden relative ${className}`}
      >
        {/* Header Strip */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 dark:border-slate-800 bg-gray-50/90 dark:bg-slate-900/80">
          <div className="flex items-center gap-1.5 min-w-0">
            <Box className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-black text-xs text-gray-900 dark:text-white truncate">
              Interactive 3D PCB
            </span>

            {syncedBadgeText ? (
              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider bg-emerald-500 text-white rounded-full px-1.5 py-0.5 animate-in zoom-in-50 duration-150 shrink-0">
                <Check className="size-2.5 stroke-[3]" />
                Synced
              </span>
            ) : (
              <span className="text-[10px] font-mono font-bold bg-emerald-100/70 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 rounded px-1.5 py-0.5 border border-emerald-200 dark:border-emerald-800 shrink-0">
                {layers}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              title={autoRotate ? "Pause Turntable" : "Play Turntable"}
              className={`flex size-6 items-center justify-center rounded-md text-xs transition cursor-pointer ${
                autoRotate
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "hover:bg-gray-200 dark:hover:bg-slate-800 text-gray-500 dark:text-slate-400"
              }`}
            >
              <RotateCw className="size-3" />
            </button>

            <button
              type="button"
              onClick={handleFlip}
              title={isFlipped ? "Flip to Top Side" : "Flip to Bottom Side"}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 hover:text-emerald-700 transition cursor-pointer"
            >
              <FlipHorizontal2 className="size-3" />
              <span>{isFlipped ? "Bottom" : "Top"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              title="Expand Fullscreen CAD Inspector"
              className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition active:scale-95 cursor-pointer"
            >
              <Maximize2 className="size-3 stroke-[2.5]" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        {/* Main 3D Canvas Viewport */}
        <div className="relative w-full h-[260px] sm:h-[280px] bg-gradient-to-b from-gray-50/80 via-slate-50/50 to-gray-100/90 dark:from-slate-950 dark:via-slate-900/90 dark:to-slate-950 overflow-hidden select-none">
          {/* Top Left Live Spec Badges */}
          <div className="absolute top-2 left-2 z-10 flex flex-wrap items-center gap-1 max-w-[70%] pointer-events-none">
            <span className="flex items-center gap-1 rounded-md bg-white/95 dark:bg-slate-900/90 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-bold text-gray-800 dark:text-slate-200 border border-gray-200/90 dark:border-slate-800 shadow-2xs">
              <span
                className="size-2 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                style={{ backgroundColor: SOLDER_MASK_PALETTE[solderMask]?.bgHex || "#15803d" }}
              />
              <span>{solderMask}</span>
            </span>

            <span className="rounded-md bg-white/95 dark:bg-slate-900/90 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 border border-gray-200/90 dark:border-slate-800 shadow-2xs">
              {lengthNum}×{widthNum}mm
            </span>

            <span className="rounded-md bg-white/95 dark:bg-slate-900/90 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-bold text-gray-600 dark:text-slate-300 border border-gray-200/90 dark:border-slate-800 shadow-2xs">
              {thicknessNum}mm
            </span>
          </div>

          {/* Top Right Aspect / Area HUD */}
          <div className="absolute top-2 right-2 z-10 pointer-events-none flex flex-col items-end gap-1">
            <span className="bg-white/90 dark:bg-slate-900/90 px-1.5 py-0.5 rounded font-mono text-[9px] text-gray-600 dark:text-slate-400 border border-gray-200/60 dark:border-slate-800/60 shadow-2xs">
              Aspect: {(lengthNum / widthNum).toFixed(2)}:1
            </span>
          </div>

          {/* Three.js Canvas Container */}
          <div
            ref={mountRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onWheel={handleWheel}
            className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
          />

          {/* Floating Expand Button in Viewport */}
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/85 hover:bg-slate-900 text-white text-[11px] font-bold backdrop-blur-md shadow-md border border-slate-700/60 transition active:scale-95 cursor-pointer"
          >
            <Expand className="size-3 text-emerald-400" />
            <span>Expand 3D</span>
          </button>

          {/* Bottom Left Specs Summary */}
          <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5 text-[9px] text-gray-500 dark:text-slate-400 pointer-events-none">
            <span className="flex items-center gap-1 bg-white/85 dark:bg-slate-900/85 px-1.5 py-0.5 rounded backdrop-blur-sm border border-gray-200/60 dark:border-slate-800/60 font-mono">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">{surfaceFinish}</span>
              {hasEdgeFingers && <span className="text-amber-500">• Gold Fingers</span>}
              {hasCastellated && <span className="text-emerald-500">• Castellated</span>}
            </span>
          </div>
        </div>

        {/* Sub-toolbar: X-Ray, Explode Layers, Reset */}
        <div className="px-3 py-2 border-t border-gray-100 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-900/70 flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsXRay((prev) => !prev)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                isXRay
                  ? "bg-cyan-600 text-white shadow-xs"
                  : "bg-gray-200/70 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-300"
              }`}
            >
              <Eye className="size-2.5" />
              <span>X-Ray</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExploded((prev) => !prev)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                isExploded
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-gray-200/70 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-300"
              }`}
            >
              <Layers3 className="size-2.5" />
              <span>Layers</span>
            </button>

            <button
              type="button"
              onClick={handleResetAngle}
              title="Reset 3D Angle"
              className="flex size-5.5 items-center justify-center rounded text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="size-2.5" />
            </button>
          </div>

          <div className="flex items-center gap-1 text-[10px] text-gray-500 dark:text-slate-400 font-medium pr-14 sm:pr-0">
            <Sparkles className="size-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">{material} CAM</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. DEDICATED FULLSCREEN CAD WORKSTATION MODAL                            */}
      {/* ========================================================================= */}
      {isExpanded && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white animate-in fade-in duration-200 select-none">
          {/* Workstation Top Navigation Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-md">
                  <Box className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-wide flex items-center gap-2">
                    <span>FEITIAN 3D CAM/CAD PCB INSPECTOR</span>
                    <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                      LIVE ENGINE
                    </span>
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">
                    {lengthNum}×{widthNum}mm • {layers} • {thicknessNum}mm • {surfaceFinish} • {solderMask}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Camera Presets & Tools */}
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setCameraView("iso")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    cameraPreset === "iso" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Isometric
                </button>
                <button
                  type="button"
                  onClick={() => setCameraView("top")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    cameraPreset === "top" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Top (0°)
                </button>
                <button
                  type="button"
                  onClick={() => setCameraView("bottom")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    cameraPreset === "bottom" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Bottom (180°)
                </button>
                <button
                  type="button"
                  onClick={() => setCameraView("side")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    cameraPreset === "side" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Side Profile
                </button>
              </div>

              {/* Mode Toggles */}
              <button
                type="button"
                onClick={() => setIsXRay((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  isXRay
                    ? "bg-cyan-600 text-white border-cyan-500 shadow-md shadow-cyan-600/30"
                    : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Eye className="size-3.5" />
                <span>X-Ray Traces</span>
              </button>

              <button
                type="button"
                onClick={() => setIsExploded((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  isExploded
                    ? "bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/30"
                    : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Layers3 className="size-3.5" />
                <span>Explode Layers</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  autoRotate
                    ? "bg-emerald-600 text-white border-emerald-500"
                    : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                }`}
              >
                <RotateCw className="size-3.5" />
                <span>Turntable</span>
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 text-xs font-black transition cursor-pointer active:scale-95 ml-2"
              >
                <X className="size-4" />
                <span>Close (Esc)</span>
              </button>
            </div>
          </div>

          {/* Fullscreen Main 3D Viewport */}
          <div className="relative flex-1 min-h-0 bg-radial from-slate-900 via-slate-950 to-black overflow-hidden">
            {/* Real-Time Floating Caliper HUD */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 pointer-events-none">
              <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-3 backdrop-blur-xl shadow-xl space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-black text-emerald-400 uppercase tracking-wider">
                  <Compass className="size-3.5" />
                  <span>Precision CAD Dimensions</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-slate-800/80 px-2 py-1 rounded-lg">
                    <span className="text-slate-400 block text-[10px]">LENGTH (X):</span>
                    <span className="text-white font-bold">{lengthNum.toFixed(1)} mm</span>
                  </div>
                  <div className="bg-slate-800/80 px-2 py-1 rounded-lg">
                    <span className="text-slate-400 block text-[10px]">WIDTH (Y):</span>
                    <span className="text-white font-bold">{widthNum.toFixed(1)} mm</span>
                  </div>
                  <div className="bg-slate-800/80 px-2 py-1 rounded-lg">
                    <span className="text-slate-400 block text-[10px]">THICKNESS (Z):</span>
                    <span className="text-white font-bold">{thicknessNum.toFixed(2)} mm</span>
                  </div>
                  <div className="bg-slate-800/80 px-2 py-1 rounded-lg">
                    <span className="text-slate-400 block text-[10px]">SURFACE AREA:</span>
                    <span className="text-emerald-400 font-bold">
                      {((lengthNum * widthNum) / 100).toFixed(1)} cm²
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Right Spec Breakdown Deck */}
            <div className="absolute top-4 right-4 z-10 hidden sm:flex flex-col gap-2 pointer-events-none">
              <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-3 backdrop-blur-xl shadow-xl space-y-1.5 w-56">
                <div className="flex items-center justify-between text-xs font-black text-emerald-400">
                  <span>FABRICATION STACK</span>
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div className="space-y-1 text-[11px] font-mono text-slate-300">
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Layer Count:</span>
                    <span className="font-bold text-white">{layers}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Solder Mask:</span>
                    <span className="font-bold text-white">{solderMask}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Surface Finish:</span>
                    <span className="font-bold text-emerald-400">{surfaceFinish}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Substrate Base:</span>
                    <span className="font-bold text-white">{material}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Finished Copper:</span>
                    <span className="font-bold text-white">{finishedCopper}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Via Process:</span>
                    <span className="font-bold text-white">{viaProcess}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Three.js Fullscreen Canvas Container */}
            <div
              ref={fullscreenMountRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onWheel={handleWheel}
              className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
            />

            {/* Bottom Interaction Guide */}
            <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="flex items-center gap-2 bg-slate-900/85 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono text-slate-300 backdrop-blur-md">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>360° Drag Orbit • Wheel Zoom • Bare PCB PBR</span>
              </div>

              <div className="flex items-center gap-2 bg-slate-900/85 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono text-slate-400 backdrop-blur-md">
                <span>Direct Wuping Feitian CAM Kernel v4.2</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
