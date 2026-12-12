"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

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
  start: number;
  end: number;
}

const PHASES: PhaseInfo[] = [
  {
    id: "01",
    label: "Phase 01 · Setup & Hinge",
    title: "Neutral Spine & Hip Hinge",
    cue: "Pack shoulders over dumbbells, brace core, and load the hamstrings with vertical shins.",
    start: 0,
    end: 0.34,
  },
  {
    id: "02",
    label: "Phase 02 · Concentric Drive",
    title: "Posterior Chain Power",
    cue: "Push the floor away through mid-foot while keeping dumbbells close to your center of mass.",
    start: 0.34,
    end: 0.68,
  },
  {
    id: "03",
    label: "Phase 03 · Lockout & Eccentric",
    title: "Controlled Top Lockout",
    cue: "Stand tall with glutes engaged without hyperextending, then hinge back under control.",
    start: 0.68,
    end: 1.01,
  },
];

export function DeadliftScrollShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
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

  const [progress, setProgress] = useState<number>(0);
  const [loadedCount, setLoadedCount] = useState<number>(0);

  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const target = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(frameIndex)));

    // Find exact frame or nearest already-loaded frame to prevent blank flicker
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

  // Preload frame 1 immediately, then keyframe milestones, then remaining frames in batches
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
        img.onerror = () => {
          resolve();
        };
      });
    };

    const preloadAll = async () => {
      // 1. Load first frame immediately for instant paint
      await loadSingleFrame(1);

      // 2. Build priority order: every 8th frame first for quick coarse scrubbing, then the rest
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

      // 3. Load in controlled batches of 6 concurrent requests
      const BATCH_SIZE = 6;
      for (let i = 0; i < priorityQueue.length; i += BATCH_SIZE) {
        if (cancelled) break;
        const batch = priorityQueue.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map((frameIdx) => loadSingleFrame(frameIdx)));
      }
    };

    preloadAll();

    return () => {
      cancelled = true;
    };
  }, [drawFrame]);

  // Scroll listener + smooth rAF interpolation loop
  useEffect(() => {
    let rafId = 0;

    const updateTargetFromScroll = () => {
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

    const tick = () => {
      const diff = targetFrameRef.current - currentFrameRef.current;
      if (Math.abs(diff) > 0.05) {
        currentFrameRef.current += diff * 0.25;
        drawFrame(currentFrameRef.current);
      } else if (Math.round(currentFrameRef.current) !== lastDrawnFrameRef.current) {
        currentFrameRef.current = targetFrameRef.current;
        drawFrame(currentFrameRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    updateTargetFromScroll();
    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
    window.addEventListener("resize", updateTargetFromScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", updateTargetFromScroll);
      window.removeEventListener("resize", updateTargetFromScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, [drawFrame]);

  const activePhase =
    PHASES.find((p) => progress >= p.start && progress < p.end) ?? PHASES[PHASES.length - 1];
  const currentFrameNumber = Math.max(
    1,
    Math.min(TOTAL_FRAMES, Math.round(1 + progress * (TOTAL_FRAMES - 1)))
  );
  const preloadPct = Math.min(100, Math.round((loadedCount / TOTAL_FRAMES) * 100));

  return (
    <section
      ref={sectionRef}
      aria-label="Interactive Dumbbell Deadlift Biomechanics Scroll Showcase"
      className="relative bg-navy-dark text-white border-b border-slate-200 h-[240vh] sm:h-[300vh]"
    >
      <div className="sticky top-14 sm:top-16 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] w-full overflow-hidden bg-navy-dark">
        {/* Background 16:9 Canvas Sequence */}
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Editorial Gradient Scrims for Legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/95 via-navy-dark/25 to-navy-dark/75 pointer-events-none" />
        <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-navy-dark/80 via-navy-dark/20 to-transparent pointer-events-none" />

        {/* Overlay Content */}
        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col justify-between">
          {/* Top Bar: Section Title + Frame Counter */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-coral animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/90">
                  Interactive Biomechanics
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight leading-none pt-1">
                <span className="font-serif italic font-normal text-coral lowercase mr-2">
                  Master
                </span>
                The Hinge
              </h2>
            </div>

            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-navy-dark/75 border border-white/15 backdrop-blur-md font-mono text-xs">
              <span className="text-slate-400 uppercase text-[10px]">Frame</span>
              <span className="font-bold text-white tabular-nums">
                {String(currentFrameNumber).padStart(3, "0")}
              </span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-400 tabular-nums">{TOTAL_FRAMES}</span>
              {preloadPct < 100 && (
                <span className="ml-1 text-[10px] text-coral font-bold tabular-nums">
                  ({preloadPct}%)
                </span>
              )}
            </div>
          </div>

          {/* Bottom Bar: Active Phase Callout + Scrub Progress + CTA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-7 bg-navy-dark/80 border border-white/15 backdrop-blur-md rounded-3xl p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-coral">
                  {activePhase.label}
                </span>
                <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                  {Math.round(progress * 100)}% Scroll
                </span>
              </div>

              <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-white">
                {activePhase.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl">
                {activePhase.cue}
              </p>

              {/* 3-Phase Progress Track */}
              <div className="pt-1 space-y-2">
                <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-coral rounded-full transition-[width] duration-75"
                    style={{ width: `${Math.max(3, progress * 100)}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px] font-bold uppercase tracking-wider">
                  {PHASES.map((phase) => {
                    const isCurrent = phase.id === activePhase.id;
                    return (
                      <div
                        key={phase.id}
                        className={`truncate transition-colors ${
                          isCurrent ? "text-coral" : "text-slate-400"
                        }`}
                      >
                        {phase.id} · {phase.title.split(" ")[0]}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-3">
              <Link
                href="/modules"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-coral text-white text-xs font-bold uppercase tracking-widest hover:bg-coral-dark transition-colors shadow-lg"
              >
                <Play size={12} fill="white" />
                <span>Train Strength Modules</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-white/25 bg-white/10 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-navy transition-colors"
              >
                <span>Open Dashboard</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
