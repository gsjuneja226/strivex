"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  ArrowLeft,
  ArrowRight,
  Dumbbell,
  Wind,
  Apple,
  Calendar,
  Activity,
  Camera,
  Sparkles,
} from "lucide-react";

interface TourStep {
  title: string;
  navTarget: string;
  href: string;
  description: string;
  actionHint: string;
  icon: React.ReactNode;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "1. Workouts & Guided Player",
    navTarget: "Top Bar → Workouts",
    href: "/modules",
    description:
      "You can click on Workouts to browse 39+ strength, fat-burn, and mobility routines filtered by body part or equipment.",
    actionHint: "Inside any workout you get live timers, voice coaching, Swap Exercise, Make Easier, and AI Camera rep counting.",
    icon: <Dumbbell size={22} className="text-coral" />,
  },
  {
    title: "2. Yoga & Calm Breathing",
    navTarget: "Top Bar → Yoga",
    href: "/yoga",
    description:
      "You can click on Yoga for guided flexibility flows and the Pranayama Sanctuary breathing pacer.",
    actionHint: "Use it on recovery days or before sleep with gentle audio cues and calming 432Hz sound.",
    icon: <Wind size={22} className="text-coral" />,
  },
  {
    title: "3. Food, Fridge & Grocery List",
    navTarget: "Top Bar → Food",
    href: "/nutrition",
    description:
      "You can click on Food to track daily calories, generate recipes from ingredients in your fridge, and manage your Grocery List.",
    actionHint: "Includes What's in My Fridge?, Snap-a-Meal Scanner, and Cultural Meal Plans.",
    icon: <Apple size={22} className="text-coral" />,
  },
  {
    title: "4. Custom Weekly Planner",
    navTarget: "Top Bar → Planner / Create Plan",
    href: "/scheduler",
    description:
      "You can click on Planner to enter your height, weight, and goal and auto-generate a personalized 7-day workout & calorie plan.",
    actionHint: "You can also copy/share your weekly plan to WhatsApp or print it in 1 click.",
    icon: <Calendar size={22} className="text-coral" />,
  },
  {
    title: "5. Progress, Streaks & Checklist",
    navTarget: "Top Bar → Progress",
    href: "/dashboard",
    description:
      "You can click on Progress to check off your 3 daily habits, log your body weight, and track your workout streak (Sundays excluded!).",
    actionHint: "Includes 3 monthly streak restores, muscle recovery map, and 1-click JSON backup/restore.",
    icon: <Activity size={22} className="text-coral" />,
  },
  {
    title: "6. AI Form Lab",
    navTarget: "Top Bar → Form Lab",
    href: "/lab",
    description:
      "You can click on Form Lab to test your camera posture tracking and joint-angle rep counter before starting a full workout.",
    actionHint: "Runs 100% privately in your browser — no video is ever uploaded.",
    icon: <Camera size={22} className="text-coral" />,
  },
];

export function SiteTourModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);

  if (!open) return null;

  const step = TOUR_STEPS[stepIdx];

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-dark/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Website Feature Demo Tour"
    >
      <div
        className="bg-white w-full max-w-lg rounded-3xl p-5 sm:p-7 shadow-2xl border border-slate-200 space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close demo tour"
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-navy hover:bg-slate-200 transition-colors"
        >
          <X size={16} />
        </button>

        {/* Progress Pills */}
        <div className="flex items-center gap-1.5 pr-10">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStepIdx(idx)}
              aria-label={`Go to step ${idx + 1}`}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx === stepIdx ? "bg-coral" : idx < stepIdx ? "bg-navy" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        {/* Highlighted Feature Card */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border-2 border-coral/60 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full bg-navy text-white text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5">
              <Sparkles size={11} className="text-coral" />
              {step.navTarget}
            </span>
            <span className="text-[11px] font-mono font-bold text-slate-400">
              {stepIdx + 1} / {TOUR_STEPS.length}
            </span>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-sm">
              {step.icon}
            </div>
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                {step.description}
              </p>
            </div>
          </div>

          <p className="text-[11px] sm:text-xs text-slate-500 bg-white rounded-xl p-3 border border-slate-200 leading-relaxed">
            {step.actionHint}
          </p>

          <Link
            href={step.href}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-coral-dark hover:text-navy transition-colors"
          >
            <span>Try This Feature Now</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Prev / Next Controls */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            disabled={stepIdx === 0}
            className="px-4 py-2.5 rounded-full border border-slate-200 text-xs font-bold uppercase tracking-wider text-navy hover:border-navy disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={13} />
            <span>Previous</span>
          </button>

          {stepIdx < TOUR_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
              className="px-6 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-coral-dark inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Next</span>
              <ArrowRight size={13} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-coral text-white text-xs font-black uppercase tracking-wider hover:bg-coral-dark transition-colors"
            >
              Finish Tour
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
