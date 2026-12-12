"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { motion, AnimatePresence } from "framer-motion";
import { Play, ArrowRight, ChevronDown, RotateCcw, Box } from "lucide-react";

interface ScrollChapter {
  id: string;
  eyebrow: string;
  titlePrefix: string;
  titleMain: string;
  ribbon: string;
  description: string;
  align: "left" | "right" | "center";
  start: number;
  end: number;
}

const CHAPTERS: ScrollChapter[] = [
  {
    id: "hero",
    eyebrow: "Interactive 3D Stage · Scroll or Drag",
    titlePrefix: "Train with precision.",
    titleMain: "STRIVEXIS",
    ribbon: "PERFORMANCE",
    description:
      "34 structured calisthenics and strength protocols with live cadence timers, hands-free voice coaching, and adaptive weekly splits.",
    align: "left",
    start: 0,
    end: 0.28,
  },
  {
    id: "biomechanics",
    eyebrow: "01 · 3D Form Precision",
    titlePrefix: "Built for",
    titleMain: "PURE MECHANICS",
    ribbon: "TIMED CADENCE",
    description:
      "Every movement is calibrated with exact work-to-rest intervals, live SVG cadence guides, and real-time voice coaching.",
    align: "left",
    start: 0.28,
    end: 0.58,
  },
  {
    id: "ai-coach",
    eyebrow: "02 · Real-Time Intelligence",
    titlePrefix: "Powered by",
    titleMain: "ADAPTIVE AI",
    ribbon: "ZERO BARRIER",
    description:
      "Train anywhere with zero-equipment calisthenics or simple dumbbells—backed by live posture tracking and physiological periodization.",
    align: "right",
    start: 0.58,
    end: 0.84,
  },
  {
    id: "launch",
    eyebrow: "03 · Complete Ecosystem",
    titlePrefix: "Enter the",
    titleMain: "TRAINING LAB",
    ribbon: "START TODAY",
    description:
      "Scroll further to explore curated protocols, interactive muscle targeting, and the core principles of Strivexis.",
    align: "center",
    start: 0.84,
    end: 1.01,
  },
];

