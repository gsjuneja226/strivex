"use client";
import React, { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, RotateCcw } from "lucide-react";
import type { Exercise } from "@/lib/modules";

interface Landmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) angle = 360.0 - angle;
  return Math.round(angle);
}

export function CameraFormTracker({
  exercise,
  onRepCounted,
}: {
  exercise: Exercise;
  onRepCounted?: (reps: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [active, setActive] = useState(false);
  const [status, setStatus] = useState<string>("Ready to calibrate camera");
  const [error, setError] = useState<string | null>(null);
  const [reps, setReps] = useState(0);
  const [angleDeg, setAngleDeg] = useState<number | null>(null);
  const [phase, setPhase] = useState<"up" | "down">("up");

  const phaseRef = useRef<"up" | "down">("up");
  const repsRef = useRef(0);

  const isLowerBody =
    exercise.anim === "squat" ||
    exercise.anim === "lunge" ||
    exercise.anim === "jump" ||
    exercise.anim === "calf";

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
    setStatus("Camera stopped");
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setError(null);
    setStatus("Initializing pose model...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );
      const poseLandmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numPoses: 1,
      });

      setActive(true);
      setStatus(isLowerBody ? "Tracking knee & hip depth" : "Tracking elbow & shoulder flexion");

      let lastTime = -1;
      const renderLoop = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || !streamRef.current) return;

        if (video.readyState >= 2 && video.currentTime !== lastTime) {
          lastTime = video.currentTime;
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;

          const ctx = canvas.getContext("2d");
          const result = poseLandmarker.detectForVideo(video, performance.now());

          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const lm = result.landmarks?.[0] as Landmark[] | undefined;

            if (lm && lm.length >= 29) {
              // Choose left-side chain: lower body (23-25-27) or upper body (11-13-15)
              const [a, b, c] = isLowerBody ? [lm[23], lm[25], lm[27]] : [lm[11], lm[13], lm[15]];
              const deg = calculateAngle(a, b, c);
              setAngleDeg(deg);

              // Rep state machine
              if (deg < 98 && phaseRef.current === "up") {
                phaseRef.current = "down";
                setPhase("down");
              } else if (deg > 155 && phaseRef.current === "down") {
                phaseRef.current = "up";
                setPhase("up");
                repsRef.current += 1;
                setReps(repsRef.current);
                if (onRepCounted) onRepCounted(repsRef.current);
              }

              // Draw crisp geometric bones & joints
              ctx.strokeStyle = "#FFFFFF";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(a.x * canvas.width, a.y * canvas.height);
              ctx.lineTo(b.x * canvas.width, b.y * canvas.height);
              ctx.lineTo(c.x * canvas.width, c.y * canvas.height);
              ctx.stroke();

              for (const pt of [a, b, c]) {
                ctx.fillStyle = "#FE9C5F";
                ctx.beginPath();
                ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 7, 0, Math.PI * 2);
                ctx.fill();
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

  return (
    <div className="w-full space-y-3">
      <div className="relative w-full h-56 sm:h-80 lg:h-96 bg-navy-dark rounded-2xl overflow-hidden border border-navy flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover ${active ? "block" : "hidden"}`}
        />
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
            active ? "block" : "hidden"
          }`}
        />

        {!active && (
          <div className="text-center px-6 space-y-3">
            <Camera size={28} className="text-coral mx-auto" />
            <div className="text-sm font-bold uppercase tracking-wider text-white">
              AI Pose &amp; Rep Counter
            </div>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Runs locally in your browser. Tracks {isLowerBody ? "hip-knee-ankle" : "shoulder-elbow-wrist"} angles for {exercise.name}.
            </p>
            {error && <p className="text-xs text-coral font-mono">{error}</p>}
            <button
              type="button"
              onClick={startCamera}
              className="px-5 py-2.5 rounded-full bg-coral-dark hover:bg-white hover:text-navy text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Enable Camera Form
            </button>
          </div>
        )}

        {active && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-navy-dark/90 border border-white/20 rounded-xl px-3.5 py-2 text-white">
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="font-bold text-coral">{reps} REPS</span>
              <span>&bull;</span>
              <span>{angleDeg !== null ? `${angleDeg}°` : "--°"}</span>
              <span className="hidden sm:inline text-slate-300">
                ({phase === "down" ? "Depth Locked" : "Extend"})
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  repsRef.current = 0;
                  setReps(0);
                }}
                className="p-1.5 rounded-lg border border-white/20 hover:bg-white hover:text-navy transition-colors"
                title="Reset rep counter"
              >
                <RotateCcw size={13} />
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="px-2.5 py-1 rounded-lg bg-coral-dark text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
              >
                <CameraOff size={12} />
                <span>Stop</span>
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="text-[11px] font-mono text-slate-500 text-center">{status}</div>
    </div>
  );
}
