"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Wind, Sparkles } from "lucide-react";

interface BreathPattern {
  id: string;
  name: string;
  tagline: string;
  phases: { label: "Inhale" | "Hold" | "Exhale" | "Rest"; seconds: number }[];
}

const PATTERNS: BreathPattern[] = [
  {
    id: "box",
    name: "Box Breathing (4-4-4-4)",
    tagline: "Tactical autonomic focus & cortisol reset",
    phases: [
      { label: "Inhale", seconds: 4 },
      { label: "Hold", seconds: 4 },
      { label: "Exhale", seconds: 4 },
      { label: "Rest", seconds: 4 },
    ],
  },
  {
    id: "478",
    name: "4-7-8 Deep Calm",
    tagline: "Parasympathetic nervous system down-regulation",
    phases: [
      { label: "Inhale", seconds: 4 },
      { label: "Hold", seconds: 7 },
      { label: "Exhale", seconds: 8 },
    ],
  },
  {
    id: "coherent",
    name: "Coherent HRV (5.5s)",
    tagline: "Optimal heart-rate variability & vagal tone",
    phases: [
      { label: "Inhale", seconds: 5.5 },
      { label: "Exhale", seconds: 5.5 },
    ],
  },
];

export function PranayamaSanctuary() {
  const [patternId, setPatternId] = useState<string>("box");
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(4);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);

  const pattern = PATTERNS.find((p) => p.id === patternId) || PATTERNS[0];
  const currentPhase = pattern.phases[phaseIdx % pattern.phases.length];

  // Start / Stop generative 432Hz + 528Hz harmonic drone
  const startAudio = () => {
    if (typeof window === "undefined" || !soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      if (!osc1Ref.current) {
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.connect(ctx.destination);

        const osc1 = ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.value = 432;
        osc1.connect(gain);

        const osc2 = ctx.createOscillator();
        osc2.type = "sine";
        osc2.frequency.value = 528;
        const subGain = ctx.createGain();
        subGain.gain.value = 0.35;
        osc2.connect(subGain);
        subGain.connect(gain);

        osc1.start();
        osc2.start();

        gainRef.current = gain;
        osc1Ref.current = osc1;
        osc2Ref.current = osc2;
      }
    } catch {
      // ignore audio context errors
    }
  };

  const stopAudio = () => {
    try {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.setTargetAtTime(0.0001, audioCtxRef.current.currentTime, 0.25);
      }
    } catch {
      // ignore
    }
  };

  // Modulate drone volume by breathing phase
  useEffect(() => {
    if (!isRunning || !soundEnabled || !gainRef.current || !audioCtxRef.current) {
      stopAudio();
      return;
    }
    const ctx = audioCtxRef.current;
    const targetGain =
      currentPhase.label === "Inhale"
        ? 0.055
        : currentPhase.label === "Hold"
        ? 0.045
        : currentPhase.label === "Exhale"
        ? 0.012
        : 0.008;
    gainRef.current.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.45);
  }, [isRunning, soundEnabled, currentPhase.label]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      try {
        osc1Ref.current?.stop();
        osc2Ref.current?.stop();
        audioCtxRef.current?.close();
      } catch {
        // ignore
      }
    };
  }, []);

  // Reset phase when switching pattern
  useEffect(() => {
    setIsRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(pattern.phases[0].seconds);
    stopAudio();
  }, [patternId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Breathing timer tick (0.5s precision for 5.5s coherent mode)
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 0.5) {
          const nextIdx = (phaseIdx + 1) % pattern.phases.length;
          if (nextIdx === 0) setCyclesCompleted((c) => c + 1);
          setPhaseIdx(nextIdx);
          return pattern.phases[nextIdx].seconds;
        }
        return Number((prev - 0.5).toFixed(1));
      });
    }, 500);
    return () => clearInterval(timer);
  }, [isRunning, phaseIdx, pattern.phases]);

  const toggleRun = () => {
    if (!isRunning) {
      startAudio();
      setIsRunning(true);
    } else {
      stopAudio();
      setIsRunning(false);
    }
  };

  const targetScale =
    !isRunning
      ? 1
      : currentPhase.label === "Inhale"
      ? 1.38
      : currentPhase.label === "Hold"
      ? 1.38
      : 0.85;

  return (
    <div className="bg-navy-dark text-white rounded-3xl p-6 sm:p-8 border border-navy-light overflow-hidden relative">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* LEFT: Controls & Pattern Selection */}
        <div className="flex-1 space-y-5 w-full">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-widest text-coral">
              Pranayama Sanctuary
            </span>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/25 bg-navy text-white hover:bg-white hover:text-navy text-xs font-semibold transition-colors"
            >
              {soundEnabled ? <Volume2 size={14} className="text-coral" /> : <VolumeX size={14} className="text-slate-300" />}
              <span>{soundEnabled ? "432Hz Sound On" : "Muted"}</span>
            </button>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">
              <span className="font-serif italic font-normal text-coral lowercase mr-2">Breathe:</span>
              {pattern.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">{pattern.tagline}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPatternId(p.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${
                  patternId === p.id
                    ? "bg-coral-dark text-white border-coral-dark"
                    : "bg-navy border-white/20 text-white hover:border-coral"
                }`}
              >
                {p.name.split(" (")[0]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 pt-1">
            <button
              type="button"
              onClick={toggleRun}
              className="px-6 py-3 rounded-full bg-coral-dark hover:bg-white hover:text-navy text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              {isRunning ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
              <span>{isRunning ? "Pause Session" : "Begin Breathwork"}</span>
            </button>
            <div className="text-xs font-mono text-slate-200 flex items-center gap-1.5">
              <Sparkles size={13} className="text-coral" />
              <span>{cyclesCompleted} Cycles</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Animated Breathing Orb */}
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center flex-shrink-0">
          {/* Outer Aura Ring */}
          <motion.div
            animate={{
              scale: targetScale * 1.15,
              opacity: isRunning ? [0.2, 0.45, 0.2] : 0.18,
            }}
            transition={{
              duration: currentPhase.seconds,
              ease: "easeInOut",
            }}
            className="absolute w-44 h-44 rounded-full bg-coral/30 blur-xl pointer-events-none"
          />

          {/* Main Breathing Sphere */}
          <motion.div
            animate={{ scale: targetScale }}
            transition={{ duration: currentPhase.seconds, ease: "easeInOut" }}
            className="relative w-36 h-36 rounded-full bg-gradient-to-br from-coral via-coral-dark to-navy-light shadow-2xl border border-white/30 flex flex-col items-center justify-center text-center"
          >
            <span className="text-[11px] font-bold uppercase tracking-widest text-white/90">
              {isRunning ? currentPhase.label : "Ready"}
            </span>
            <span className="text-3xl font-black font-mono text-white mt-0.5">
              {secondsLeft.toFixed(patternId === "coherent" ? 1 : 0)}s
            </span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
