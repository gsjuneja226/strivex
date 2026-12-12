"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, ArrowRight, ChevronDown } from "lucide-react";

const TOTAL_FRAMES = 182;

function getFrameUrl(index: number): string {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, index));
  const padded = String(clamped).padStart(3, "0");
  return `/frames/deadlift/ezgif-frame-${padded}.jpg`;
}

interface StoryChapter {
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

const CHAPTERS: StoryChapter[] = [
  {
    id: "hero",
    eyebrow: "Interactive Motion Engine · 182 Frames",
    titlePrefix: "Train with precision.",
    titleMain: "STRIVEXIS",
    ribbon: "PERFORMANCE",
    description:
      "34 structured calisthenics and strength protocols with live cadence timers, hands-free voice coaching, and adaptive weekly splits.",
    align: "left",
    start: 0,
    end: 0.25,
  },
  {
    id: "hinge",
    eyebrow: "Phase 01 · Setup & Eccentric Load",
    titlePrefix: "Master the",
    titleMain: "HIP HINGE",
    ribbon: "NEUTRAL SPINE",
    description:
      "Pack shoulders over the dumbbells, brace your core, and load the hamstrings with vertical shins before initiating the pull.",
    align: "left",
    start: 0.25,
    end: 0.52,
  },
  {
    id: "drive",
    eyebrow: "Phase 02 · Concentric Power",
    titlePrefix: "Explosive",
    titleMain: "POSTERIOR DRIVE",
    ribbon: "MID-FOOT FORCE",
    description:
      "Drive through the floor while keeping the weights tight to your center of mass—guided by real-time cadence and voice cues.",
    align: "right",
    start: 0.52,
    end: 0.78,
  },
  {
    id: "lockout",
    eyebrow: "Phase 03 · Peak Lockout",
    titlePrefix: "Controlled",
    titleMain: "FULL EXTENSION",
    ribbon: "ZERO COMPROMISE",
    description:
      "Lock out tall with glutes engaged and shoulders stacked. Scroll down to explore protocols, muscle targets, and your training lab.",
    align: "center",
    start: 0.78,
    end: 1.01,
  },
];

export function AnimatedHomeExperience() {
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
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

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

  // Scroll scrubbing + optional Auto-Play rAF loop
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
        const next = targetFrameRef.current + dt * 32;
        const wrapped = next > TOTAL_FRAMES ? 1 : next;
        targetFrameRef.current = wrapped;
        setProgress((wrapped - 1) / (TOTAL_FRAMES - 1));
      }

      const diff = targetFrameRef.current - currentFrameRef.current;
      if (Math.abs(diff) > 0.05) {
        currentFrameRef.current += diff * 0.24;
        drawFrame(currentFrameRef.current);
      } else if (Math.round(currentFrameRef.current) !== lastDrawnFrameRef.current) {
        currentFrameRef.current = targetFrameRef.current;
        drawFrame(currentFrameRef.current);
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

  const activeChapter =
    CHAPTERS.find((c) => progress >= c.start && progress < c.end) ??
    CHAPTERS[CHAPTERS.length - 1];
  const currentFrameNumber = Math.max(
    1,
    Math.min(TOTAL_FRAMES, Math.round(1 + progress * (TOTAL_FRAMES - 1)))
  );
  const preloadPct = Math.min(100, Math.round((loadedCount / TOTAL_FRAMES) * 100));

  const alignmentClasses =
    activeChapter.align === "right"
      ? "lg:ml-auto lg:text-right lg:items-end"
      : activeChapter.align === "center"
      ? "mx-auto text-center items-center"
      : "items-start text-left";

  return (
    <section
      ref={sectionRef}
      aria-label="Strivexis Animated Scroll Experience"
      className="relative bg-navy-dark text-white h-[340vh] sm:h-[400vh] border-b border-slate-200"
    >
      <div className="sticky top-14 sm:top-16 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] w-full overflow-hidden bg-navy-dark">
        {/* Full-Bleed 182-Frame Canvas */}
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Dynamic Editorial Scrims */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/95 via-navy-dark/35 to-navy-dark/70 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-dark/80 via-navy-dark/25 to-navy-dark/50 pointer-events-none" />

        {/* Foreground Animated Story Container */}
        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex flex-col justify-between">
          {/* Top HUD Bar */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-coral animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/90">
                {activeChapter.eyebrow}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold uppercase tracking-wider transition-colors backdrop-blur-md"
              >
                {autoPlay ? <Pause size={12} /> : <Play size={12} fill="white" />}
                <span>{autoPlay ? "Pause" : "Auto-Animate"}</span>
              </button>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-navy-dark/80 border border-white/15 backdrop-blur-md font-mono text-[11px]">
                <span className="font-bold text-white tabular-nums">
                  {String(currentFrameNumber).padStart(3, "0")}
                </span>
                <span className="text-slate-500">/</span>
                <span className="text-slate-400 tabular-nums">{TOTAL_FRAMES}</span>
                {preloadPct < 100 && (
                  <span className="text-coral font-bold tabular-nums ml-1">
                    {preloadPct}%
                  </span>
                )}
              </div>
            </div>
          </motion.div>

          {/* Center Animated Chapter Typography */}
          <div className="my-auto py-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={{ opacity: 0, y: 28, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className={`max-w-2xl flex flex-col space-y-4 ${alignmentClasses}`}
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
                  className="px-5 py-2 bg-navy/95 border border-white/15 text-coral text-sm sm:text-xl font-bold uppercase tracking-widest backdrop-blur-md"
                  style={{ clipPath: "polygon(0 0, 100% 0, 96% 100%, 0 100%)" }}
                >
                  {activeChapter.ribbon}
                </div>

                <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-lg">
                  {activeChapter.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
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

          {/* Bottom Scroll Progress Track + Chapter Pills */}
          <div className="space-y-2.5">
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

              {progress < 0.08 && !autoPlay && (
                <motion.span
                  animate={{ y: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                  className="hidden sm:inline-flex items-center gap-1 text-white/85"
                >
                  <span>Scroll to animate</span>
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
