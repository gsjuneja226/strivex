"use client";
import React, { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, RotateCcw, RefreshCw, Activity, Maximize2, Minimize2 } from "lucide-react";
import type { Exercise } from "@/lib/modules";
import { triggerHaptic } from "@/lib/voice";

interface Landmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

type TrackingMode =
  | "squat_lunge"
  | "push_dip"
  | "curl"
  | "press"
  | "raise_fly"
  | "bridge_hinge"
  | "crunch"
  | "highknee"
  | "plank_hold"
  | "yoga_hold";

interface ExerciseRule {
  mode: TrackingMode;
  label: string;
  downThreshold: number;
  upThreshold: number;
  isHold: boolean;
  posture: "horizontal" | "standing" | "floor" | "any";
  equipmentLabel: string;
  setupTip: string;
}

function detectEquipmentLabel(exercise: Exercise): string {
  const text = `${exercise.name} ${exercise.desc}`.toLowerCase();
  if (text.includes("dumbbell") || text.includes("db ")) return "Dumbbells";
  if (text.includes("barbell")) return "Barbell";
  if (text.includes("kettlebell")) return "Kettlebell";
  if (text.includes("band")) return "Resistance Band";
  if (text.includes("cable")) return "Cable Machine";
  if (text.includes("chair") || text.includes("bench") || text.includes("dip")) return "Bench / Support";
  return "Bodyweight";
}

function parseTargetReps(exercise: Exercise): number {
  const m = exercise.reps.match(/(\d+)/);
  return m ? Math.max(1, parseInt(m[1], 10)) : 12;
}

function getExerciseRule(exercise: Exercise): ExerciseRule {
  const n = exercise.name.toLowerCase();
  const anim = exercise.anim;
  const equipmentLabel = detectEquipmentLabel(exercise);

  if (n.includes("lateral") || n.includes("fly") || (n.includes("raise") && !n.includes("calf") && !n.includes("leg"))) {
    return {
      mode: "raise_fly",
      label: "Shoulder Abduction",
      downThreshold: 25,
      upThreshold: 80,
      isHold: false,
      posture: "standing",
      equipmentLabel,
      setupTip: `Stand upright (${equipmentLabel}) with arms at sides`,
    };
  }

  if (n.includes("bridge") || n.includes("thrust") || n.includes("deadlift") || n.includes("hinge") || n.includes("good morning")) {
    const isFloor = n.includes("bridge") || n.includes("thrust");
    return {
      mode: "bridge_hinge",
      label: "Hip Extension Lockout",
      downThreshold: 115,
      upThreshold: 165,
      isHold: false,
      posture: isFloor ? "floor" : "standing",
      equipmentLabel,
      setupTip: isFloor
        ? "Lie on mat (side view) showing shoulder, hip, and knee"
        : `Stand side-on (${equipmentLabel}) showing shoulder, hip, and knee`,
    };
  }

  if (n.includes("row") || n.includes("pull") || n.includes("chin")) {
    return {
      mode: "curl",
      label: "Pull Contraction",
      downThreshold: 75,
      upThreshold: 150,
      isHold: false,
      posture: "standing",
      equipmentLabel,
      setupTip: `Stand/hinge (${equipmentLabel}) showing full elbow pull`,
    };
  }

  switch (anim) {
    case "squat":
    case "lunge":
    case "calf":
      return {
        mode: "squat_lunge",
        label: anim === "calf" ? "Ankle / Knee Extension" : "Lower Body Depth",
        downThreshold: anim === "calf" ? 150 : 110,
        upThreshold: anim === "calf" ? 172 : 155,
        isHold: false,
        posture: "standing",
        equipmentLabel,
        setupTip: `Stand full-body (${equipmentLabel}) so hips, knees, and ankles show`,
      };
    case "pushup":
    case "dip":
      return {
        mode: "push_dip",
        label: "Elbow Press Lockout",
        downThreshold: 100,
        upThreshold: 155,
        isHold: false,
        posture: anim === "pushup" ? "horizontal" : "any",
        equipmentLabel,
        setupTip:
          anim === "pushup"
            ? "Get in horizontal push-up stance (side view)"
            : `Side angle (${equipmentLabel}) showing shoulder, elbow, and wrist`,
      };
    case "curl":
      return {
        mode: "curl",
        label: "Bicep Peak Flexion",
        downThreshold: 65,
        upThreshold: 145,
        isHold: false,
        posture: "standing",
        equipmentLabel,
        setupTip: `Stand upright (${equipmentLabel}) with elbows pinned to sides`,
      };
    case "press":
      return {
        mode: "press",
        label: "Overhead Lockout",
        downThreshold: 95,
        upThreshold: 155,
        isHold: false,
        posture: "standing",
        equipmentLabel,
        setupTip: `Stand upright (${equipmentLabel}) with room to press overhead`,
      };
    case "crunch":
      return {
        mode: "crunch",
        label: "Torso Flexion",
        downThreshold: 100,
        upThreshold: 135,
        isHold: false,
        posture: "floor",
        equipmentLabel,
        setupTip: "Lie on floor (side view) showing shoulder, hip, and knee",
      };
    case "jump":
      return {
        mode: "highknee",
        label: "Knee Drive Height",
        downThreshold: 105,
        upThreshold: 150,
        isHold: false,
        posture: "standing",
        equipmentLabel,
        setupTip: "Stand facing camera with full legs visible",
      };
    case "plank":
      return {
        mode: "plank_hold",
        label: "Spine Alignment Hold",
        downThreshold: 152,
        upThreshold: 180,
        isHold: true,
        posture: "horizontal",
        equipmentLabel,
        setupTip: "Horizontal plank side view showing shoulder, hip, and ankle",
      };
    case "downdog":
    case "warrior":
    case "lotus":
      return {
        mode: "yoga_hold",
        label: "Pose Stability Hold",
        downThreshold: 80,
        upThreshold: 180,
        isHold: true,
        posture: "any",
        equipmentLabel: "Yoga Mat",
        setupTip: "Center full body on mat inside frame",
      };
    default:
      return {
        mode: "push_dip",
        label: "Movement Cadence",
        downThreshold: 105,
        upThreshold: 155,
        isHold: false,
        posture: "any",
        equipmentLabel,
        setupTip: "Position full active joints inside frame",
      };
  }
}

