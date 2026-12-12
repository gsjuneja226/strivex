"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, Play, Pause, RotateCcw, Box } from "lucide-react";

const TOTAL_FRAMES = 182;

function getFrameUrl(index: number): string {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, index));
  const padded = String(clamped).padStart(3, "0");
  return `/frames/deadlift/ezgif-frame-${padded}.jpg`;
}

interface PhaseInfo {
  id: string;
  label: string;
  title: string;
  cue: string;
  hingeAngle: string;
  posteriorLoad: string;
  start: number;
  end: number;
}

const PHASES: PhaseInfo[] = [
  {
    id: "01",
    label: "Phase 01 · Setup & Hinge",
    title: "Neutral Spine & Hip Hinge",
    cue: "Pack shoulders over dumbbells, brace core, and load the hamstrings with vertical shins.",
    hingeAngle: "48 deg",
    posteriorLoad: "Eccentric Tension",
    start: 0,
    end: 0.34,
  },
  {
    id: "02",
    label: "Phase 02 · Concentric Drive",
    title: "Posterior Chain Power",
    cue: "Drive through mid-foot while keeping dumbbells close to your center of mass.",
    hingeAngle: "96 deg",
    posteriorLoad: "Peak Glute Drive",
    start: 0.34,
    end: 0.68,
  },
  {
    id: "03",
    label: "Phase 03 · Lockout & Eccentric",
    title: "Controlled Top Lockout",
    cue: "Stand tall with glutes engaged without hyperextending, then hinge back under control.",
    hingeAngle: "176 deg",
    posteriorLoad: "Full Extension",
    start: 0.68,
    end: 1.01,
  },
];

