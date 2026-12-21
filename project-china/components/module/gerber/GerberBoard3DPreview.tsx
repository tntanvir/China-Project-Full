"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { FlipHorizontal2, RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import {
  StudioEnvironmentHandle,
  createContactShadowMesh,
  createStudioEnvironment,
} from "@/lib/pcb-3d-engine";

export interface GerberBoard3DPreviewProps {
  topCanvas: HTMLCanvasElement;
  bottomCanvas: HTMLCanvasElement;
  widthMm: number;
  heightMm: number;
  layersCount: number;
  solderMaskHex: string;
  isDark?: boolean;
}

function createMultilayerEdgeTexture(layersCount: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#6c5328");
    grad.addColorStop(0.5, "#876934");
    grad.addColorStop(1, "#5d4620");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? "rgba(255,235,190,0.08)" : "rgba(20,12,4,0.14)";
      ctx.fillRect(0, y, 128, 2);
    }
    const count = Math.max(2, Math.min(16, layersCount));
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const y = 16 + t * 224;
      ctx.fillStyle = "#e6a84c";
      ctx.fillRect(0, y - 4, 128, 8);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  tex.needsUpdate = true;
  return tex;
}

export default function GerberBoard3DPreview({
  topCanvas,
  bottomCanvas,
  widthMm,
  heightMm,
  layersCount,
  isDark = true,
}: GerberBoard3DPreviewProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);

  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  const isDragging = useRef(false);
  const prevPointer = useRef({ x: 0, y: 0 });
  const rotTarget = useRef({ x: 0.55, y: -0.35 });
  const currentRot = useRef({ x: 0.55, y: -0.35 });
  const zoomTarget = useRef(13.5);
  const currentZoom = useRef(13.5);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    camera.position.set(0, 0, currentZoom.current);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.replaceChildren(renderer.domElement);

    const env: StudioEnvironmentHandle = createStudioEnvironment(renderer, isDark);
    scene.environment = env.envMap;

    const ambient = new THREE.AmbientLight(0xffffff, isDark ? 0.55 : 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(9, 14, 10);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.85);
    fillLight.position.set(-10, -5, 8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 1.1);
    rimLight.position.set(0, 10, -12);
    scene.add(rimLight);

    const shadow = createContactShadowMesh(12.5, 9.0, isDark);
    shadow.mesh.position.set(0, -2.5, 0);
    scene.add(shadow.mesh);

    // Compute proportional 3D board size preserving exact Gerber aspect ratio
    const safeW = Math.max(1, widthMm);
    const safeH = Math.max(1, heightMm);
    const maxDim = Math.max(safeW, safeH);
    const scale = 9.2 / maxDim;
    const dimX = safeW * scale;
    const dimZ = safeH * scale;
    const dimY = Math.max(0.14, Math.min(0.45, 1.6 * scale * 0.95));

    // Flip bottom canvas horizontally back for bottom-face UV orientation
    const unmirroredBottom = document.createElement("canvas");
    unmirroredBottom.width = bottomCanvas.width;
    unmirroredBottom.height = bottomCanvas.height;
    const bCtx = unmirroredBottom.getContext("2d");
    if (bCtx) {
      bCtx.translate(unmirroredBottom.width, 0);
      bCtx.scale(-1, 1);
      bCtx.drawImage(bottomCanvas, 0, 0);
    }

    const topTex = new THREE.CanvasTexture(topCanvas);
    topTex.colorSpace = THREE.SRGBColorSpace;
    topTex.anisotropy = 8;
    topTex.needsUpdate = true;

    const botTex = new THREE.CanvasTexture(unmirroredBottom);
    botTex.colorSpace = THREE.SRGBColorSpace;
    botTex.anisotropy = 8;
    botTex.needsUpdate = true;

    const edgeTex = createMultilayerEdgeTexture(layersCount);

    const topMat = new THREE.MeshPhysicalMaterial({
      map: topTex,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.28,
      metalness: 0.16,
      clearcoat: 0.48,
      clearcoatRoughness: 0.18,
    });

    const botMat = new THREE.MeshPhysicalMaterial({
      map: botTex,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.28,
      metalness: 0.16,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
    });

    const edgeMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      roughness: 0.55,
      metalness: 0.22,
    });

    // BoxGeometry material order: [+X, -X, +Y (Top), -Y (Bottom), +Z, -Z]
    const boardGeo = new THREE.BoxGeometry(dimX, dimY, dimZ);
    const boardMesh = new THREE.Mesh(boardGeo, [edgeMat, edgeMat, topMat, botMat, edgeMat, edgeMat]);

    const boardGroup = new THREE.Group();
    boardGroup.add(boardMesh);
    scene.add(boardGroup);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (autoRotateRef.current && !isDragging.current) {
        rotTarget.current.y += delta * 0.38;
      }

      currentRot.current.x += (rotTarget.current.x - currentRot.current.x) * 0.09;
      currentRot.current.y += (rotTarget.current.y - currentRot.current.y) * 0.09;
      currentZoom.current += (zoomTarget.current - currentZoom.current) * 0.1;

      boardGroup.rotation.x = currentRot.current.x;
      boardGroup.rotation.y = currentRot.current.y;
      boardGroup.position.y = Math.sin(elapsed * 1.4) * 0.08;
      camera.position.z = currentZoom.current;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      boardGeo.dispose();
      topMat.dispose();
      botMat.dispose();
      edgeMat.dispose();
      topTex.dispose();
      botTex.dispose();
      edgeTex.dispose();
      env.dispose();
      shadow.dispose();
      renderer.dispose();
    };
  }, [topCanvas, bottomCanvas, widthMm, heightMm, layersCount, isDark]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDragging.current = true;
    prevPointer.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const dx = e.clientX - prevPointer.current.x;
    const dy = e.clientY - prevPointer.current.y;
    rotTarget.current.y += dx * 0.008;
    rotTarget.current.x = Math.max(-3.14, Math.min(3.14, rotTarget.current.x + dy * 0.008));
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
    zoomTarget.current = Math.max(7.0, Math.min(22, zoomTarget.current + e.deltaY * 0.008));
  };

  const handleFlip = () => {
    setIsFlipped((prev) => {
      const next = !prev;
      rotTarget.current.x = next ? -2.6 : 0.55;
      return next;
    });
  };

  const handleReset = () => {
    rotTarget.current = { x: 0.55, y: -0.35 };
    zoomTarget.current = 13.5;
    setIsFlipped(false);
  };

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* 3D Floating Controls */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900/90 px-1.5 py-1 text-slate-200 shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={handleFlip}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
          title="Flip Top / Bottom"
        >
          <FlipHorizontal2 className="size-3.5 text-emerald-400" />
          <span>{isFlipped ? "Bottom" : "Top"}</span>
        </button>
        <button
          type="button"
          onClick={() => setAutoRotate((p) => !p)}
          className={`flex size-7 items-center justify-center rounded-lg transition cursor-pointer ${
            autoRotate ? "bg-emerald-600 text-white" : "hover:bg-slate-800 text-slate-300"
          }`}
          title={autoRotate ? "Pause Rotation" : "Play Rotation"}
        >
          <RotateCw className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            zoomTarget.current = Math.max(7.0, zoomTarget.current - 1.8);
          }}
          className="flex size-7 items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300 transition cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            zoomTarget.current = Math.min(22, zoomTarget.current + 1.8);
          }}
          className="flex size-7 items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300 transition cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="flex size-7 items-center justify-center rounded-lg hover:bg-slate-800 text-slate-300 transition cursor-pointer"
          title="Reset 3D View"
        >
          <RotateCcw className="size-3.5" />
        </button>
      </div>

      {/* Bottom hint */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-900/80 px-3 py-1 text-[11px] font-mono text-slate-300 backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
          3D Bare PCB Preview • {widthMm.toFixed(2)} × {heightMm.toFixed(2)} mm • {layersCount}L
        </span>
      </div>
    </div>
  );
}
