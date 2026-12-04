"use client";
import React, { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, RotateCcw, RefreshCw, Activity } from "lucide-react";
import type { Exercise } from "@/lib/modules";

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
  setupTip: string;
}

function getExerciseRule(anim: Exercise["anim"]): ExerciseRule {
  switch (anim) {
    case "squat":
    case "lunge":
    case "calf":
      return {
        mode: "squat_lunge",
        label: "Lower Body Depth",
        downThreshold: 110,
        upThreshold: 155,
        isHold: false,
        setupTip: "Step back so hips, knees, and ankles are visible",
      };
    case "pushup":
    case "dip":
      return {
        mode: "push_dip",
        label: "Elbow Press Lockout",
        downThreshold: 100,
        upThreshold: 155,
        isHold: false,
        setupTip: "Place phone at side angle showing shoulder, elbow, and wrist",
      };
    case "curl":
      return {
        mode: "curl",
        label: "Bicep Peak Flexion",
        downThreshold: 65,
        upThreshold: 145,
        isHold: false,
        setupTip: "Face camera or slight side angle with full arms visible",
      };
    case "press":
      return {
        mode: "press",
        label: "Overhead Lockout",
        downThreshold: 95,
        upThreshold: 155,
        isHold: false,
        setupTip: "Stand back so arms extend overhead inside frame",
      };
    case "crunch":
      return {
        mode: "crunch",
        label: "Torso Flexion",
        downThreshold: 100,
        upThreshold: 135,
        isHold: false,
        setupTip: "Place camera at side view showing shoulder, hip, and knee",
      };
    case "jump":
      return {
        mode: "highknee",
        label: "Knee Drive Height",
        downThreshold: 105,
        upThreshold: 150,
        isHold: false,
        setupTip: "Face camera with full legs visible",
      };
    case "plank":
      return {
        mode: "plank_hold",
        label: "Spine Alignment Hold",
        downThreshold: 152,
        upThreshold: 180,
        isHold: true,
        setupTip: "Side view showing shoulder, hip, and ankle in one line",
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
        setupTip: "Keep full body centered inside frame",
      };
    default:
      return {
        mode: "push_dip",
        label: "Movement Cadence",
        downThreshold: 105,
        upThreshold: 155,
        isHold: false,
        setupTip: "Position full active joints inside frame",
      };
  }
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
  onRepCounted,
  onVoiceFeedback,
}: {
  exercise: Exercise;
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
  const [ghostEnabled, setGhostEnabled] = useState(true);
  const [tempoAccuracy, setTempoAccuracy] = useState<number | null>(null);
  const [status, setStatus] = useState<string>("Ready to calibrate");
  const [formCue, setFormCue] = useState<string>("Step into frame");
  const [formGood, setFormGood] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [reps, setReps] = useState(0);
  const [holdSec, setHoldSec] = useState(0);
  const [angleDeg, setAngleDeg] = useState<number | null>(null);
  const [progressPct, setProgressPct] = useState(0);

  const phaseRef = useRef<"ready" | "peak">("ready");
  const repsRef = useRef(0);
  const holdMsRef = useRef(0);
  const lastFrameTsRef = useRef<number>(0);
  const lastRepTsRef = useRef<number>(0);
  const ghostEnabledRef = useRef<boolean>(true);
  const smoothAngleRef = useRef<number | null>(null);
  const exerciseRef = useRef<Exercise>(exercise);
  const facingRef = useRef<"user" | "environment">(facingMode);

  useEffect(() => {
    ghostEnabledRef.current = ghostEnabled;
  }, [ghostEnabled]);

  useEffect(() => {
    exerciseRef.current = exercise;
    phaseRef.current = "ready";
    repsRef.current = 0;
    holdMsRef.current = 0;
    smoothAngleRef.current = null;
    setReps(0);
    setHoldSec(0);
    setAngleDeg(null);
    setProgressPct(0);
    setFormCue(getExerciseRule(exercise.anim).setupTip);
  }, [exercise]);

  useEffect(() => {
    facingRef.current = facingMode;
  }, [facingMode]);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setActive(false);
    setStatus("Camera paused");
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async (requestedFacing: "user" | "environment" = facingMode) => {
    stopCamera();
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
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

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

      const poseLandmarker = poseRef.current as {
        detectForVideo: (v: HTMLVideoElement, t: number) => { landmarks?: Landmark[][] };
      };

      setActive(true);
      lastFrameTsRef.current = performance.now();
      setStatus(`Live tracking: ${getExerciseRule(exerciseRef.current.anim).label}`);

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
            const rule = getExerciseRule(exerciseRef.current.anim);

            if (!lm || lm.length < 29) {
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
                  holdMsRef.current += dt;
                  const secs = Math.floor(holdMsRef.current / 1000);
                  setHoldSec(secs);
                  setFormCue(
                    rule.mode === "plank_hold"
                      ? "Aligned — Keep Core Braced"
                      : "Steady Pose — Breathe Deeply"
                  );
                  setProgressPct(Math.min(100, Math.round((secs / 30) * 100)));
                } else {
                  setFormCue(
                    rule.mode === "plank_hold"
                      ? "Level hips in line with shoulders"
                      : "Hold steady inside target zone"
                  );
                  setProgressPct(40);
                }
              } else if (rule.mode === "press") {
                // Overhead press: peak is > upThreshold with wrist above shoulder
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
                if (smoothed < rule.downThreshold && phaseRef.current === "ready") {
                  phaseRef.current = "peak";
                  setFormGood(false);
                  setFormCue("Press Overhead to Lockout");
                } else if (
                  smoothed > rule.upThreshold &&
                  c.y < a.y &&
                  phaseRef.current === "peak"
                ) {
                  phaseRef.current = "ready";
                  repsRef.current += 1;
                  setReps(repsRef.current);
                  setFormGood(true);
                  setFormCue("Full Lockout — Control Down");
                  if (onRepCounted) onRepCounted(repsRef.current);
                  if (onVoiceFeedback && repsRef.current % 5 === 0) {
                    onVoiceFeedback(`${repsRef.current} reps completed`);
                  }
                }
              } else {
                // Flexion/depth exercises: ready = extended (> upThreshold), peak = contracted (< downThreshold)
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

                if (smoothed <= rule.downThreshold && phaseRef.current === "ready") {
                  phaseRef.current = "peak";
                  setFormGood(true);
                  setFormCue(
                    rule.mode === "curl"
                      ? "Peak Squeeze — Lower Slowly"
                      : "Great Depth — Drive Up!"
                  );
                } else if (smoothed >= rule.upThreshold && phaseRef.current === "peak") {
                  phaseRef.current = "ready";
                  repsRef.current += 1;
                  setReps(repsRef.current);
                  const repDur = lastRepTsRef.current ? (now - lastRepTsRef.current) / 1000 : 3.0;
                  lastRepTsRef.current = now;
                  const acc = Math.max(55, Math.min(100, Math.round(100 - Math.abs(repDur - 3.0) * 18)));
                  setTempoAccuracy(acc);
                  setFormGood(true);
                  setFormCue(`Rep ${repsRef.current} Clean`);
                  if (onRepCounted) onRepCounted(repsRef.current);
                  if (onVoiceFeedback && repsRef.current % 5 === 0) {
                    onVoiceFeedback(`${repsRef.current} reps`);
                  }
                } else if (phaseRef.current === "ready" && smoothed < rule.upThreshold - 15) {
                  setFormGood(false);
                  setFormCue(rule.mode === "curl" ? "Curl Higher" : "Go Deeper");
                }
              }

              // Draw full subtle body skeleton
              ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
              ctx.lineWidth = 3;
              for (const [i, j] of SKELETON_CONNECTIONS) {
                const p1 = lm[i];
                const p2 = lm[j];
                if ((p1.visibility ?? 0.7) > 0.35 && (p2.visibility ?? 0.7) > 0.35) {
                  ctx.beginPath();
                  ctx.moveTo(p1.x * vw, p1.y * vh);
                  ctx.lineTo(p2.x * vw, p2.y * vh);
                  ctx.stroke();
                }
              }

              // Highlight primary tracked chain in crisp Coral/Emerald
              ctx.strokeStyle = phaseRef.current === "peak" ? "#10B981" : "#FE9C5F";
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(a.x * vw, a.y * vh);
              ctx.lineTo(b.x * vw, b.y * vh);
              ctx.lineTo(c.x * vw, c.y * vh);
              ctx.stroke();

              for (const pt of [a, b, c]) {
                ctx.fillStyle = "#FFFFFF";
                ctx.beginPath();
                ctx.arc(pt.x * vw, pt.y * vh, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = phaseRef.current === "peak" ? "#10B981" : "#FE9C5F";
                ctx.beginPath();
                ctx.arc(pt.x * vw, pt.y * vh, 4.5, 0, Math.PI * 2);
                ctx.fill();
              }

              // Ghost Pacer Tempo Guide (3.0s cadence oscillation)
              if (ghostEnabledRef.current && !rule.isHold) {
                const cycle = (now % 3000) / 3000; // 0..1
                const ghostDepth = cycle < 0.6 ? cycle / 0.6 : 1 - (cycle - 0.6) / 0.4;
                const gx = vw * 0.12;
                const gyTop = vh * 0.25;
                const gyBot = vh * 0.72;
                const gy = gyTop + ghostDepth * (gyBot - gyTop);

                ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(gx, gyTop);
                ctx.lineTo(gx, gyBot);
                ctx.stroke();

                ctx.fillStyle = "rgba(254, 156, 95, 0.85)";
                ctx.beginPath();
                ctx.arc(gx, gy, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "#FFFFFF";
                ctx.lineWidth = 2;
                ctx.stroke();
              }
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

  const rule = getExerciseRule(exercise.anim);
  const mirrorClass = facingMode === "user" ? "scale-x-[-1]" : "";

  return (
    <div className="w-full space-y-2.5">
      {/* Match standard 4:3 webcam aspect ratio so skeleton aligns 1:1 with video */}
      <div className="relative w-full aspect-[4/3] max-h-[400px] bg-navy-dark rounded-2xl overflow-hidden border border-navy flex items-center justify-center mx-auto">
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
              <div className="text-[11px] font-mono text-coral mt-0.5">{rule.label}</div>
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
            {/* Top HUD: Form Cue & Camera Flip */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
              <div
                className={`px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider backdrop-blur-sm border flex items-center gap-1.5 ${
                  formGood
                    ? "bg-emerald-500/90 text-white border-emerald-400"
                    : "bg-navy-dark/85 text-white border-white/20"
                }`}
              >
                <Activity size={12} className={formGood ? "text-white" : "text-coral"} />
                <span className="truncate max-w-[180px] sm:max-w-xs">{formCue}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {!rule.isHold && (
                  <button
                    type="button"
                    onClick={() => setGhostEnabled((g) => !g)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                      ghostEnabled
                        ? "bg-coral text-white border-coral"
                        : "bg-navy-dark/80 text-white/70 border-white/20"
                    }`}
                  >
                    Ghost Pacer {tempoAccuracy !== null && ghostEnabled ? `• ${tempoAccuracy}%` : ""}
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleFacing}
                  className="p-2 rounded-full bg-navy-dark/80 border border-white/20 text-white hover:bg-white hover:text-navy transition-colors"
                  title="Flip front / back camera"
                >
                  <RefreshCw size={13} />
                </button>
              </div>
            </div>

            {/* Bottom HUD: Reps/Hold, Angle Gauge, Controls */}
            <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-navy-dark/90 backdrop-blur-sm border border-white/15 rounded-xl px-3.5 py-2 text-white space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="font-black text-coral text-sm">
                    {rule.isHold ? `${holdSec}s HOLD` : `${reps} REPS`}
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
                    onClick={stopCamera}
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