export function Deadlift3DStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(TOTAL_FRAMES + 1).fill(null)
  );
  const loadedFlagsRef = useRef<boolean[]>(
    new Array(TOTAL_FRAMES + 1).fill(false)
  );

  const targetFrameRef = useRef<number>(1);
  const currentFrameRef = useRef<number>(1);
  const lastDrawnFrameRef = useRef<number>(0);

  // Smooth 3D pointer tilt state (in degrees)
  const targetTiltRef = useRef<{ x: number; y: number; gx: number; gy: number }>({
    x: 0,
    y: 0,
    gx: 50,
    gy: 50,
  });
  const currentTiltRef = useRef<{ x: number; y: number; gx: number; gy: number }>({
    x: 0,
    y: 0,
    gx: 50,
    gy: 50,
  });

  const [progress, setProgress] = useState<number>(0);
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tiltStyle, setTiltStyle] = useState<{
    rx: number;
    ry: number;
    gx: number;
    gy: number;
  }>({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const target = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(frameIndex)));

    let chosen: HTMLImageElement | null = null;
    if (loadedFlagsRef.current[target] && imagesRef.current[target]) {
      chosen = imagesRef.current[target];
    } else {
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const down = target - offset;
        const up = target + offset;
        if (down >= 1 && loadedFlagsRef.current[down] && imagesRef.current[down]) {
          chosen = imagesRef.current[down];
          break;
        }
        if (up <= TOTAL_FRAMES && loadedFlagsRef.current[up] && imagesRef.current[up]) {
          chosen = imagesRef.current[up];
          break;
        }
      }
    }

    if (!chosen) return;
    if (lastDrawnFrameRef.current === target && loadedFlagsRef.current[target]) {
      return;
    }

    ctx.drawImage(chosen, 0, 0, canvas.width, canvas.height);
    if (loadedFlagsRef.current[target]) {
      lastDrawnFrameRef.current = target;
    }
  }, []);

  // Progressive frame preloader: frame 1 -> every 8th -> rest in batches of 6
  useEffect(() => {
    let cancelled = false;

    const loadSingleFrame = (idx: number): Promise<void> => {
      return new Promise((resolve) => {
        if (cancelled || loadedFlagsRef.current[idx]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.src = getFrameUrl(idx);
        img.onload = () => {
          if (cancelled) return;
          imagesRef.current[idx] = img;
          loadedFlagsRef.current[idx] = true;
          setLoadedCount((prev) => prev + 1);
          if (idx === 1 && lastDrawnFrameRef.current === 0) {
            drawFrame(1);
          }
          resolve();
        };
        img.onerror = () => resolve();
      });
    };

    const preloadAll = async () => {
      await loadSingleFrame(1);

      const priorityQueue: number[] = [];
      const seen = new Set<number>([1]);
      for (let i = 1; i <= TOTAL_FRAMES; i += 8) {
        if (!seen.has(i)) {
          priorityQueue.push(i);
          seen.add(i);
        }
      }
      for (let i = 2; i <= TOTAL_FRAMES; i++) {
        if (!seen.has(i)) {
          priorityQueue.push(i);
          seen.add(i);
        }
      }

      const BATCH_SIZE = 6;
      for (let i = 0; i < priorityQueue.length; i += BATCH_SIZE) {
        if (cancelled) break;
        const batch = priorityQueue.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map((idx) => loadSingleFrame(idx)));
      }
    };

    preloadAll();
    return () => {
      cancelled = true;
    };
  }, [drawFrame]);

  // Scroll-scrubbing + Auto-play + Smooth 3D tilt rAF loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const updateFromScroll = () => {
      if (autoPlay) return;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const totalScrollable = section.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;

      const raw = -rect.top / totalScrollable;
      const clamped = Math.max(0, Math.min(1, raw));

      targetFrameRef.current = 1 + clamped * (TOTAL_FRAMES - 1);
      setProgress(clamped);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (autoPlay) {
        // Advance ~30 fps in auto-play loop
        const next = targetFrameRef.current + dt * 32;
        const wrapped = next > TOTAL_FRAMES ? 1 : next;
        targetFrameRef.current = wrapped;
        setProgress((wrapped - 1) / (TOTAL_FRAMES - 1));
      }

      // Smooth frame interpolation
      const frameDiff = targetFrameRef.current - currentFrameRef.current;
      if (Math.abs(frameDiff) > 0.05) {
        currentFrameRef.current += frameDiff * 0.25;
        drawFrame(currentFrameRef.current);
      } else if (Math.round(currentFrameRef.current) !== lastDrawnFrameRef.current) {
        currentFrameRef.current = targetFrameRef.current;
        drawFrame(currentFrameRef.current);
      }

      // Smooth 3D tilt interpolation
      const tCur = currentTiltRef.current;
      const tTgt = targetTiltRef.current;
      const dx = tTgt.x - tCur.x;
      const dy = tTgt.y - tCur.y;
      const dgx = tTgt.gx - tCur.gx;
      const dgy = tTgt.gy - tCur.gy;

      if (
        Math.abs(dx) > 0.02 ||
        Math.abs(dy) > 0.02 ||
        Math.abs(dgx) > 0.1 ||
        Math.abs(dgy) > 0.1
      ) {
        tCur.x += dx * 0.12;
        tCur.y += dy * 0.12;
        tCur.gx += dgx * 0.12;
        tCur.gy += dgy * 0.12;
        setTiltStyle({
          rx: Number(tCur.x.toFixed(2)),
          ry: Number(tCur.y.toFixed(2)),
          gx: Number(tCur.gx.toFixed(1)),
          gy: Number(tCur.gy.toFixed(1)),
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, [autoPlay, drawFrame]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width; // 0..1
    const ny = (e.clientY - rect.top) / rect.height; // 0..1

    // Map to +/- 9 deg Y rotation and +/- 6 deg X rotation
    targetTiltRef.current = {
      x: (0.5 - ny) * 12,
      y: (nx - 0.5) * 16,
      gx: Math.max(0, Math.min(100, nx * 100)),
      gy: Math.max(0, Math.min(100, ny * 100)),
    };
  };

  const handlePointerLeave = () => {
    targetTiltRef.current = { x: 0, y: 0, gx: 50, gy: 50 };
  };

  const handleManualScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAutoPlay(false);
    const val = Number(e.target.value);
    const clamped = Math.max(0, Math.min(1, val));
    targetFrameRef.current = 1 + clamped * (TOTAL_FRAMES - 1);
    setProgress(clamped);
  };

  const activePhase =
    PHASES.find((p) => progress >= p.start && progress < p.end) ??
    PHASES[PHASES.length - 1];
  const currentFrameNumber = Math.max(
    1,
    Math.min(TOTAL_FRAMES, Math.round(1 + progress * (TOTAL_FRAMES - 1)))
  );
  const preloadPct = Math.min(100, Math.round((loadedCount / TOTAL_FRAMES) * 100));

  // Subtle scroll-driven 3D camera arc so mobile & scroll-only users feel 3D depth
  const scrollYaw = (progress - 0.5) * 10; // -5deg to +5deg
  const scrollPitch = Math.sin(progress * Math.PI) * 4; // 0 -> +4deg -> 0
  const combinedRx = tiltStyle.rx + scrollPitch;
  const combinedRy = tiltStyle.ry + scrollYaw;

  return (
    <section
      ref={sectionRef}
      aria-label="3D Dumbbell Deadlift Biomechanics Stage"
      className="relative bg-navy-dark text-white border-b border-slate-200 h-[230vh] sm:h-[290vh]"
    >
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-14 sm:top-16 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] w-full overflow-hidden flex flex-col justify-between py-4 sm:py-8 px-4 sm:px-6 lg:px-8"
        style={{ perspective: "1400px" }}
      >
        {/* Ambient 3D Radial Glow */}
        <div
          className="absolute inset-0 pointer-events-none opacity-60"
          style={{
            background: `radial-gradient(circle at ${tiltStyle.gx}% ${tiltStyle.gy}%, rgba(255, 107, 74, 0.18), rgba(15, 23, 42, 0.95) 65%)`,
          }}
        />

        {/* 3D Perspective Floor Grid */}
        <div
          className="absolute inset-x-0 -bottom-24 h-72 pointer-events-none opacity-35"
          style={{
            transform: `rotateX(72deg) translateZ(-120px) translateX(${-combinedRy * 2}px)`,
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "linear-gradient(to top, rgba(0,0,0,1), transparent)",
            WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1), transparent)",
          }}
        />

        {/* Top Header Row */}
        <div className="relative z-20 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
              <Box size={12} className="text-coral" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/90">
                3D Spatial Biomechanics · Move Pointer or Scroll
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight leading-none">
              <span className="font-serif italic font-normal text-coral lowercase mr-2">
                3D Form
              </span>
              Deadlift Stage
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold uppercase tracking-wider transition-colors backdrop-blur-md"
            >
              {autoPlay ? <Pause size={12} /> : <Play size={12} fill="white" />}
              <span>{autoPlay ? "Pause" : "Auto-Play"}</span>
            </button>
            <button
              type="button"
              onClick={handlePointerLeave}
              aria-label="Reset 3D camera angle"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white transition-colors backdrop-blur-md"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Center 3D Floating Canvas Stage */}
        <div className="relative z-10 max-w-6xl w-full mx-auto flex-1 flex items-center justify-center my-2 sm:my-4">
          <div
            className="relative w-full max-w-4xl aspect-video rounded-3xl shadow-[0_35px_80px_-15px_rgba(0,0,0,0.75)] border border-white/20 bg-slate-950 transition-transform duration-75 will-change-transform"
            style={{
              transform: `rotateX(${combinedRx}deg) rotateY(${combinedRy}deg) translateZ(10px)`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Main 16:9 Canvas */}
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="w-full h-full object-cover rounded-3xl block"
            />

            {/* Specular 3D Glass Reflection */}
            <div
              className="absolute inset-0 rounded-3xl pointer-events-none"
              style={{
                background: `radial-gradient(circle at ${tiltStyle.gx}% ${tiltStyle.gy}%, rgba(255,255,255,0.16), transparent 52%)`,
              }}
            />

            {/* Floating Z-Layer Telemetry: Top-Left */}
            <div
              className="hidden sm:flex absolute -top-4 -left-4 items-center gap-3 px-4 py-2.5 rounded-2xl bg-navy/90 border border-white/20 backdrop-blur-md shadow-2xl pointer-events-none"
              style={{ transform: "translateZ(55px)" }}
            >
              <div>
                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                  Hip Hinge Angle
                </div>
                <div className="text-sm font-mono font-bold text-coral">
                  {activePhase.hingeAngle}
                </div>
              </div>
              <div className="h-6 w-px bg-white/15" />
              <div>
                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                  Chain Focus
                </div>
                <div className="text-xs font-bold text-white">
                  {activePhase.posteriorLoad}
                </div>
              </div>
            </div>

            {/* Floating Z-Layer Telemetry: Top-Right */}
            <div
              className="hidden sm:flex absolute -top-4 -right-4 items-center gap-2 px-4 py-2 rounded-2xl bg-navy-dark/90 border border-white/20 backdrop-blur-md shadow-2xl font-mono text-xs pointer-events-none"
              style={{ transform: "translateZ(65px)" }}
            >
              <span className="text-slate-400 text-[10px] uppercase">Frame</span>
              <span className="font-bold text-white tabular-nums">
                {String(currentFrameNumber).padStart(3, "0")}
              </span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-400 tabular-nums">{TOTAL_FRAMES}</span>
              {preloadPct < 100 && (
                <span className="text-[10px] text-coral font-bold tabular-nums">
                  {preloadPct}%
                </span>
              )}
            </div>

            {/* Floating Z-Layer Phase Card: Bottom-Left */}
            <div
              className="hidden md:block absolute -bottom-5 left-6 max-w-md px-5 py-4 rounded-2xl bg-navy-dark/90 border border-white/20 backdrop-blur-md shadow-2xl pointer-events-none"
              style={{ transform: "translateZ(75px)" }}
            >
              <div className="text-[10px] font-bold uppercase tracking-widest text-coral">
                {activePhase.label}
              </div>
              <div className="text-base font-black uppercase text-white mt-0.5">
                {activePhase.title}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                {activePhase.cue}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Scrubber + Mobile Phase Info + CTA */}
        <div className="relative z-20 max-w-7xl w-full mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="flex-1 max-w-2xl bg-white/5 border border-white/15 backdrop-blur-md rounded-2xl px-4 py-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
              <span className="text-coral">{activePhase.label}</span>
              <span className="font-mono text-slate-300 tabular-nums">
                Frame {String(currentFrameNumber).padStart(3, "0")} / {TOTAL_FRAMES}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={progress}
              onChange={handleManualScrub}
              aria-label="Scrub deadlift animation frame"
              className="w-full accent-coral cursor-pointer h-1.5 bg-white/20 rounded-lg"
            />
            <p className="md:hidden text-xs text-slate-200 leading-snug">
              <strong className="text-white">{activePhase.title}:</strong> {activePhase.cue}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/modules"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-coral text-white text-xs font-bold uppercase tracking-widest hover:bg-coral-dark transition-colors shadow-lg"
            >
              <Play size={12} fill="white" />
              <span>Explore Modules</span>
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-white/25 bg-white/10 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-navy transition-colors"
            >
              <span>Open Dashboard</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
