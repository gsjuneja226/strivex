"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MODULES, Exercise } from "@/lib/modules";
import {
  recordCompletedModule,
  recordPersonalRecord,
  loadProfile,
  UnitSystem,
  loadUnitSystem,
  saveUnitSystem,
  lbsToKg,
} from "@/lib/storage";
import { downloadWorkoutFlexCard } from "@/lib/flexCard";
import confetti from "canvas-confetti";
import { CameraFormTracker } from "@/components/CameraFormTracker";
import { MotivationQuoteBanner } from "@/components/MotivationQuoteBanner";
import { InfoTip } from "@/components/InfoTip";
import { speakCue, stopSpeech, triggerHaptic } from "@/lib/voice";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  CheckCircle2,
  ArrowLeft,
  RotateCcw,
  MoreHorizontal,
  Flame,
  Clock,
  Calendar,
  Dumbbell,
  FastForward,
  Sparkles,
  Camera,
  Mic,
  MicOff,
  Trophy,
  Share2,
  Download,
  RefreshCw,
} from "lucide-react";

function playCountdownBeep(freq = 660) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    // ignore audio context errors
  }
}

function playRestEndChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.12;
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
    // ignore audio context errors
  }
}

/* 
  DISTINCT ANIMATION FIGURES FOR DIFFERENT EXERCISES:
  - pushup: Horizontal push-up pressing from floor
  - curl: Standing lifter curling dumbbell to shoulder
  - squat: Deep bodyweight squat with hips descending
  - lunge: Split lunge with rear knee lowering
  - jump / highknee: High knee runner with cadence
  - dip: Parallel dip bars with triceps bending
  - plank: Forearm plank with breathing core glow
  - crunch: Supine crunch curling towards knees
  - calf: Standing calf raise lifting onto toes
  - press: Overhead dumbbell press locking out
*/
function ExerciseFigure({
  anim,
  isPlaying,
}: {
  anim: Exercise["anim"];
  isPlaying: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center justify-center w-full py-4 min-h-[200px]">
      <svg
        viewBox="0 0 200 200"
        className="w-48 sm:w-56 h-auto text-navy overflow-visible"
        fill="none"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* 1. PUSH-UP */}
        {anim === "pushup" && (
          <g className={isPlaying ? "exercise-push" : ""}>
            <circle cx={145} cy={82} r={12} fill="#0D2951" />
            <line x1={135} y1={90} x2={60} y2={125} stroke="#0D2951" strokeWidth={6} />
            <polyline points="130,94 135,118 140,140" stroke="#FE9C5F" strokeWidth={5} />
            <line x1={60} y1={125} x2={40} y2={140} stroke="#64748B" strokeWidth={5} />
            <line x1={20} y1={142} x2={180} y2={142} stroke="#CBD5E1" strokeWidth={2} />
          </g>
        )}

        {/* 2. BICEP CURL */}
        {anim === "curl" && (
          <g>
            <circle cx={100} cy={35} r={12} fill="#0D2951" />
            <line x1={100} y1={47} x2={100} y2={110} stroke="#0D2951" strokeWidth={6} />
            <line x1={100} y1={65} x2={100} y2={92} stroke="#0D2951" strokeWidth={5} />
            {/* Dumbbell & Forearm Rotates */}
            <g className={isPlaying ? "exercise-curl" : ""}>
              <line x1={100} y1={92} x2={125} y2={68} stroke="#FE9C5F" strokeWidth={5} />
              <circle cx={127} cy={66} r={7} fill="#FE9C5F" stroke="none" />
              <line x1={123} y1={60} x2={131} y2={72} stroke="#0D2951" strokeWidth={3} />
            </g>
            <line x1={100} y1={65} x2={80} y2={105} stroke="#94A3B8" strokeWidth={4} />
            <line x1={100} y1={110} x2={85} y2={165} stroke="#94A3B8" strokeWidth={5} />
            <line x1={100} y1={110} x2={115} y2={165} stroke="#94A3B8" strokeWidth={5} />
            <line x1={50} y1={168} x2={150} y2={168} stroke="#CBD5E1" strokeWidth={2} />
          </g>
        )}

        {/* 3. SQUAT */}
        {anim === "squat" && (
          <g className={isPlaying ? "exercise-squat" : ""}>
            <circle cx={100} cy={40} r={12} fill="#0D2951" />
            <line x1={100} y1={52} x2={95} y2={105} stroke="#0D2951" strokeWidth={6} />
            <line x1={98} y1={68} x2={135} y2={68} stroke="#64748B" strokeWidth={4} />
            <line x1={95} y1={105} x2={122} y2={128} stroke="#FE9C5F" strokeWidth={6} />
            <line x1={122} y1={128} x2={115} y2={165} stroke="#FE9C5F" strokeWidth={5} />
            <line x1={50} y1={168} x2={150} y2={168} stroke="#CBD5E1" strokeWidth={2} />
          </g>
        )}

        {/* 4. LUNGE */}
        {anim === "lunge" && (
          <g className={isPlaying ? "exercise-lunge" : ""}>
            <circle cx={105} cy={42} r={12} fill="#0D2951" />
            <line x1={105} y1={54} x2={100} y2={110} stroke="#0D2951" strokeWidth={6} />
            {/* Front leg at 90 deg */}
            <line x1={100} y1={110} x2={130} y2={135} stroke="#FE9C5F" strokeWidth={6} />
            <line x1={130} y1={135} x2={130} y2={168} stroke="#FE9C5F" strokeWidth={5} />
            {/* Back leg dropping to floor */}
            <line x1={100} y1={110} x2={75} y2={145} stroke="#64748B" strokeWidth={5} />
            <line x1={75} y1={145} x2={60} y2={168} stroke="#64748B" strokeWidth={5} />
            <line x1={30} y1={170} x2={170} y2={170} stroke="#CBD5E1" strokeWidth={2} />
          </g>
        )}

        {/* 5. JUMP / HIGH KNEE */}
        {anim === "jump" && (
          <g className={isPlaying ? "exercise-highknee" : ""}>
            <circle cx={100} cy={35} r={12} fill="#0D2951" />
            <line x1={100} y1={47} x2={100} y2={105} stroke="#0D2951" strokeWidth={6} />
            {/* Pumping running arms */}
            <line x1={100} y1={65} x2={75} y2={55} stroke="#64748B" strokeWidth={4} />
            <line x1={100} y1={65} x2={125} y2={80} stroke="#64748B" strokeWidth={4} />
            {/* High Knee Drive (90 degree lift) */}
            <line x1={100} y1={105} x2={130} y2={105} stroke="#FE9C5F" strokeWidth={6} />
            <line x1={130} y1={105} x2={130} y2={140} stroke="#FE9C5F" strokeWidth={5} />
            {/* Supporting trailing leg */}
            <line x1={100} y1={105} x2={80} y2={165} stroke="#94A3B8" strokeWidth={5} />
            <line x1={40} y1={168} x2={160} y2={168} stroke="#CBD5E1" strokeWidth={2} />
          </g>
        )}

        {/* 6. DIPS */}
        {anim === "dip" && (
          <g className={isPlaying ? "exercise-dip" : ""}>
            <circle cx={100} cy={45} r={12} fill="#0D2951" />
            <line x1={100} y1={57} x2={100} y2={115} stroke="#0D2951" strokeWidth={6} />
            {/* Parallel bars */}
            <line x1={65} y1={95} x2={65} y2={160} stroke="#0D2951" strokeWidth={5} />
            <line x1={135} y1={95} x2={135} y2={160} stroke="#0D2951" strokeWidth={5} />
            {/* Flexing arms on bars */}
            <polyline points="100,75 75,75 70,95" stroke="#FE9C5F" strokeWidth={5} />
            <polyline points="100,75 125,75 130,95" stroke="#FE9C5F" strokeWidth={5} />
            {/* Bent knees hovering */}
            <line x1={100} y1={115} x2={110} y2={140} stroke="#64748B" strokeWidth={5} />
            <line x1={110} y1={140} x2={95} y2={155} stroke="#64748B" strokeWidth={4} />
          </g>
        )}

        {/* 7. PLANK */}
        {anim === "plank" && (
          <g className={isPlaying ? "exercise-plank" : ""}>
            <circle cx={155} cy={110} r={11} fill="#0D2951" />
            <line x1={145} y1={115} x2={55} y2={125} stroke="#0D2951" strokeWidth={6} />
            {/* Core tension glow indicator */}
            <circle cx={100} cy={120} r={16} stroke="#FE9C5F" strokeWidth={2.5} fill="#FE9C5F" fillOpacity={0.15} className="pulse-glow" />
            {/* Forearm planted */}
            <polyline points="140,118 145,138 160,138" stroke="#FE9C5F" strokeWidth={5} />
            {/* Feet planted */}
            <line x1={55} y1={125} x2={40} y2={138} stroke="#64748B" strokeWidth={5} />
            <line x1={20} y1={140} x2={180} y2={140} stroke="#CBD5E1" strokeWidth={2} />
          </g>
        )}

        {/* 8. CRUNCH / BICYCLE */}
        {anim === "crunch" && (
          <g>
            {/* Floor mat */}
            <line x1={30} y1={150} x2={170} y2={150} stroke="#CBD5E1" strokeWidth={2} />
            {/* Bent legs */}
            <polyline points="90,145 120,115 145,145" stroke="#64748B" strokeWidth={5} />
            {/* Torso & Head curling up */}
            <g className={isPlaying ? "exercise-crunch" : ""}>
              <circle cx={55} cy={110} r={11} fill="#0D2951" />
              <line x1={60} y1={120} x2={90} y2={145} stroke="#0D2951" strokeWidth={6} />
              <polyline points="65,120 50,110 65,100" stroke="#FE9C5F" strokeWidth={4} />
            </g>
          </g>
        )}

        {/* 9. CALF RAISE */}
        {anim === "calf" && (
          <g className={isPlaying ? "exercise-calf" : ""}>
            <circle cx={100} cy={35} r={12} fill="#0D2951" />
            <line x1={100} y1={47} x2={100} y2={110} stroke="#0D2951" strokeWidth={6} />
            <line x1={100} y1={65} x2={80} y2={95} stroke="#64748B" strokeWidth={4} />
            <line x1={100} y1={65} x2={120} y2={95} stroke="#64748B" strokeWidth={4} />
            {/* Standing legs */}
            <line x1={100} y1={110} x2={90} y2={155} stroke="#FE9C5F" strokeWidth={6} />
            <line x1={100} y1={110} x2={110} y2={155} stroke="#FE9C5F" strokeWidth={6} />
            {/* Feet elevated on balls of toes */}
            <polyline points="90,155 85,165 95,165" stroke="#0D2951" strokeWidth={4} />
            <polyline points="110,155 105,165 115,165" stroke="#0D2951" strokeWidth={4} />
            {/* Step platform */}
            <rect x="60" y="166" width="80" height="10" rx="3" fill="#CBD5E1" stroke="none" />
          </g>
        )}

        {/* 10. OVERHEAD PRESS */}
        {anim === "press" && (
          <g>
            <circle cx={100} cy={50} r={12} fill="#0D2951" />
            <line x1={100} y1={62} x2={100} y2={120} stroke="#0D2951" strokeWidth={6} />
            {/* Legs */}
            <line x1={100} y1={120} x2={85} y2={170} stroke="#94A3B8" strokeWidth={5} />
            <line x1={100} y1={120} x2={115} y2={170} stroke="#94A3B8" strokeWidth={5} />
            <line x1={50} y1={172} x2={150} y2={172} stroke="#CBD5E1" strokeWidth={2} />
            {/* Arms & Dumbbells pressing upward */}
            <g className={isPlaying ? "exercise-press" : ""}>
              <polyline points="100,75 75,70 75,40" stroke="#FE9C5F" strokeWidth={5} />
              <polyline points="100,75 125,70 125,40" stroke="#FE9C5F" strokeWidth={5} />
              <rect x="65" y="34" width="20" height="6" rx="2" fill="#0D2951" stroke="none" />
              <rect x="115" y="34" width="20" height="6" rx="2" fill="#0D2951" stroke="none" />
            </g>
          </g>
        )}

        {/* 11. YOGA: DOWNWARD-FACING DOG */}
        {anim === "downdog" && (
          <g className={isPlaying ? "animate-pulse" : ""}>
            <line x1={25} y1={158} x2={175} y2={158} stroke="#CBD5E1" strokeWidth={2} />
            <polyline points="45,155 100,62 150,155" stroke="#0D2951" strokeWidth={6} />
            <circle cx={126} cy={112} r={10} fill="#FE9C5F" stroke="none" />
            <line x1={100} y1={62} x2={150} y2={155} stroke="#FE9C5F" strokeWidth={5} />
          </g>
        )}

        {/* 12. YOGA: WARRIOR / CRESCENT */}
        {anim === "warrior" && (
          <g className={isPlaying ? "exercise-lunge" : ""}>
            <line x1={25} y1={168} x2={175} y2={168} stroke="#CBD5E1" strokeWidth={2} />
            <circle cx={100} cy={42} r={11} fill="#0D2951" />
            <line x1={100} y1={53} x2={100} y2={112} stroke="#0D2951" strokeWidth={6} />
            {/* Arms extended wide/up */}
            <line x1={60} y1={72} x2={140} y2={72} stroke="#FE9C5F" strokeWidth={5} />
            {/* Front bent knee & trailing straight leg */}
            <polyline points="100,112 132,126 132,166" stroke="#0D2951" strokeWidth={6} />
            <line x1={100} y1={112} x2={58} y2={166} stroke="#64748B" strokeWidth={5} />
          </g>
        )}

        {/* 13. YOGA: LOTUS / BREATHING */}
        {anim === "lotus" && (
          <g className={isPlaying ? "animate-pulse" : ""}>
            <line x1={35} y1={158} x2={165} y2={158} stroke="#CBD5E1" strokeWidth={2} />
            <circle cx={100} cy={58} r={12} fill="#0D2951" />
            <line x1={100} y1={70} x2={100} y2={125} stroke="#0D2951" strokeWidth={6} />
            {/* Crossed lotus legs */}
            <polyline points="62,150 100,128 138,150" stroke="#0D2951" strokeWidth={6} />
            {/* Arms resting on knees */}
            <polyline points="100,85 72,118 65,142" stroke="#FE9C5F" strokeWidth={4} />
            <polyline points="100,85 128,118 135,142" stroke="#FE9C5F" strokeWidth={4} />
          </g>
        )}
      </svg>

      {/* Cadence status badge */}
      <div className="mt-1 text-[10px] font-mono tracking-wider uppercase px-3 py-1 rounded-full bg-slate-100 text-navy font-bold border border-slate-200">
        {isPlaying ? `Movement Active &bull; ${anim.toUpperCase()}` : "Paused &bull; Ready to Move"}
      </div>
    </div>
  );
}

