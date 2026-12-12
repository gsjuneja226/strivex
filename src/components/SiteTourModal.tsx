"use client";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface TourStep {
  selector: string;
  href: string;
  title: string;
  description: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    selector: '[data-tour="/modules"]',
    href: "/modules",
    title: "Guided Workouts & AI Camera",
    description:
      "You can click on Workouts to browse 39+ routines by muscle or equipment, with live timers, voice coaching, Swap Exercise, and AI Camera rep tracking.",
  },
  {
    selector: '[data-tour="/yoga"]',
    href: "/yoga",
    title: "Yoga & Calm Breathwork",
    description:
      "You can click on Yoga for guided flexibility flows and the Pranayama Sanctuary breathing pacer on recovery days or before sleep.",
  },
  {
    selector: '[data-tour="/lab"]',
    href: "/lab",
    title: "Test Your Form in AI Lab",
    description:
      "You can click on Form Lab to test live posture and joint-angle rep tracking in your browser before starting a full workout.",
  },
  {
    selector: '[data-tour="/dashboard"]',
    href: "/dashboard",
    title: "Track Progress, Weight & Streaks",
    description:
      "You can click on Progress to check off daily habits, log body weight, view your muscle recovery map, and track streaks (Sundays excluded, 3 restores/month).",
  },
  {
    selector: '[data-tour="/nutrition"]',
    href: "/nutrition",
    title: "Food, Fridge & Grocery List",
    description:
      "You can click on Food to track calories, turn ingredients in your fridge into high-protein meals, scan meals, and manage your Grocery List.",
  },
];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function SiteTourModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);

  const step = TOUR_STEPS[stepIdx];

  const measureTarget = useCallback(() => {
    if (typeof window === "undefined" || !open) return;
    const candidates = Array.from(document.querySelectorAll(step.selector)) as HTMLElement[];
    for (const el of candidates) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setTargetRect({
          top: Math.max(4, r.top - 6),
          left: Math.max(4, r.left - 10),
          width: r.width + 20,
          height: r.height + 12,
        });
        return;
      }
    }
    setTargetRect(null);
  }, [open, step.selector]);

  useEffect(() => {
    if (!open) return;
    measureTarget();
    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, { passive: true });
    return () => {
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget);
    };
  }, [open, measureTarget]);

  if (!open) return null;

  // Position Loom-style dark card below top targets (desktop) or above bottom targets (mobile)
  const isBottomTarget =
    typeof window !== "undefined" && targetRect ? targetRect.top > window.innerHeight * 0.5 : false;

  const cardStyle: React.CSSProperties = targetRect
    ? isBottomTarget
      ? {
          position: "fixed",
          bottom: Math.max(88, window.innerHeight - targetRect.top + 16),
          left: "50%",
          transform: "translateX(-50%)",
        }
      : {
          position: "fixed",
          top: Math.min(window.innerHeight - 250, targetRect.top + targetRect.height + 20),
          left: Math.min(Math.max(16, targetRect.left - 40), window.innerWidth - 396),
        }
    : {
        position: "fixed",
        bottom: "96px",
        left: "50%",
        transform: "translateX(-50%)",
      };

  return (
    <div
      className="fixed inset-0 z-[100]"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Site Tour"
    >
      {/* Dimmed backdrop when no element rect (mobile), or spotlight cutout on desktop */}
      {!targetRect && (
        <div
          className="fixed inset-0 bg-[#0F0E22]/75 backdrop-blur-[2px]"
          onClick={onClose}
        />
      )}

      {targetRect && (
        <>
          <div className="fixed inset-0" onClick={onClose} />
          <div
            className="fixed rounded-xl pointer-events-none transition-all duration-300"
            style={{
              top: targetRect.top,
              left: targetRect.left,
              width: targetRect.width,
              height: targetRect.height,
              boxShadow:
                "0 0 0 9999px rgba(15, 14, 34, 0.74), 0 0 24px 6px rgba(254, 156, 95, 0.75)",
              border: "2px solid #FFFFFF",
            }}
          />
        </>
      )}

      {/* Loom-style Dark Indigo Floating Card */}
      <div
        style={cardStyle}
        className="w-[calc(100vw-2rem)] max-w-[380px] rounded-2xl bg-[#1B1738] text-white p-6 shadow-2xl border border-white/10 space-y-4 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-2">
          <h3 className="text-lg font-bold tracking-tight text-white">
            {step.title}
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
            {step.description}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-3">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Prev
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (stepIdx < TOUR_STEPS.length - 1) {
                  setStepIdx((i) => i + 1);
                } else {
                  setStepIdx(0);
                  onClose();
                }
              }}
              className="px-5 py-2 rounded-full bg-white text-[#1B1738] text-xs font-bold hover:bg-coral hover:text-white transition-colors shadow-sm"
            >
              {stepIdx < TOUR_STEPS.length - 1 ? "Next" : "Done"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStepIdx(0);
                onClose();
              }}
              className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
            >
              Close
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href={step.href}
              onClick={onClose}
              className="text-[11px] font-bold text-coral hover:underline"
            >
              Open &rarr;
            </Link>
            <span className="text-xs font-mono text-slate-400">
              {stepIdx + 1}/{TOUR_STEPS.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