function evaluateAlignment(
  lm: Landmark[],
  rule: ExerciseRule,
  exercise: Exercise
): { aligned: boolean; error: string | null; chain: Landmark[] } {
  const leftSideVis = avgVis([lm[11], lm[23], lm[25]]);
  const rightSideVis = avgVis([lm[12], lm[24], lm[26]]);
  const useLeft = leftSideVis >= rightSideVis;

  const ear = useLeft ? lm[7] : lm[8];
  const shoulder = useLeft ? lm[11] : lm[12];
  const elbow = useLeft ? lm[13] : lm[14];
  const wrist = useLeft ? lm[15] : lm[16];
  const hip = useLeft ? lm[23] : lm[24];
  const knee = useLeft ? lm[25] : lm[26];
  const ankle = useLeft ? lm[27] : lm[28];

  const shoulderLevelDiff = Math.abs((lm[11]?.y ?? 0) - (lm[12]?.y ?? 0));
  const hipLevelDiff = Math.abs((lm[23]?.y ?? 0) - (lm[24]?.y ?? 0));

  // Yoga-specific alignment
  if (rule.mode === "yoga_hold") {
    if (exercise.anim === "downdog") {
      const chain = [wrist, shoulder, hip, knee, ankle];
      if (hip.y >= shoulder.y || hip.y >= ankle.y) {
        return { aligned: false, error: "Lift hips high into an inverted V-shape", chain };
      }
      return { aligned: true, error: null, chain };
    }
    if (exercise.anim === "lotus") {
      const chain = [ear, shoulder, hip];
      const spineAngle = calculateAngle(ear, shoulder, hip);
      if (spineAngle < 155) {
        return { aligned: false, error: "Sit tall — straighten spine & neck", chain };
      }
      if (shoulderLevelDiff > 0.06) {
        return { aligned: false, error: "Level both shoulders evenly", chain };
      }
      return { aligned: true, error: null, chain };
    }
    // Warrior / standing yoga flow
    const chain = [ear, shoulder, hip, knee, ankle];
    if (hip.y - shoulder.y < 0.10) {
      return { aligned: false, error: "Stand tall in warrior alignment", chain };
    }
    if (Math.abs(ear.x - hip.x) > 0.14) {
      return { aligned: false, error: "Stack head directly over hips", chain };
    }
    return { aligned: true, error: null, chain };
  }

  // Horizontal push-ups & planks
  if (rule.posture === "horizontal") {
    const chain = [ear, shoulder, hip, knee, ankle];
    if (Math.abs(shoulder.y - ankle.y) > 0.30 || Math.abs(shoulder.x - ankle.x) < 0.22) {
      return { aligned: false, error: "Get into horizontal push-up / plank line", chain };
    }
    const bodyLineAngle = calculateAngle(shoulder, hip, ankle);
    if (bodyLineAngle < 148) {
      return { aligned: false, error: "Align hips straight with shoulders & ankles", chain };
    }
    return { aligned: true, error: null, chain };
  }

  // Floor crunches & bridges
  if (rule.posture === "floor") {
    const chain = [shoulder, hip, knee, ankle];
    if (Math.abs(shoulder.y - hip.y) > 0.30) {
      return { aligned: false, error: "Lie down on mat / floor for this exercise", chain };
    }
    return { aligned: true, error: null, chain };
  }

  // Standing upper & lower body exercises
  if (rule.posture === "standing") {
    const isLower = rule.mode === "squat_lunge" || rule.mode === "highknee" || rule.mode === "bridge_hinge";
    const chain = isLower ? [ear, shoulder, hip, knee, ankle] : [ear, shoulder, hip, knee];

    if (hip.y - shoulder.y < 0.10) {
      return { aligned: false, error: "Stand upright in frame to align", chain };
    }

    const spineAngle = calculateAngle(ear, shoulder, hip);
    if (spineAngle < 148) {
      return { aligned: false, error: "Straighten back & keep head aligned", chain };
    }

    if (shoulderLevelDiff > 0.08 || (isLower && hipLevelDiff > 0.09)) {
      return { aligned: false, error: "Keep shoulders & hips level", chain };
    }

    return { aligned: true, error: null, chain };
  }

  return { aligned: true, error: null, chain: [shoulder, elbow, wrist] };
}