export default function ModulePlayerPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const mod = MODULES.find((m) => m.slug === slug) ?? MODULES[0];
  const [swappedExercises, setSwappedExercises] = useState<Record<string, Exercise>>({});
  const exercises = mod.exercises.map((ex) => swappedExercises[ex.id] ?? ex);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timerMode, setTimerMode] = useState<"work" | "rest" | "done">("work");
  const [timeLeft, setTimeLeft] = useState(exercises[0].durationSec);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [prWeight, setPrWeight] = useState("20");
  const [prReps, setPrReps] = useState("10");
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");
  const [prBanner, setPrBanner] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [showMobileTools, setShowMobileTools] = useState(false);
  const [showMobilePr, setShowMobilePr] = useState(false);
  const [inCameraPosture, setInCameraPosture] = useState(false);
  const [waitingForPosture, setWaitingForPosture] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [viewMode, setViewMode] = useState<"diagram" | "photo" | "camera">("photo");
  const [easyMode, setEasyMode] = useState(false);
  const [voiceCmdActive, setVoiceCmdActive] = useState(false);
  const [lastVoiceCmd, setLastVoiceCmd] = useState<string | null>(null);
  const [challengeTarget, setChallengeTarget] = useState<{ name: string; reps: number } | null>(null);
  const [sessionReps, setSessionReps] = useState(0);
  const [copiedChallenge, setCopiedChallenge] = useState(false);

  // Parse ?beat=Name:42reps challenge URL parameter & unit preference
  useEffect(() => {
    if (typeof window === "undefined") return;
    const u = loadUnitSystem();
    setUnitSystem(u);
    if (u === "imperial") setPrWeight("45");
    const rawBeat = new URLSearchParams(window.location.search).get("beat");
    if (rawBeat) {
      const match = rawBeat.match(/^(?:([^:]+):)?(\d+)/);
      if (match) {
        setChallengeTarget({
          name: decodeURIComponent(match[1] || "Friend"),
          reps: parseInt(match[2], 10),
        });
      }
    }
  }, []);

  // Hands-Free Web Speech Recognition ("Pause", "Resume", "Skip", "Next", "Camera")
  useEffect(() => {
    if (!voiceCmdActive || typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setLastVoiceCmd("Voice commands unsupported in this browser");
      setVoiceCmdActive(false);
      return;
    }

    const rec = new SpeechRec() as {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      start: () => void;
      stop: () => void;
    };
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onresult = (event) => {
      const idx = event.results.length - 1;
      const transcript = event.results[idx]?.[0]?.transcript?.toLowerCase().trim() || "";
      if (!transcript) return;
      setLastVoiceCmd(`"${transcript}"`);

      if (/(pause|stop|wait)/.test(transcript)) {
        setIsPlaying(false);
      } else if (/(resume|play|start|go)/.test(transcript)) {
        setIsPlaying(true);
      } else if (/(skip|next)/.test(transcript)) {
        handleSkip();
      } else if (/(camera|form)/.test(transcript)) {
        setViewMode((v) => (v === "camera" ? "photo" : "camera"));
      }
    };

    rec.onerror = () => {
      setVoiceCmdActive(false);
    };

    try {
      rec.start();
    } catch {
      // ignore already started
    }

    return () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    };
  }, [voiceCmdActive, timerMode, currentIndex]);

  const getEasyTip = (anim: Exercise["anim"]) => {
    switch (anim) {
      case "pushup":
        return "Easier: Drop to your knees or place hands on a sturdy bench/wall.";
      case "squat":
      case "lunge":
        return "Easier: Hold a chair or wall for balance and squat halfway down.";
      case "plank":
      case "downdog":
        return "Easier: Lower your knees to the mat and hold a steady breath.";
      case "dip":
        return "Easier: Bend your knees with feet flat on the floor to take off weight.";
      default:
        return "Easier: Slow down the pace, use lighter resistance, and shorten the hold.";
    }
  };

  const toggleEasyMode = () => {
    const next = !easyMode;
    setEasyMode(next);
    if (timerMode === "work" && !isPlaying) {
      setTimeLeft(
        next
          ? Math.max(15, Math.round(currentExercise.durationSec * 0.65))
          : currentExercise.durationSec
      );
    }
  };

  const triggerFlexCard = () => {
    const athlete = loadProfile()?.name || "Athlete";
    downloadWorkoutFlexCard({
      athleteName: athlete,
      moduleTitle: mod.title,
      category: mod.category,
      level: mod.level,
      durationMins: mod.durationMins,
      calories: mod.calories,
      drillsCompleted: Math.max(completedIds.length, 1),
      totalDrills: exercises.length,
      aiReps: sessionReps,
      prHighlight: prBanner,
    });
  };

  const shareChallengeLink = () => {
    if (typeof window === "undefined") return;
    const athlete = loadProfile()?.name || "Athlete";
    const score = Math.max(15, sessionReps || completedIds.length * 10 || 30);
    const url = `${window.location.origin}/modules/${mod.slug}?beat=${encodeURIComponent(athlete)}:${score}reps`;
    navigator.clipboard?.writeText(url);
    setCopiedChallenge(true);
    setTimeout(() => setCopiedChallenge(false), 2500);
  };

  const swapCurrentExercise = () => {
    const baseEx = mod.exercises[currentIndex];
    const currentEx = swappedExercises[baseEx.id] ?? baseEx;
    const pool = MODULES.filter((m) => m.category === mod.category || m.slug === mod.slug)
      .flatMap((m) => m.exercises)
      .filter((ex) => ex.id !== currentEx.id && ex.name !== currentEx.name);

    const uniquePool: Exercise[] = [];
    const seen = new Set<string>();
    for (const ex of pool) {
      if (!seen.has(ex.name)) {
        seen.add(ex.name);
        uniquePool.push(ex);
      }
    }

    if (uniquePool.length === 0) return;
    const alt = uniquePool[Math.floor(Math.random() * uniquePool.length)];
    setSwappedExercises((prev) => ({ ...prev, [baseEx.id]: alt }));
    if (!isPlaying && timerMode === "work") {
      setTimeLeft(easyMode ? Math.max(15, Math.round(alt.durationSec * 0.65)) : alt.durationSec);
    }
    if (voiceEnabled) {
      speakCue(`Swapped to ${alt.name}. ${alt.cue}`);
    }
  };

  const resetSwappedExercise = () => {
    const baseEx = mod.exercises[currentIndex];
    if (!swappedExercises[baseEx.id]) return;
    setSwappedExercises((prev) => {
      const next = { ...prev };
      delete next[baseEx.id];
      return next;
    });
    if (!isPlaying && timerMode === "work") {
      setTimeLeft(easyMode ? Math.max(15, Math.round(baseEx.durationSec * 0.65)) : baseEx.durationSec);
    }
  };

  const currentExercise = exercises[currentIndex];
  const totalSeconds = timerMode === "work" ? currentExercise.durationSec : currentExercise.restSec;
  const progressPercent = Math.round(((totalSeconds - timeLeft) / totalSeconds) * 100);

  // Announce first exercise once ready & stop speech automatically when exiting module
  useEffect(() => {
    if (voiceEnabled) {
      speakCue(`Starting ${mod.title}. First exercise is ${exercises[0].name}. ${exercises[0].cue}`);
    }
    const handleUnload = () => stopSpeech();
    window.addEventListener("pagehide", handleUnload);
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("pagehide", handleUnload);
      window.removeEventListener("beforeunload", handleUnload);
      stopSpeech();
    };
  }, []);

  // Timer logic
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev >= 2 && prev <= 4 && voiceEnabled) {
          playCountdownBeep(prev === 2 ? 880 : 660);
        }
        if (prev <= 1) {
          if (timerMode === "work") {
            // Work finished -> start rest
            triggerHaptic(30);
            setTimerMode("rest");
            if (!completedIds.includes(currentExercise.id)) {
              setCompletedIds((c) => [...c, currentExercise.id]);
            }
            if (voiceEnabled) {
              speakCue(`Set complete. Rest for ${currentExercise.restSec} seconds.`);
            }
            return currentExercise.restSec;
          } else {
            // Rest finished -> advance exercise
            triggerHaptic([40, 40, 80]);
            if (voiceEnabled) {
              playRestEndChime();
            }
            if (currentIndex < exercises.length - 1) {
              const nextIdx = currentIndex + 1;
              setCurrentIndex(nextIdx);
              setTimerMode("work");
              if (voiceEnabled) {
                speakCue(`Next exercise: ${exercises[nextIdx].name}. ${exercises[nextIdx].cue}`);
              }
              return exercises[nextIdx].durationSec;
            } else {
              setIsPlaying(false);
              setTimerMode("done");
              setIsFinished(true);
              triggerHaptic([50, 50, 100]);
              recordCompletedModule(mod.slug, mod.title, mod.durationMins, mod.calories, mod.category);
              confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
              if (voiceEnabled) {
                speakCue(`Module finished! Outstanding execution. All ${exercises.length} movements completed.`);
              }
              return 0;
            }
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, timerMode, currentIndex, currentExercise, exercises, voiceEnabled, completedIds]);

  // Keep phone screen awake during active workouts or AI Camera
  useEffect(() => {
    if (typeof window === "undefined" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;

    const acquire = async () => {
      if (!(isPlaying || viewMode === "camera")) return;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (cancelled && lock) {
          lock.release().catch(() => {});
        }
      } catch {
        // ignore if battery saver or unsupported
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible" && (isPlaying || viewMode === "camera")) {
        acquire();
      }
    };

    acquire();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      if (lock) {
        lock.release().catch(() => {});
      }
    };
  }, [isPlaying, viewMode]);

  // Keyboard shortcuts: Space = Play/Pause, S = Skip, Left/Right = Prev/Next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        handleSkip();
      } else if (e.key === "ArrowLeft" && currentIndex > 0) {
        e.preventDefault();
        goToExercise(currentIndex - 1);
      } else if (e.key === "ArrowRight" && currentIndex < exercises.length - 1) {
        e.preventDefault();
        goToExercise(currentIndex + 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const togglePlay = () => {
    if (isPlaying || waitingForPosture) {
      setIsPlaying(false);
      setWaitingForPosture(false);
      stopSpeech();
      return;
    }

    if (viewMode === "camera" && timerMode === "work" && !inCameraPosture) {
      setWaitingForPosture(true);
      if (voiceEnabled) {
        speakCue(`Get in posture first for ${currentExercise.name}.`);
      }
      return;
    }

    setWaitingForPosture(false);
    setIsPlaying(true);
    if (voiceEnabled) {
      speakCue(
        timerMode === "work"
          ? `Resuming ${currentExercise.name}. ${currentExercise.cue}`
          : `Rest active. Next up: ${exercises[currentIndex + 1]?.name || "Finish"}`
      );
    }
  };

  /* 
    SKIP FEATURE:
    - In "work" mode: skips current drill, marks completed, enters rest
    - In "rest" mode: skips rest duration immediately, starts next drill
  */
  const handleSkip = () => {
    if (timerMode === "work") {
      if (!completedIds.includes(currentExercise.id)) {
        setCompletedIds((c) => [...c, currentExercise.id]);
      }
      setTimerMode("rest");
      setTimeLeft(currentExercise.restSec);
      if (voiceEnabled) {
        speakCue(`Set skipped. Rest for ${currentExercise.restSec} seconds.`);
      }
    } else if (timerMode === "rest") {
      if (currentIndex < exercises.length - 1) {
        const nextIdx = currentIndex + 1;
        setCurrentIndex(nextIdx);
        setTimerMode("work");
        setTimeLeft(exercises[nextIdx].durationSec);
        if (voiceEnabled) {
          speakCue(`Skipping rest. Starting ${exercises[nextIdx].name}. ${exercises[nextIdx].cue}`);
        }
      } else {
        setIsPlaying(false);
        setTimerMode("done");
        setIsFinished(true);
        recordCompletedModule(mod.slug, mod.title, mod.durationMins, mod.calories, mod.category);
        if (voiceEnabled) {
          speakCue(`Module finished! All ${exercises.length} movements completed.`);
        }
      }
    }
  };

  const goToExercise = (idx: number) => {
    setCurrentIndex(idx);
    setTimerMode("work");
    setTimeLeft(exercises[idx].durationSec);
    setIsPlaying(false);
    if (voiceEnabled) {
      speakCue(`${exercises[idx].name}. ${exercises[idx].cue}`);
    }
  };

  const resetRoutine = () => {
    setCurrentIndex(0);
    setTimerMode("work");
    setTimeLeft(exercises[0].durationSec);
    setIsPlaying(false);
    setCompletedIds([]);
    setIsFinished(false);
    if (voiceEnabled) {
      speakCue(`Routine reset. Starting from ${exercises[0].name}.`);
    }
  };

  return (
    <div className="pt-14 sm:pt-16 bg-slate-50 text-navy min-h-screen pb-24 md:pb-12 overflow-x-clip">
      {/* Compact Sub-Header Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-14 sm:top-16 z-30 px-3 sm:px-6 py-2.5 sm:py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/modules"
              onClick={stopSpeech}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-slate-200 flex items-center justify-center text-navy hover:bg-slate-100 transition-colors flex-shrink-0"
              aria-label="Back to modules"
            >
              <ArrowLeft size={15} />
            </Link>

            <div className="min-w-0">
              <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {mod.category} &bull; {mod.level}
              </div>
              <h1 className="text-xs sm:text-base font-black uppercase tracking-tight text-navy truncate">
                {mod.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => {
                const nextMode = viewMode === "camera" ? "photo" : "camera";
                if (nextMode === "camera" && timerMode === "work") {
                  setIsPlaying(false);
                }
                setViewMode(nextMode);
              }}
              className={`px-2.5 sm:px-3 py-1.5 rounded-full border text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${viewMode === "camera"
                ? "bg-coral-dark text-white border-coral-dark"
                : "border-navy text-navy bg-white hover:bg-navy hover:text-white"
                }`}
              title="Toggle AI Camera Rep Counter"
            >
              <Camera size={13} />
              <span className="hidden sm:inline">AI Camera</span>
            </button>
            <button
              onClick={() => {
                const next = !voiceEnabled;
                setVoiceEnabled(next);
                if (!next) {
                  stopSpeech();
                } else {
                  speakCue(`${currentExercise.name}. ${currentExercise.cue}`);
                }
              }}
              className={`p-1.5 sm:p-2 rounded-full border transition-colors ${voiceEnabled
                ? "border-navy text-navy bg-navy/5"
                : "border-slate-200 text-slate-400 hover:text-navy"
                }`}
              title={voiceEnabled ? "Voice Cues Enabled" : "Voice Cues Muted"}
            >
              {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button
              type="button"
              onClick={() => setShowMobileTools((v) => !v)}
              className={`px-2.5 py-1.5 rounded-full border text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
                showMobileTools ? "bg-navy text-white border-navy" : "border-slate-200 text-navy hover:border-navy"
              }`}
              aria-label="More workout tools"
              aria-expanded={showMobileTools}
            >
              <MoreHorizontal size={14} />
              <span className="hidden sm:inline">Options</span>
            </button>
          </div>
        </div>
        {showMobileTools && (
          <div className="max-w-7xl mx-auto pt-2.5 mt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVoiceCmdActive((v) => !v)}
              className={`px-3 py-1.5 rounded-full border text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                voiceCmdActive ? "bg-emerald-500 text-white border-emerald-500" : "border-slate-200 text-navy bg-slate-50"
              }`}
            >
              {voiceCmdActive ? <Mic size={12} /> : <MicOff size={12} />}
              <span>{voiceCmdActive ? "Listening" : "Voice Cmd"}</span>
            </button>
            <button
              type="button"
              onClick={triggerFlexCard}
              className="px-3 py-1.5 rounded-full border border-slate-200 text-navy bg-slate-50 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1"
            >
              <Download size={12} />
              <span>Flex Card</span>
            </button>
            <button
              type="button"
              onClick={shareChallengeLink}
              className="px-3 py-1.5 rounded-full border border-slate-200 text-navy bg-slate-50 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1"
            >
              <Share2 size={12} className="text-coral" />
              <span>{copiedChallenge ? "Copied!" : "Challenge"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetRoutine();
                setShowMobileTools(false);
              }}
              className="px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 bg-slate-50 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1"
            >
              <RotateCcw size={12} />
              <span>Reset Workout</span>
            </button>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        <div className="lg:col-span-12">
          <MotivationQuoteBanner seed={`${mod.slug}-${currentIndex}`} />
        </div>
        {(challengeTarget || (voiceCmdActive && lastVoiceCmd)) && (
          <div className="lg:col-span-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-navy text-white rounded-2xl px-4 py-3 shadow-sm">
            {challengeTarget && (
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-1.5 text-coral">
                    <Trophy size={14} />
                    Challenge Mode: Beat {challengeTarget.name}&apos;s {challengeTarget.reps} Reps
                  </span>
                  <span className="font-mono">
                    {sessionReps} / {challengeTarget.reps}
                  </span>
                </div>
                <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-coral transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((sessionReps / challengeTarget.reps) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}
            {voiceCmdActive && (
              <div className="text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
                <Mic size={12} />
                <span>Say &ldquo;Pause&rdquo;, &ldquo;Resume&rdquo;, &ldquo;Skip&rdquo; {lastVoiceCmd ? `• Heard ${lastVoiceCmd}` : ""}</span>
              </div>
            )}
          </div>
        )}
        {/* 
          LEFT / CENTER COLUMN: 
          ATHLETIC VISUALIZER & BOTTOM FLOATING WORKOUT CARD
        */}
        <div className="lg:col-span-7 flex flex-col space-y-3 sm:space-y-4">
          {/* Dedicated Mode Switcher Bar (Unmissable, zero overlap) */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-2">
            <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-mono font-bold text-navy">
              Drill {currentIndex + 1} of {exercises.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setViewMode("photo")}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-colors ${viewMode === "photo" ? "bg-navy text-white" : "text-slate-600 hover:text-navy"
                  }`}
              >
                Form Photo
              </button>
              <button
                onClick={() => setViewMode("diagram")}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-colors ${viewMode === "diagram" ? "bg-navy text-white" : "text-slate-600 hover:text-navy"
                  }`}
              >
                Cadence
              </button>
              <button
                onClick={() => {
                  if (timerMode === "work") setIsPlaying(false);
                  setViewMode("camera");
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${viewMode === "camera"
                  ? "bg-coral-dark text-white"
                  : "bg-coral-light text-coral-dark hover:bg-coral-dark hover:text-white"
                  }`}
              >
                <Camera size={13} />
                <span className="sm:hidden">AI Camera</span>
                <span className="hidden sm:inline">AI Camera Rep Counter</span>
              </button>
            </div>
          </div>

          {/* Main Visualizer Stage */}
          <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl overflow-hidden relative min-h-[240px] sm:min-h-[380px] flex flex-col items-center justify-center p-3 sm:p-4">
            {/* Visual Media */}
            {viewMode === "photo" ? (
              <div className="w-full h-56 sm:h-80 lg:h-96 relative flex items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl">
                <img
                  src={currentExercise.img}
                  alt={currentExercise.name}
                  className="w-full h-full object-cover rounded-xl sm:rounded-2xl transition-all duration-500 filter contrast-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent rounded-xl sm:rounded-2xl" />
              </div>
            ) : viewMode === "camera" ? (
              <div className="w-full">
                <CameraFormTracker
                  exercise={currentExercise}
                  autoStart={viewMode === "camera"}
                  timerMode={timerMode}
                  isPlaying={isPlaying}
                  onPostureChange={setInCameraPosture}
                  onAutoStartWorkout={() => {
                    if (!isPlaying && timerMode === "work") {
                      if (waitingForPosture && voiceEnabled) {
                        speakCue("Posture locked. Starting timer.");
                      }
                      setWaitingForPosture(false);
                      setIsPlaying(true);
                    }
                  }}
                  onAutoPauseWorkout={() => {
                    if (isPlaying && timerMode === "work") {
                      setIsPlaying(false);
                      setWaitingForPosture(true);
                    }
                  }}
                  onVoiceFeedback={(cue) => {
                    if (voiceEnabled) speakCue(cue);
                  }}
                  onRepCounted={(r) => {
                    setPrReps(String(r));
                    setSessionReps((prev) => prev + 1);
                  }}
                />
              </div>
            ) : (
              <ExerciseFigure anim={currentExercise.anim} isPlaying={isPlaying} />
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm space-y-3 sm:space-y-4">
            <div className="flex items-start justify-between gap-3 sm:gap-4">
              <div className="space-y-1">
                <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Fitness Exercise &bull; {mod.category}
                </div>
                <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-navy leading-tight">
                  {currentExercise.name}
                </h2>
                <p className="text-xs text-slate-600 line-clamp-2 max-w-lg">
                  {currentExercise.desc}
                </p>
                {viewMode === "camera" && waitingForPosture && !isPlaying && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold uppercase tracking-wider mt-1">
                    Get in posture first &mdash; timer will start automatically
                  </div>
                )}
              </div>

              {/* Big Circular Action Play Button + Quick Skip Button */}
              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <button
                  onClick={togglePlay}
                  className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-coral text-white flex items-center justify-center shadow-lg active:scale-95 transition-all hover:bg-coral-dark"
                  aria-label={isPlaying ? "Pause workout" : "Play workout"}
                >
                  {isPlaying ? (
                    <Pause size={20} fill="white" />
                  ) : (
                    <Play size={20} fill="white" className="ml-0.5" />
                  )}
                </button>

                {/* Direct Skip Button */}
                <button
                  onClick={handleSkip}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-slate-200 bg-slate-50 text-navy flex items-center justify-center hover:bg-navy hover:text-white hover:border-navy transition-all active:scale-95 shadow-sm"
                  title={timerMode === "work" ? "Skip this exercise" : "Skip rest and start next drill"}
                  aria-label="Skip drill or rest"
                >
                  <FastForward size={15} />
                </button>
              </div>
            </div>

            {/* Date, Reps & Countdown Timer Row */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs font-mono text-slate-500">
                <span className="flex items-center gap-1 font-bold text-navy">
                  <Calendar size={13} />
                  {new Date().toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })}
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1">
                  <Clock size={13} />
                  {currentExercise.reps}
                </span>
              </div>

              {/* Digital Countdown */}
              <div className="flex items-baseline gap-1.5 font-mono">
                <span className="text-2xl sm:text-3xl font-black text-navy">
                  {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
                  {String(timeLeft % 60).padStart(2, "0")}
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  {timerMode === "work" ? "Active" : "Rest"}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Voice Coaching Guidance Cue Bar + Make Easier Toggle */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Volume2 size={16} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    &ldquo;{currentExercise.cue}&rdquo;
                  </p>
                </div>
                <button
                  onClick={() => speakCue(currentExercise.cue)}
                  className="text-[10px] font-bold uppercase tracking-wider text-navy hover:text-emerald-600 flex-shrink-0 pt-0.5"
                >
                  Replay Cue
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                <span className="text-[11px] text-slate-500">
                  {easyMode ? getEasyTip(currentExercise.anim) : "Feeling too hard or joint discomfort? Modify or swap."}
                </span>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={swapCurrentExercise}
                    className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white border border-slate-200 text-navy hover:border-navy transition-colors inline-flex items-center gap-1"
                    title="Swap to an alternative exercise for this muscle group"
                  >
                    <RefreshCw size={11} />
                    <span>Swap Exercise</span>
                  </button>
                  {swappedExercises[mod.exercises[currentIndex].id] && (
                    <button
                      type="button"
                      onClick={resetSwappedExercise}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-navy hover:bg-slate-300 transition-colors"
                    >
                      Restore
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={toggleEasyMode}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors flex-shrink-0 ${easyMode
                      ? "bg-coral text-white"
                      : "bg-white border border-slate-200 text-navy hover:border-navy"
                      }`}
                  >
                    {easyMode ? "Easier Mode: On" : "Make Easier"}
                  </button>
                </div>
              </div>
            </div>

            {/* Collapsible Live Set & Strength Score Logger */}
            <div>
              <button
                type="button"
                onClick={() => setShowMobilePr((v) => !v)}
                className="w-full py-2 px-3.5 rounded-xl bg-navy/5 border border-navy/10 text-[11px] font-bold uppercase tracking-wider text-navy flex items-center justify-between hover:bg-navy/10 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Dumbbell size={12} className="text-coral" />
                  <span>Log Lift / Personal Best</span>
                </span>
                <span>{showMobilePr ? "Hide" : "Open"}</span>
              </button>
            </div>
            {showMobilePr && (
            <div className="p-3.5 rounded-2xl bg-navy/5 border border-navy/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-navy flex items-center gap-1">
                  <Dumbbell size={12} className="text-coral" />
                  <span>Log Your Set &amp; Best Lift (Strength Score)</span>
                  <InfoTip
                    label="Strength Score"
                    text="Your estimated 1-rep max (e1RM) calculated from the weight and reps you log."
                  />
                </span>
                {prBanner && (
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    {prBanner}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
                  <input
                    type="number"
                    min="0"
                    value={prWeight}
                    onChange={(e) => setPrWeight(e.target.value)}
                    className="w-14 text-xs font-mono font-bold text-navy focus:outline-none"
                    aria-label={`Weight in ${unitSystem === "imperial" ? "lbs" : "kg"}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next: UnitSystem = unitSystem === "metric" ? "imperial" : "metric";
                      const num = parseFloat(prWeight) || 20;
                      setPrWeight(
                        next === "imperial"
                          ? String(Math.round(num * 2.20462))
                          : String(Math.round(num / 2.20462))
                      );
                      setUnitSystem(next);
                      saveUnitSystem(next);
                    }}
                    className="text-[10px] font-bold text-navy bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded transition-colors"
                    title="Switch between kg and lbs"
                  >
                    {unitSystem === "imperial" ? "lbs" : "kg"}
                  </button>
                </div>
                <span className="text-xs font-bold text-slate-400">&times;</span>
                <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
                  <input
                    type="number"
                    min="1"
                    value={prReps}
                    onChange={(e) => setPrReps(e.target.value)}
                    className="w-12 text-xs font-mono font-bold text-navy focus:outline-none"
                    aria-label="Repetitions"
                  />
                  <span className="text-[10px] font-bold text-slate-400">reps</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const rawW = parseFloat(prWeight);
                    const w = unitSystem === "imperial" ? lbsToKg(rawW) : rawW;
                    const r = parseInt(prReps, 10);
                    if (isNaN(w) || w <= 0 || isNaN(r) || r <= 0) {
                      setPrBanner("Enter weight & reps > 0");
                      return;
                    }
                    const res = recordPersonalRecord(currentExercise.id, w, r);
                    if (res.isNewPr) {
                      setPrBanner(`NEW PR! ${res.e1rm} kg Strength Score`);
                      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
                      if (voiceEnabled) speakCue(`New personal record! ${res.e1rm} kilograms strength score.`);
                    } else {
                      setPrBanner(`Logged ${res.e1rm} kg Strength Score`);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-navy text-white text-[11px] font-bold uppercase tracking-wider hover:bg-coral transition-colors ml-auto"
                >
                  Log Set
                </button>
              </div>
            </div>
            )}

            {/* Next / Previous & Skip Controls */}
            <div className="flex items-center justify-between pt-1 gap-2">
              <button
                onClick={() => currentIndex > 0 && goToExercise(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold uppercase tracking-wider text-navy hover:border-navy disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
              >
                <SkipBack size={13} />
                <span>Previous</span>
              </button>

              {/* Dedicated Text Skip Button */}
              <button
                onClick={handleSkip}
                className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-navy hover:text-white text-navy text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm"
              >
                <span>{timerMode === "work" ? "Skip Set" : "Skip Rest"}</span>
                <FastForward size={13} />
              </button>

              <button
                onClick={() => currentIndex < exercises.length - 1 && goToExercise(currentIndex + 1)}
                disabled={currentIndex === exercises.length - 1}
                className="px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold uppercase tracking-wider text-navy hover:border-navy disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
              >
                <span>Next</span>
                <SkipForward size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* 
          RIGHT COLUMN: MODULE PLAYLIST ORDER 
          Clean white list of all 10 drills
        */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-navy">
                Movement Sequence
              </h3>
              <div className="text-[11px] text-slate-400">
                {exercises.length} Total Exercises &bull; {mod.durationMins} min
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-navy bg-slate-100 px-3 py-1 rounded-full">
              {completedIds.length}/{exercises.length} Done
            </span>
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {exercises.map((item, idx) => {
              const isCurrent = idx === currentIndex;
              const isDone = completedIds.includes(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() => goToExercise(idx)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${isCurrent
                    ? "bg-navy text-white border-navy shadow-sm"
                    : isDone
                      ? "bg-emerald-50/60 border-emerald-200 text-slate-600"
                      : "bg-slate-50/50 border-slate-100 text-slate-700 hover:border-slate-300"
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full text-[11px] font-black flex items-center justify-center flex-shrink-0 ${isCurrent
                        ? "bg-white text-navy"
                        : isDone
                          ? "bg-emerald-500 text-white"
                          : "bg-white border border-slate-200 text-slate-500"
                        }`}
                    >
                      {isDone ? <CheckCircle2 size={14} /> : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold uppercase tracking-tight truncate">
                        {item.name}
                      </div>
                      <div
                        className={`text-[10px] truncate ${isCurrent ? "text-slate-200" : "text-slate-400"
                          }`}
                      >
                        {item.target}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-mono font-bold flex-shrink-0 ${isCurrent ? "text-slate-200" : "text-slate-400"
                      }`}
                  >
                    {item.durationSec}s
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