export function GlbScrollHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const scrollProgressRef = useRef<number>(0);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isDraggingRef = useRef<boolean>(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [progress, setProgress] = useState<number>(0);
  const [loadPct, setLoadPct] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 4.4);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Studio Environment Lighting (Apple-style crisp PBR reflections)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const coralRimLight = new THREE.PointLight(0xff6b4a, 6.5, 14);
    coralRimLight.position.set(-3.2, 1.8, -2.5);
    scene.add(coralRimLight);

    const coolFillLight = new THREE.PointLight(0x60a5fa, 3.2, 14);
    coolFillLight.position.set(3.5, -1.2, 2.5);
    scene.add(coolFillLight);

    // Group to hold normalized model + subtle float
    const modelPivot = new THREE.Group();
    scene.add(modelPivot);

    let disposed = false;
    let mixer: THREE.AnimationMixer | null = null;
    const clock = new THREE.Clock();
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const loader = new GLTFLoader();
    loader.load(
      "/models/sample.glb",
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;

        // Normalize model size & center at origin
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const targetScale = 2.35 / maxDim;
        root.scale.setScalar(targetScale);
        root.position.set(
          -center.x * targetScale,
          -center.y * targetScale,
          -center.z * targetScale
        );

        modelPivot.add(root);

        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(root);
          const action = mixer.clipAction(gltf.animations[0]);
          action.play();
        }

        setLoadPct(100);
        setIsLoaded(true);
      },
      (xhr) => {
        if (xhr.total > 0) {
          setLoadPct(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)));
        }
      },
      (err) => {
        if (disposed) return;
        console.error("Failed to load sample.glb:", err);
        setLoadError("Unable to initialize 3D model.");
      }
    );

    // Scroll listener
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      scrollProgressRef.current = clamped;
      setProgress(clamped);
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    // Smooth animation state
    let currentRotY = -0.45;
    let currentRotX = 0.08;
    let currentCamX = 0;
    let currentCamY = 0.2;
    let currentCamZ = 4.4;
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const p = scrollProgressRef.current;
      const isDesktop = window.innerWidth >= 1024;

      if (mixer) {
        mixer.update(dt);
      }

      // Apple-style scroll choreography:
      // Rotate full 360 deg across scroll + gentle idle breathing (unless reduced-motion)
      const idleBreath = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.6) * 0.05;
      const targetRotY =
        -0.45 + p * Math.PI * 2.0 + dragOffsetRef.current.x + idleBreath;
      const targetRotX =
        0.08 + Math.sin(p * Math.PI * 2) * 0.16 + dragOffsetRef.current.y;

      // Shift model framing so text never collides on desktop
      // p=0..0.55: text on left -> shift camera left so model appears on right
      // p=0.58..0.84: text on right -> shift camera right so model appears on left
      // p=0.84..1.0: text centered -> center model
      let camOffsetX = 0;
      if (isDesktop) {
        if (p < 0.56) {
          camOffsetX = -0.85;
        } else if (p < 0.84) {
          camOffsetX = 0.85;
        } else {
          camOffsetX = 0;
        }
      }

      // Dramatic zoom-in during mid-scroll, pull back at end
      const zoomCurve = Math.sin(p * Math.PI) * 1.15;
      const targetCamZ = (isDesktop ? 4.2 : 4.9) - zoomCurve;
      const targetCamY = 0.22 - Math.sin(p * Math.PI) * 0.28;

      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;
      currentCamX += (camOffsetX - currentCamX) * 0.06;
      currentCamY += (targetCamY - currentCamY) * 0.08;
      currentCamZ += (targetCamZ - currentCamZ) * 0.08;

      modelPivot.rotation.y = currentRotY;
      modelPivot.rotation.x = currentRotX;
      modelPivot.position.y = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.04;

      camera.position.set(currentCamX, currentCamY, currentCamZ);
      camera.lookAt(currentCamX * 0.6, 0, 0);

      // Orbit coral rim light subtly with scroll
      coralRimLight.position.x = Math.cos(p * Math.PI * 2) * 3.5;
      coralRimLight.position.z = Math.sin(p * Math.PI * 2) * 3.5;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    dragOffsetRef.current.x += dx * 0.008;
    dragOffsetRef.current.y = Math.max(
      -0.6,
      Math.min(0.6, dragOffsetRef.current.y + dy * 0.006)
    );
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const resetOrbit = () => {
    dragOffsetRef.current = { x: 0, y: 0 };
  };

  const activeChapter =
    CHAPTERS.find((c) => progress >= c.start && progress < c.end) ??
    CHAPTERS[CHAPTERS.length - 1];

  const alignmentClasses =
    activeChapter.align === "right"
      ? "lg:ml-auto lg:text-right lg:items-end"
      : activeChapter.align === "center"
      ? "mx-auto text-center items-center"
      : "items-start text-left";

  return (
    <section
      ref={sectionRef}
      aria-label="Strivexis 3D Scroll Showcase"
      className="relative bg-navy-dark text-white h-[330vh] sm:h-[380vh] border-b border-slate-200"
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="sticky top-14 sm:top-16 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] w-full overflow-hidden bg-navy-dark cursor-grab active:cursor-grabbing select-none"
      >
        {/* Studio Radial Backdrop */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 65% 42%, rgba(255, 107, 74, 0.16), rgba(15, 23, 42, 0.96) 62%, #070b14 100%)",
          }}
        />

        {/* Subtle 3D Horizon Grid */}
        <div
          className="absolute inset-x-0 -bottom-24 h-72 pointer-events-none opacity-25"
          style={{
            transform: "perspective(900px) rotateX(72deg)",
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
            maskImage: "linear-gradient(to top, rgba(0,0,0,1), transparent)",
            WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1), transparent)",
          }}
        />

        {/* Three.js WebGL Mount */}
        <div ref={mountRef} className="absolute inset-0 w-full h-full z-10" />

        {/* Readability Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-transparent to-navy-dark/50 pointer-events-none z-10" />

        {/* Loading / Error Badge */}
        {!isLoaded && !loadError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="px-5 py-3 rounded-2xl bg-navy-dark/85 border border-white/15 backdrop-blur-md text-xs font-mono uppercase tracking-widest text-white flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-coral animate-ping" />
              <span>Loading 3D Model {loadPct}%</span>
            </div>
          </div>
        )}
        {loadError && (
          <div className="absolute top-20 right-6 z-30 px-4 py-2 rounded-xl bg-red-500/20 border border-red-400/40 text-xs text-red-200">
            {loadError}
          </div>
        )}

        {/* Foreground Scroll-Choreographed Story */}
        <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col justify-between pointer-events-none">
          {/* Top HUD */}
          <div className="flex items-center justify-between gap-3 pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
              <Box size={12} className="text-coral" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/90">
                {activeChapter.eyebrow}
              </span>
            </div>

            <button
              type="button"
              onClick={resetOrbit}
              aria-label="Reset 3D model angle"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold uppercase tracking-wider text-white/90 transition-colors backdrop-blur-md"
            >
              <RotateCcw size={12} />
              <span className="hidden sm:inline">Reset View</span>
            </button>
          </div>

          {/* Center Chapter Copy */}
          <div className="my-auto py-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={{ opacity: 0, y: 24, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -18, filter: "blur(5px)" }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className={`max-w-xl flex flex-col space-y-4 ${alignmentClasses}`}
              >
                <div className="space-y-1">
                  <div className="text-2xl sm:text-4xl lg:text-5xl font-serif italic text-coral leading-none">
                    {activeChapter.titlePrefix}
                  </div>
                  <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight text-white leading-[0.94]">
                    {activeChapter.titleMain}
                  </h1>
                </div>

                <div
                  className="px-5 py-2 bg-navy/90 border border-white/15 text-coral text-sm sm:text-xl font-bold uppercase tracking-widest backdrop-blur-md"
                  style={{ clipPath: "polygon(0 0, 100% 0, 96% 100%, 0 100%)" }}
                >
                  {activeChapter.ribbon}
                </div>

                <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-md">
                  {activeChapter.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1 pointer-events-auto">
                  <Link
                    href="/modules"
                    className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-coral text-white text-xs font-bold uppercase tracking-widest hover:bg-coral-dark transition-colors shadow-lg"
                  >
                    <Play size={12} fill="white" />
                    <span>Start Training</span>
                  </Link>
                  <Link
                    href="/yoga"
                    className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-navy transition-colors"
                  >
                    <span>Yoga &amp; Mobility</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Scroll Progress Track */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-300">
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                {CHAPTERS.map((ch, idx) => {
                  const isCurrent = ch.id === activeChapter.id;
                  return (
                    <span
                      key={ch.id}
                      className={`whitespace-nowrap transition-colors ${
                        isCurrent ? "text-coral" : "text-slate-400"
                      }`}
                    >
                      0{idx + 1} · {ch.ribbon}
                    </span>
                  );
                })}
              </div>

              {progress < 0.08 && (
                <motion.span
                  animate={{ y: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                  className="hidden sm:inline-flex items-center gap-1 text-white/85"
                >
                  <span>Scroll to orbit 3D</span>
                  <ChevronDown size={13} />
                </motion.span>
              )}
            </div>

            <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-coral rounded-full transition-[width] duration-75"
                style={{ width: `${Math.max(2, progress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
