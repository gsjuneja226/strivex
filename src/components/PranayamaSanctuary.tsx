"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Wind, Sparkles } from "lucide-react";
import {
  speakCue,
  VoicePreset,
  VOICE_PRESETS,
  loadVoicePreset,
  saveVoicePreset,
} from "@/lib/voice";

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
  const [voiceGuide, setVoiceGuide] = useState(true);
  const [voicePreset, setVoicePreset] = useState<VoicePreset>("calm");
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

  useEffect(() => {
    const saved = loadVoicePreset();
    setVoicePreset(saved === "auto" ? "calm" : saved);
  }, []);

  // Breathing timer tick (0.5s precision for 5.5s coherent mode)
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 0.5) {
          const nextIdx = (phaseIdx + 1) % pattern.phases.length;
          if (nextIdx === 0) setCyclesCompleted((c) => c + 1);
          setPhaseIdx(nextIdx);
          if (voiceGuide) {
            const label = pattern.phases[nextIdx].label;
            const phrase =
              label === "Inhale"
                ? "Inhale slowly"
                : label === "Hold"
                ? "Hold gently"
                : label === "Exhale"
                ? "Exhale softly"
                : "Rest";
            speakCue(phrase, { isYoga: true, preset: voicePreset });
          }
          return pattern.phases[nextIdx].seconds;
        }
        return Number((prev - 0.5).toFixed(1));
      });
    }, 500);
    return () => clearInterval(timer);
  }, [isRunning, phaseIdx, pattern.phases, voiceGuide, voicePreset]);

  const toggleRun = () => {
    if (!isRunning) {
      startAudio();
      if (voiceGuide) {
        speakCue(`${pattern.phases[0].label} slowly`, { isYoga: true, preset: voicePreset });
      }
      setIsRunning(true);
    } else {
      stopAudio();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setIsRunning(false);
    }
  };

  const targetScale =
    !isRunning
      ? 1
      : currentPhase.label === "Inhale"
      ? 1.22
      : currentPhase.label === "Hold"
      ? 1.22
      : 0.88;

  return (
    <div className="bg-white text-navy rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm overflow-hidden relative">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
        {/* LEFT: Controls & Pattern Selection */}
        <div className="flex-1 space-y-4 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Wind size={12} className="text-coral" />
              Pranayama Sanctuary
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                value={voicePreset}
                onChange={(e) => {
                  const next = e.target.value as VoicePreset;
                  setVoicePreset(next);
                  saveVoicePreset(next);
                  if (voiceGuide) {
                    speakCue("Breathe deeply. Yoga voice updated.", { isYoga: true, preset: next });
                  }
                }}
                aria-label="Yoga voice style"
                className="px-2.5 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-navy text-[10px] font-bold uppercase tracking-wider focus:outline-none focus:border-navy cursor-pointer"
              >
                {VOICE_PRESETS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setVoiceGuide((v) => !v)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-[11px] font-bold transition-colors ${
                  voiceGuide
                    ? "border-navy bg-navy text-white"
                    : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
              >
                <span>{voiceGuide ? "Voice Cues On" : "Voice Off"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-navy hover:border-navy text-[11px] font-bold transition-colors"
              >
                {soundEnabled ? <Volume2 size={13} className="text-coral" /> : <VolumeX size={13} className="text-slate-400" />}
                <span>{soundEnabled ? "432Hz On" : "Muted"}</span>
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-xl sm:text-3xl font-black uppercase tracking-tight text-navy">
              {pattern.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{pattern.tagline}</p>
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPatternId(p.id)}
                className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors border ${
                  patternId === p.id
                    ? "bg-navy text-white border-navy shadow-sm"
                    : "bg-slate-100 border-slate-200 text-slate-700 hover:border-navy"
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
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-coral-dark hover:bg-coral text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-colors shadow-sm active:scale-95"
            >
              {isRunning ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              <span>{isRunning ? "Pause" : "Begin Breathwork"}</span>
            </button>
            <div className="text-xs font-mono text-slate-600 font-bold flex items-center gap-1.5">
              <Sparkles size={13} className="text-coral" />
              <span>{cyclesCompleted} Cycles</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Animated Breathing Orb */}
        <div className="relative w-44 h-44 sm:w-56 sm:h-56 flex items-center justify-center flex-shrink-0">
          {/* Outer Aura Ring */}
          <motion.div
            animate={{
              scale: targetScale * 1.12,
              opacity: isRunning ? [0.25, 0.45, 0.25] : 0.2,
            }}
            transition={{
              duration: currentPhase.seconds,
              ease: "easeInOut",
            }}
            className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-coral/25 pointer-events-none"
          />

          {/* Main Breathing Sphere */}
          <motion.div
            animate={{ scale: targetScale }}
            transition={{ duration: currentPhase.seconds, ease: "easeInOut" }}
            className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-navy to-coral-dark shadow-lg border-2 border-white flex flex-col items-center justify-center text-center"
          >
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-white/90">
              {isRunning ? currentPhase.label : "Ready"}
            </span>
            <span className="text-2xl sm:text-3xl font-black font-mono text-white mt-0.5">
              {secondsLeft.toFixed(patternId === "coherent" ? 1 : 0)}s
            </span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