function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) angle = 360.0 - angle;
  return Math.round(angle);
}

function avgVis(pts: Landmark[]): number {
  return pts.reduce((acc, p) => acc + (p.visibility ?? 0.8), 0) / pts.length;
}

const SKELETON_CONNECTIONS: [number, number][] = [
  [11, 12], // shoulders
  [11, 23], // left torso
  [12, 24], // right torso
  [23, 24], // hips
  [11, 13], [13, 15], // left arm
  [12, 14], [14, 16], // right arm
  [23, 25], [25, 27], // left leg
  [24, 26], [26, 28], // right leg
];

export function CameraFormTracker({
  exercise,
  autoStart = false,
  timerMode = "work",
  isPlaying = true,
  onAutoStartWorkout,
  onAutoPauseWorkout,
  onPostureChange,
  onRepCounted,
  onVoiceFeedback,
}: {
  exercise: Exercise;
  autoStart?: boolean;
  timerMode?: "work" | "rest" | "done";
  isPlaying?: boolean;
  onAutoStartWorkout?: () => void;
  onAutoPauseWorkout?: () => void;
  onPostureChange?: (inPosture: boolean) => void;
  onRepCounted?: (reps: number) => void;
  onVoiceFeedback?: (cue: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const poseRef = useRef<unknown>(null);

  const [active, setActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [status, setStatus] = useState<string>("Ready to calibrate");
  const [formCue, setFormCue] = useState<string>("Step into frame");
  const [formGood, setFormGood] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [reps, setReps] = useState(0);
  const [holdSec, setHoldSec] = useState(0);
  const [angleDeg, setAngleDeg] = useState<number | null>(null);
  const [progressPct, setProgressPct] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const phaseRef = useRef<"ready" | "peak">("ready");
  const repsRef = useRef(0);
  const holdMsRef = useRef(0);
  const targetHitRef = useRef(false);
  const lastRepTsRef = useRef<number>(0);
  const peakEnteredTsRef = useRef<number>(0);
  const startYRef = useRef<number | null>(null);
  const peakYRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number>(0);
  const smoothAngleRef = useRef<number | null>(null);
  const exerciseRef = useRef<Exercise>(exercise);
  const facingRef = useRef<"user" | "environment">(facingMode);
  const startSeqRef = useRef(0);
  const isStartingRef = useRef(false);
  const timerModeRef = useRef(timerMode);
  const isPlayingRef = useRef(isPlaying);
  const onAutoStartRef = useRef(onAutoStartWorkout);
  const onAutoPauseRef = useRef(onAutoPauseWorkout);
  const onPostureChangeRef = useRef(onPostureChange);
  const onRepCountedRef = useRef(onRepCounted);
  const onVoiceFeedbackRef = useRef(onVoiceFeedback);
  const inPostureMsRef = useRef(0);
  const outOfPostureMsRef = useRef(0);

  useEffect(() => {
    timerModeRef.current = timerMode;
    isPlayingRef.current = isPlaying;
    onAutoStartRef.current = onAutoStartWorkout;
    onAutoPauseRef.current = onAutoPauseWorkout;
    onPostureChangeRef.current = onPostureChange;
    onRepCountedRef.current = onRepCounted;
    onVoiceFeedbackRef.current = onVoiceFeedback;
  }, [timerMode, isPlaying, onAutoStartWorkout, onAutoPauseWorkout, onPostureChange, onRepCounted, onVoiceFeedback]);

  useEffect(() => {
    exerciseRef.current = exercise;
    phaseRef.current = "ready";
    repsRef.current = 0;
    holdMsRef.current = 0;
    targetHitRef.current = false;
    peakEnteredTsRef.current = 0;
    startYRef.current = null;
    peakYRef.current = null;
    smoothAngleRef.current = null;
    setReps(0);
    setHoldSec(0);
    setAngleDeg(null);
    setProgressPct(0);
    const nextRule = getExerciseRule(exercise);
    setFormCue(nextRule.setupTip);
    setStatus(`Auto-configured: ${exercise.name} (${nextRule.label})`);
  }, [exercise]);

  useEffect(() => {
    facingRef.current = facingMode;
  }, [facingMode]);

  const stopCamera = () => {
    startSeqRef.current += 1;
    isStartingRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setActive(false);
    setStatus("Camera paused");
  };

  useEffect(() => {
    if (autoStart && !active && !streamRef.current && !isStartingRef.current) {
      startCamera(facingMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async (requestedFacing: "user" | "environment" = facingMode) => {
    if (isStartingRef.current) return;
    stopCamera();
    const seq = ++startSeqRef.current;
    isStartingRef.current = true;
    setError(null);
    setStatus("Loading AI Pose model...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: requestedFacing,
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      if (seq !== startSeqRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;

      if (videoRef.current) {
        const video = videoRef.current;
        video.srcObject = stream;
        if (video.readyState < 1) {
          await new Promise<void>((resolve) => {
            const onMeta = () => {
              video.removeEventListener("loadedmetadata", onMeta);
              resolve();
            };
            video.addEventListener("loadedmetadata", onMeta, { once: true });
            setTimeout(resolve, 1200);
          });
        }
        if (seq !== startSeqRef.current) return;
        try {
          await video.play();
        } catch (playErr) {
          const msg = playErr instanceof Error ? playErr.message : "";
          if (
            (playErr instanceof DOMException && playErr.name === "AbortError") ||
            msg.includes("interrupted by a new load request")
          ) {
            return;
          }
          throw playErr;
        }
      }

      if (seq !== startSeqRef.current) return;

      if (!poseRef.current) {
        const vision = await import("@mediapipe/tasks-vision");
        const fileset = await vision.FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        poseRef.current = await vision.PoseLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });
      }

      if (seq !== startSeqRef.current) return;
      isStartingRef.current = false;

      const poseLandmarker = poseRef.current as {
        detectForVideo: (v: HTMLVideoElement, t: number) => { landmarks?: Landmark[][] };
      };

      setActive(true);
      lastFrameTsRef.current = performance.now();
      setStatus(`Auto-configured: ${exerciseRef.current.name} (${getExerciseRule(exerciseRef.current).label})`);

      let lastVideoTime = -1;
      const renderLoop = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || !streamRef.current) return;

        const now = performance.now();
        const dt = Math.min(200, now - lastFrameTsRef.current);
        lastFrameTsRef.current = now;

        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          const vw = video.videoWidth || 640;
          const vh = video.videoHeight || 480;
          if (canvas.width !== vw || canvas.height !== vh) {
            canvas.width = vw;
            canvas.height = vh;
          }

          const ctx = canvas.getContext("2d");
          const result = poseLandmarker.detectForVideo(video, now);

          if (ctx) {
            ctx.clearRect(0, 0, vw, vh);
            const lm = result.landmarks?.[0];
            const rule = getExerciseRule(exerciseRef.current);

            if (timerModeRef.current === "rest") {
              setFormGood(true);
              setFormCue(`Rest Period — Next: ${exerciseRef.current.name}`);
              setProgressPct(0);
            } else if (!lm || lm.length < 29) {
              inPostureMsRef.current = 0;
              outOfPostureMsRef.current += dt;
              onPostureChangeRef.current?.(false);
              if (outOfPostureMsRef.current >= 1200 && isPlayingRef.current && timerModeRef.current === "work") {
                onAutoPauseRef.current?.();
              }
              setFormGood(false);
              setFormCue("Step back — body not detected");
              setAngleDeg(null);
            } else {
              // Pick active joint triplet based on exercise & higher visibility side
              let a: Landmark;
              let b: Landmark;
              let c: Landmark;

              if (rule.mode === "squat_lunge") {
                const left = [lm[23], lm[25], lm[27]];
                const right = [lm[24], lm[26], lm[28]];
                [a, b, c] = avgVis(left) >= avgVis(right) ? left : right;
              } else if (rule.mode === "highknee") {
                // Track hip angle (shoulder - hip - knee) on whichever leg lifts higher
                const leftHipAng = calculateAngle(lm[11], lm[23], lm[25]);
                const rightHipAng = calculateAngle(lm[12], lm[24], lm[26]);
                [a, b, c] =
                  leftHipAng <= rightHipAng
                    ? [lm[11], lm[23], lm[25]]
                    : [lm[12], lm[24], lm[26]];
              } else if (rule.mode === "raise_fly") {
                // Shoulder abduction: hip - shoulder - wrist
                const left = [lm[23], lm[11], lm[15]];
                const right = [lm[24], lm[12], lm[16]];
                [a, b, c] = avgVis(left) >= avgVis(right) ? left : right;
              } else if (rule.mode === "bridge_hinge") {
                // Hip hinge/extension: shoulder - hip - knee
                const left = [lm[11], lm[23], lm[25]];
                const right = [lm[12], lm[24], lm[26]];
                [a, b, c] = avgVis(left) >= avgVis(right) ? left : right;
              } else if (rule.mode === "crunch") {
                const left = [lm[11], lm[23], lm[25]];
                const right = [lm[12], lm[24], lm[26]];
                [a, b, c] = avgVis(left) >= avgVis(right) ? left : right;
              } else if (rule.mode === "plank_hold") {
                const left = [lm[11], lm[23], lm[27]];
                const right = [lm[12], lm[24], lm[28]];
                [a, b, c] = avgVis(left) >= avgVis(right) ? left : right;
              } else if (rule.mode === "yoga_hold") {
                if (exerciseRef.current.anim === "downdog") {
                  const left = [lm[15], lm[23], lm[27]];
                  const right = [lm[16], lm[24], lm[28]];
                  [a, b, c] = avgVis(left) >= avgVis(right) ? left : right;
                } else {
                  const left = [lm[23], lm[25], lm[27]];
                  const right = [lm[24], lm[26], lm[28]];
                  [a, b, c] = avgVis(left) >= avgVis(right) ? left : right;
                }
              } else {
                // push_dip, curl, press -> shoulder-elbow-wrist
                const left = [lm[11], lm[13], lm[15]];
                const right = [lm[12], lm[14], lm[16]];
                [a, b, c] = avgVis(left) >= avgVis(right) ? left : right;
              }

              const minVis = Math.min(a.visibility ?? 0, b.visibility ?? 0, c.visibility ?? 0);
              const inFrame = [a, b, c].every(
                (pt) => pt.x >= 0.02 && pt.x <= 0.98 && pt.y >= 0.02 && pt.y <= 0.98
              );
              const alignment = evaluateAlignment(lm, rule, exerciseRef.current);
              const isAligned = inFrame && minVis >= 0.65 && alignment.aligned;
              const targetReps = parseTargetReps(exerciseRef.current);
              const targetHoldSec = Math.max(15, exerciseRef.current.durationSec || 30);

              if (!inFrame || minVis < 0.65) {
                inPostureMsRef.current = 0;
                outOfPostureMsRef.current += dt;
                onPostureChangeRef.current?.(false);
                if (outOfPostureMsRef.current >= 1200 && isPlayingRef.current && timerModeRef.current === "work") {
                  onAutoPauseRef.current?.();
                }
                phaseRef.current = "ready";
                startYRef.current = null;
                peakYRef.current = null;
                setFormGood(false);
                setAngleDeg(null);
                setFormCue(
                  rule.mode === "squat_lunge" ||
                    rule.mode === "highknee" ||
                    rule.mode === "bridge_hinge" ||
                    rule.mode === "plank_hold"
                    ? "Full legs & hips must stay inside frame"
                    : "Keep full active joints inside camera frame"
                );
              } else if (!alignment.aligned) {
                inPostureMsRef.current = 0;
                outOfPostureMsRef.current += dt;
                onPostureChangeRef.current?.(false);
                if (outOfPostureMsRef.current >= 1200 && isPlayingRef.current && timerModeRef.current === "work") {
                  onAutoPauseRef.current?.();
                }
                phaseRef.current = "ready";
                startYRef.current = null;
                peakYRef.current = null;
                setFormGood(false);
                setAngleDeg(null);
                setFormCue(alignment.error || "Align body with green guide");
              } else {
                // Valid frame & green alignment detected: auto-start workout timer once steady
                outOfPostureMsRef.current = 0;
                inPostureMsRef.current += dt;
                onPostureChangeRef.current?.(true);
                if (inPostureMsRef.current >= 350 && !isPlayingRef.current && timerModeRef.current === "work") {
                  onAutoStartRef.current?.();
                }
                // Smooth angle with EMA to eliminate jitter
                const rawAngle = calculateAngle(a, b, c);
                const smoothed =
                  smoothAngleRef.current === null
                    ? rawAngle
                    : Math.round(smoothAngleRef.current * 0.65 + rawAngle * 0.35);
                smoothAngleRef.current = smoothed;
                setAngleDeg(smoothed);

                // Evaluate form & count reps or hold seconds
                if (rule.isHold) {
                  const inRange =
                    smoothed >= rule.downThreshold && smoothed <= rule.upThreshold;
                  setFormGood(inRange);
                  if (inRange) {
                    if (!isPlayingRef.current && timerModeRef.current === "work") {
                      onAutoStartRef.current?.();
                    }
                    holdMsRef.current += dt;
                    const secs = Math.floor(holdMsRef.current / 1000);
                    setHoldSec((prev) => {
                      if (secs !== prev && secs > 0) {
                        if (secs === targetHoldSec && !targetHitRef.current) {
                          targetHitRef.current = true;
                          triggerHaptic([40, 40, 80]);
                          onVoiceFeedbackRef.current?.(`Target ${targetHoldSec} seconds reached! Great hold.`);
                        } else if (secs % 10 === 0) {
                          onVoiceFeedbackRef.current?.(`${secs} seconds held. Keep steady.`);
                        }
                      }
                      return secs;
                    });
                    setFormCue(
                      secs >= targetHoldSec
                        ? "Target Reached! Great Hold"
                        : rule.mode === "plank_hold"
                        ? "Aligned — Keep Core Braced"
                        : "Steady Pose — Breathe Deeply"
                    );
                    setProgressPct(Math.min(100, Math.round((secs / targetHoldSec) * 100)));
                  } else {
                    setFormCue(
                      rule.mode === "plank_hold"
                        ? "Level hips in line with shoulders"
                        : "Hold steady inside target zone"
                    );
                    setProgressPct(40);
                  }
                } else if (rule.mode === "press" || rule.mode === "raise_fly" || rule.mode === "bridge_hinge") {
                  const pct = Math.min(
                    100,
                    Math.max(
                      0,
                      Math.round(
                        ((smoothed - rule.downThreshold) /
                          (rule.upThreshold - rule.downThreshold)) *
                          100
                      )
                    )
                  );
                  setProgressPct(pct);
                  const trackY = rule.mode === "bridge_hinge" ? b.y : c.y;
                  const minTravel = rule.mode === "bridge_hinge" ? 0.045 : 0.08;

                  if (smoothed <= rule.downThreshold && phaseRef.current === "ready") {
                    phaseRef.current = "peak";
                    peakEnteredTsRef.current = now;
                    startYRef.current = trackY;
                    setFormGood(false);
                    setFormCue(
                      rule.mode === "press"
                        ? "Press Overhead to Lockout"
                        : rule.mode === "raise_fly"
                        ? "Lift Arms Cleanly"
                        : "Drive Hips Up"
                    );
                  } else if (
                    smoothed >= rule.upThreshold &&
                    (rule.mode !== "press" || c.y < a.y) &&
                    phaseRef.current === "peak" &&
                    now - peakEnteredTsRef.current >= 180 &&
                    now - lastRepTsRef.current >= 850
                  ) {
                    const movedEnough =
                      startYRef.current !== null && Math.abs(trackY - startYRef.current) >= minTravel;
                    phaseRef.current = "ready";
                    if (!movedEnough) {
                      setFormGood(false);
                      setFormCue("Use full range of motion");
                    } else {
                      lastRepTsRef.current = now;
                      if (!isPlayingRef.current && timerModeRef.current === "work") {
                        onAutoStartRef.current?.();
                      }
                      repsRef.current += 1;
                      setReps(repsRef.current);
                      setFormGood(true);
                      if (repsRef.current === targetReps && !targetHitRef.current) {
                        targetHitRef.current = true;
                        setFormCue(`Target ${targetReps} Reps Hit!`);
                        triggerHaptic([40, 40, 80]);
                        onVoiceFeedbackRef.current?.(`Target ${targetReps} reps reached! Great set.`);
                      } else {
                        setFormCue(`Rep ${repsRef.current} Clean`);
                        triggerHaptic(25);
                        if (repsRef.current % 5 === 0) {
                          onVoiceFeedbackRef.current?.(`${repsRef.current} reps completed`);
                        }
                      }
                      onRepCountedRef.current?.(repsRef.current);
                    }
                  }
                } else {
                  const pct = Math.min(
                    100,
                    Math.max(
                      0,
                      Math.round(
                        ((rule.upThreshold - smoothed) /
                          (rule.upThreshold - rule.downThreshold)) *
                          100
                      )
                    )
                  );
                  setProgressPct(pct);

                  const trackY =
                    rule.mode === "squat_lunge" || rule.mode === "push_dip"
                      ? a.y
                      : c.y;
                  const minTravel =
                    rule.mode === "squat_lunge"
                      ? 0.05
                      : rule.mode === "push_dip"
                      ? 0.04
                      : 0.07;

                  if (phaseRef.current === "ready" && smoothed >= rule.upThreshold - 8) {
                    startYRef.current = startYRef.current === null ? trackY : Math.min(startYRef.current, trackY);
                  }

                  if (smoothed <= rule.downThreshold && phaseRef.current === "ready") {
                    if (!isPlayingRef.current && timerModeRef.current === "work") {
                      onAutoStartRef.current?.();
                    }
                    phaseRef.current = "peak";
                    peakEnteredTsRef.current = now;
                    peakYRef.current = trackY;
                    setFormGood(true);
                    setFormCue(
                      rule.mode === "curl"
                        ? "Peak Squeeze — Lower Slowly"
                        : "Great Depth — Drive Up!"
                    );
                  } else if (
                    smoothed >= rule.upThreshold &&
                    phaseRef.current === "peak" &&
                    now - peakEnteredTsRef.current >= 180 &&
                    now - lastRepTsRef.current >= 850
                  ) {
                    const movedEnough =
                      startYRef.current !== null &&
                      peakYRef.current !== null &&
                      Math.abs(peakYRef.current - startYRef.current) >= minTravel;
                    phaseRef.current = "ready";
                    startYRef.current = trackY;
                    peakYRef.current = null;
                    if (!movedEnough) {
                      setFormGood(false);
                      setFormCue("Move through full range of motion");
                    } else {
                      lastRepTsRef.current = now;
                      repsRef.current += 1;
                      setReps(repsRef.current);
                      setFormGood(true);
                      if (repsRef.current === targetReps && !targetHitRef.current) {
                        targetHitRef.current = true;
                        setFormCue(`Target ${targetReps} Reps Hit!`);
                        triggerHaptic([40, 40, 80]);
                        onVoiceFeedbackRef.current?.(`Target ${targetReps} reps reached! Great set.`);
                      } else {
                        setFormCue(`Rep ${repsRef.current} Clean`);
                        triggerHaptic(25);
                        if (repsRef.current % 5 === 0) {
                          onVoiceFeedbackRef.current?.(`${repsRef.current} reps`);
                        }
                      }
                      onRepCountedRef.current?.(repsRef.current);
                    }
                  } else if (phaseRef.current === "ready" && smoothed < rule.upThreshold - 15) {
                    setFormGood(false);
                    setFormCue(rule.mode === "curl" ? "Curl Higher" : "Go Deeper");
                  }
                }
              }

              // Draw Posture Alignment Chain (Green = Correct Posture, Red = Incorrect Posture)
              const alignColor = isAligned ? "#22C55E" : "#EF4444";
              const visibleChain = alignment.chain.filter(
                (pt) => pt && pt.x >= 0.01 && pt.x <= 0.99 && pt.y >= 0.01 && pt.y <= 0.99
              );

              ctx.save();
              ctx.globalAlpha = 1;
              ctx.lineCap = "round";
              ctx.lineJoin = "round";

              // Subtle dashed ideal target guide line
              if (visibleChain.length >= 2) {
                ctx.save();
                ctx.setLineDash([6, 6]);
                ctx.strokeStyle = isAligned
                  ? "rgba(34, 197, 94, 0.45)"
                  : "rgba(255, 255, 255, 0.35)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                if (rule.posture === "horizontal" || rule.posture === "floor") {
                  const avgY =
                    visibleChain.reduce((sum, pt) => sum + pt.y, 0) / visibleChain.length;
                  ctx.moveTo(visibleChain[0].x * vw, avgY * vh);
                  ctx.lineTo(visibleChain[visibleChain.length - 1].x * vw, avgY * vh);
                } else {
                  const anchorX = visibleChain[visibleChain.length - 1].x;
                  ctx.moveTo(anchorX * vw, visibleChain[0].y * vh);
                  ctx.lineTo(anchorX * vw, visibleChain[visibleChain.length - 1].y * vh);
                }
                ctx.stroke();
                ctx.restore();
              }

              // Solid alignment line connecting posture landmarks (Red = incorrect, Green = correct)
              ctx.strokeStyle = alignColor;
              ctx.fillStyle = alignColor;
              ctx.shadowColor = isAligned
                ? "rgba(34, 197, 94, 0.55)"
                : "rgba(239, 68, 68, 0.55)";
              ctx.shadowBlur = 10;
              ctx.lineWidth = 4.5;

              if (visibleChain.length >= 2) {
                ctx.beginPath();
                ctx.moveTo(visibleChain[0].x * vw, visibleChain[0].y * vh);
                for (let idx = 1; idx < visibleChain.length; idx++) {
                  ctx.lineTo(visibleChain[idx].x * vw, visibleChain[idx].y * vh);
                }
                ctx.stroke();
              }

              // Prominent alignment joint dots
              for (const pt of visibleChain) {
                ctx.beginPath();
                ctx.arc(pt.x * vw, pt.y * vh, 6.5, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }
          }
        }
        rafRef.current = requestAnimationFrame(renderLoop);
      };

      rafRef.current = requestAnimationFrame(renderLoop);
    } catch (err) {
      stopCamera();
      setError(
        err instanceof Error
          ? err.message
          : "Camera access denied or pose model unavailable offline."
      );
    }
  };

  const toggleFacing = () => {
    const next = facingMode === "user" ? "environment" : "user";
    setFacingMode(next);
    if (active) {
      startCamera(next);
    }
  };

  const rule = getExerciseRule(exercise);
  const targetReps = parseTargetReps(exercise);
  const targetHoldSec = Math.max(15, exercise.durationSec || 30);
  const mirrorClass = facingMode === "user" ? "scale-x-[-1]" : "";

  return (
    <div className="w-full space-y-2.5">
      {/* Match standard 4:3 webcam aspect ratio or Fullscreen across-the-room mode */}
      <div
        className={
          isFullscreen
            ? "fixed inset-0 z-50 bg-navy-dark flex items-center justify-center p-2 sm:p-4"
            : "relative w-full aspect-[4/3] max-h-[400px] bg-navy-dark rounded-2xl overflow-hidden border border-navy flex items-center justify-center mx-auto"
        }
      >
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-contain ${mirrorClass} ${active ? "block" : "hidden"}`}
        />
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full object-contain pointer-events-none ${mirrorClass} ${
            active ? "block" : "hidden"
          }`}
        />

        {!active && (
          <div className="text-center px-5 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mx-auto">
              <Camera size={24} className="text-coral" />
            </div>
            <div>
              <div className="text-sm font-black uppercase tracking-wider text-white">
                AI Pose &amp; {rule.isHold ? "Hold Timer" : "Rep Counter"}
              </div>
              <div className="text-[11px] font-mono text-coral mt-0.5">
                {rule.equipmentLabel} &bull; {rule.label}
              </div>
            </div>
            <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
              {rule.setupTip} for <span className="text-white font-semibold">{exercise.name}</span>.
            </p>
            {error && <p className="text-xs text-coral font-mono">{error}</p>}
            <button
              type="button"
              onClick={() => startCamera(facingMode)}
              className="px-6 py-2.5 rounded-full bg-coral hover:bg-coral-dark text-white text-xs font-black uppercase tracking-wider transition-colors shadow-md active:scale-95"
            >
              Enable AI Camera
            </button>
          </div>
        )}

        {active && (
          <>
            {/* Top HUD: Form Cue, Quality, Camera Flip, Fullscreen */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
              <div
                className={`px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider backdrop-blur-sm border flex items-center gap-1.5 ${
                  formGood
                    ? "bg-emerald-500/90 text-white border-emerald-400"
                    : "bg-navy-dark/85 text-white border-white/20"
                }`}
              >
                <Activity size={12} className={formGood ? "text-white" : "text-coral"} />
                <span className="truncate max-w-[160px] sm:max-w-xs">{formCue}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleFacing}
                  className="p-2 rounded-full bg-navy-dark/80 border border-white/20 text-white hover:bg-white hover:text-navy transition-colors"
                  title="Flip front / back camera"
                >
                  <RefreshCw size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen((f) => !f)}
                  className="p-2 rounded-full bg-navy-dark/80 border border-white/20 text-white hover:bg-white hover:text-navy transition-colors"
                  title={isFullscreen ? "Exit fullscreen" : "Fullscreen across-the-room mode"}
                >
                  {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                </button>
              </div>
            </div>

            {/* Bottom HUD: Reps/Hold Target, Angle Gauge, Controls */}
            <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-navy-dark/90 backdrop-blur-sm border border-white/15 rounded-xl px-3.5 py-2 text-white space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className={`font-black text-coral ${isFullscreen ? "text-2xl sm:text-4xl" : "text-sm"}`}>
                    {rule.isHold
                      ? `${holdSec} / ${targetHoldSec}s HOLD`
                      : `${reps} / ${targetReps} REPS`}
                  </span>
                  <span className="text-white/40">&bull;</span>
                  <span>{angleDeg !== null ? `${angleDeg}°` : "--°"}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      repsRef.current = 0;
                      holdMsRef.current = 0;
                      targetHitRef.current = false;
                      setReps(0);
                      setHoldSec(0);
                    }}
                    className="p-1.5 rounded-lg border border-white/20 hover:bg-white hover:text-navy transition-colors"
                    title="Reset counter"
                  >
                    <RotateCcw size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFullscreen(false);
                      stopCamera();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-coral-dark text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
                  >
                    <CameraOff size={11} />
                    <span>Stop</span>
                  </button>
                </div>
              </div>

              {/* Depth / Contraction Progress Gauge */}
              <div className="h-1 bg-white/15 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    formGood ? "bg-emerald-400" : "bg-coral"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 text-center">
        {status}
      </div>
    </div>
  );
}
