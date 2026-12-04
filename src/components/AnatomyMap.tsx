"use client";
import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Flame, Activity, Sparkles } from "lucide-react";
import { MODULES } from "@/lib/modules";

export type MuscleCategory =
  | "Chest"
  | "Biceps"
  | "Triceps"
  | "Shoulders"
  | "Back"
  | "Legs"
  | "Core";

interface MuscleInfo {
  id: MuscleCategory;
  label: string;
  biomechanics: string;
  keyLift: string;
  fiberFocus: string;
}

const MUSCLE_INFO: Record<MuscleCategory, MuscleInfo> = {
  Chest: {
    id: "Chest",
    label: "Pectoralis Major & Minor",
    biomechanics: "Horizontal adduction & shoulder flexion",
    keyLift: "Push-Ups, Incline Press, Dips",
    fiberFocus: "Sternal & Clavicular Heads",
  },
  Shoulders: {
    id: "Shoulders",
    label: "Anterior, Lateral & Rear Delts",
    biomechanics: "Glenohumeral abduction & overhead stability",
    keyLift: "Overhead Press, Lateral Raise, Pike Push-Up",
    fiberFocus: "3D Deltoid Cap & Rotator Cuff",
  },
  Biceps: {
    id: "Biceps",
    label: "Biceps Brachii & Brachialis",
    biomechanics: "Elbow flexion & forearm supination",
    keyLift: "Supinated Curl, Hammer Curl, Chin-Up",
    fiberFocus: "Long & Short Head Peak",
  },
  Triceps: {
    id: "Triceps",
    label: "Triceps Brachii (3 Heads)",
    biomechanics: "Elbow extension & lockout power",
    keyLift: "Parallel Dips, Diamond Push-Up, Overhead Ext.",
    fiberFocus: "Long, Lateral & Medial Heads",
  },
  Back: {
    id: "Back",
    label: "Latissimus Dorsi, Traps & Rhomboids",
    biomechanics: "Scapular retraction & vertical/horizontal pull",
    keyLift: "Rows, Pull-Downs, Face Pulls",
    fiberFocus: "V-Taper Width & Postural Density",
  },
  Core: {
    id: "Core",
    label: "Rectus Abdominis, Obliques & TVA",
    biomechanics: "Anti-extension, anti-rotation & spinal bracing",
    keyLift: "Hollow Hold, Plank, Hanging Knee Raise",
    fiberFocus: "Deep Transverse Bracing",
  },
  Legs: {
    id: "Legs",
    label: "Quadriceps, Hamstrings & Glutes",
    biomechanics: "Hip hinge, knee extension & triple extension",
    keyLift: "Squats, Bulgarian Split Squat, RDL",
    fiberFocus: "Lower-Body Power & Metabolic Output",
  },
};

export function AnatomyMap({
  selectedCategory,
  onSelectCategory,
  compact = false,
  fatiguedCategories = [],
}: {
  selectedCategory?: string;
  onSelectCategory?: (category: MuscleCategory) => void;
  compact?: boolean;
  fatiguedCategories?: string[];
}) {
  const [view, setView] = useState<"front" | "back">("front");
  const [active, setActive] = useState<MuscleCategory>(
    (selectedCategory && selectedCategory in MUSCLE_INFO
      ? selectedCategory
      : "Chest") as MuscleCategory
  );

  const handlePick = (cat: MuscleCategory) => {
    setActive(cat);
    if (onSelectCategory) onSelectCategory(cat);
  };

  const info = MUSCLE_INFO[active];
  const matchingModules = MODULES.filter((m) => m.category === active);
  const topModule = matchingModules[0];
  const isFatigued = (cat: MuscleCategory) => fatiguedCategories.includes(cat);

  const zoneFill = (cat: MuscleCategory) => {
    if (active === cat) return "#FE9C5F";
    if (isFatigued(cat)) return "rgba(254, 156, 95, 0.35)";
    return "rgba(13, 41, 81, 0.14)";
  };
  const zoneStroke = (cat: MuscleCategory) => {
    if (active === cat || isFatigued(cat)) return "#E27B3D";
    return "#0D2951";
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7">
      <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-10">
        {/* LEFT: Interactive SVG Body */}
        <div className="w-full lg:w-[320px] flex-shrink-0 flex flex-col items-center">
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-full border border-slate-200 mb-4">
            <button
              type="button"
              onClick={() => setView("front")}
              className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${
                view === "front" ? "bg-navy text-white" : "text-slate-600 hover:text-navy"
              }`}
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={() => setView("back")}
              className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${
                view === "back" ? "bg-navy text-white" : "text-slate-600 hover:text-navy"
              }`}
            >
              Posterior
            </button>
          </div>

          <div className="relative w-56 sm:w-64 h-72 sm:h-80 flex items-center justify-center bg-slate-50/70 rounded-2xl border border-slate-100 p-3">
            <svg viewBox="0 0 220 320" className="w-full h-full overflow-visible">
              {/* Head & Neck Silhouette */}
              <circle cx="110" cy="30" r="18" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
              <rect x="102" y="47" width="16" height="14" rx="4" fill="#E2E8F0" />

              {view === "front" ? (
                <g>
                  {/* Shoulders (Delts) */}
                  <g
                    onClick={() => handlePick("Shoulders")}
                    className="cursor-pointer transition-all"
                  >
                    <ellipse
                      cx="64"
                      cy="74"
                      rx="16"
                      ry="13"
                      fill={zoneFill("Shoulders")}
                      stroke={zoneStroke("Shoulders")}
                      strokeWidth="2"
                    />
                    <ellipse
                      cx="156"
                      cy="74"
                      rx="16"
                      ry="13"
                      fill={zoneFill("Shoulders")}
                      stroke={zoneStroke("Shoulders")}
                      strokeWidth="2"
                    />
                  </g>

                  {/* Chest (Pecs) */}
                  <g
                    onClick={() => handlePick("Chest")}
                    className="cursor-pointer transition-all"
                  >
                    <path
                      d="M78,66 Q110,60 142,66 L138,102 Q110,108 82,102 Z"
                      fill={zoneFill("Chest")}
                      stroke={zoneStroke("Chest")}
                      strokeWidth="2"
                    />
                  </g>

                  {/* Biceps */}
                  <g
                    onClick={() => handlePick("Biceps")}
                    className="cursor-pointer transition-all"
                  >
                    <rect
                      x="44"
                      y="90"
                      width="17"
                      height="44"
                      rx="8"
                      fill={zoneFill("Biceps")}
                      stroke={zoneStroke("Biceps")}
                      strokeWidth="2"
                    />
                    <rect
                      x="159"
                      y="90"
                      width="17"
                      height="44"
                      rx="8"
                      fill={zoneFill("Biceps")}
                      stroke={zoneStroke("Biceps")}
                      strokeWidth="2"
                    />
                  </g>

                  {/* Forearms (neutral) */}
                  <rect x="40" y="138" width="14" height="40" rx="6" fill="#E2E8F0" />
                  <rect x="166" y="138" width="14" height="40" rx="6" fill="#E2E8F0" />

                  {/* Core (Abs + Obliques) */}
                  <g
                    onClick={() => handlePick("Core")}
                    className="cursor-pointer transition-all"
                  >
                    <rect
                      x="86"
                      y="107"
                      width="48"
                      height="62"
                      rx="10"
                      fill={zoneFill("Core")}
                      stroke={zoneStroke("Core")}
                      strokeWidth="2"
                    />
                    <line x1="110" y1="110" x2="110" y2="165" stroke={zoneStroke("Core")} strokeWidth="1.5" strokeDasharray="3 3" />
                    <line x1="90" y1="128" x2="130" y2="128" stroke={zoneStroke("Core")} strokeWidth="1.5" strokeDasharray="3 3" />
                    <line x1="90" y1="146" x2="130" y2="146" stroke={zoneStroke("Core")} strokeWidth="1.5" strokeDasharray="3 3" />
                  </g>

                  {/* Legs (Quads) */}
                  <g
                    onClick={() => handlePick("Legs")}
                    className="cursor-pointer transition-all"
                  >
                    <rect
                      x="78"
                      y="175"
                      width="28"
                      height="76"
                      rx="12"
                      fill={zoneFill("Legs")}
                      stroke={zoneStroke("Legs")}
                      strokeWidth="2"
                    />
                    <rect
                      x="114"
                      y="175"
                      width="28"
                      height="76"
                      rx="12"
                      fill={zoneFill("Legs")}
                      stroke={zoneStroke("Legs")}
                      strokeWidth="2"
                    />
                  </g>
                  {/* Calves */}
                  <rect x="82" y="256" width="20" height="48" rx="8" fill="#E2E8F0" />
                  <rect x="118" y="256" width="20" height="48" rx="8" fill="#E2E8F0" />
                </g>
              ) : (
                <g>
                  {/* Rear Delts */}
                  <g
                    onClick={() => handlePick("Shoulders")}
                    className="cursor-pointer transition-all"
                  >
                    <ellipse
                      cx="64"
                      cy="74"
                      rx="16"
                      ry="13"
                      fill={zoneFill("Shoulders")}
                      stroke={zoneStroke("Shoulders")}
                      strokeWidth="2"
                    />
                    <ellipse
                      cx="156"
                      cy="74"
                      rx="16"
                      ry="13"
                      fill={zoneFill("Shoulders")}
                      stroke={zoneStroke("Shoulders")}
                      strokeWidth="2"
                    />
                  </g>

                  {/* Back (Lats & Traps) */}
                  <g
                    onClick={() => handlePick("Back")}
                    className="cursor-pointer transition-all"
                  >
                    <path
                      d="M76,62 L144,62 L134,136 Q110,145 86,136 Z"
                      fill={zoneFill("Back")}
                      stroke={zoneStroke("Back")}
                      strokeWidth="2"
                    />
                  </g>

                  {/* Triceps */}
                  <g
                    onClick={() => handlePick("Triceps")}
                    className="cursor-pointer transition-all"
                  >
                    <rect
                      x="44"
                      y="90"
                      width="17"
                      height="44"
                      rx="8"
                      fill={zoneFill("Triceps")}
                      stroke={zoneStroke("Triceps")}
                      strokeWidth="2"
                    />
                    <rect
                      x="159"
                      y="90"
                      width="17"
                      height="44"
                      rx="8"
                      fill={zoneFill("Triceps")}
                      stroke={zoneStroke("Triceps")}
                      strokeWidth="2"
                    />
                  </g>

                  {/* Lower Back / Core */}
                  <g
                    onClick={() => handlePick("Core")}
                    className="cursor-pointer transition-all"
                  >
                    <rect
                      x="88"
                      y="140"
                      width="44"
                      height="28"
                      rx="8"
                      fill={zoneFill("Core")}
                      stroke={zoneStroke("Core")}
                      strokeWidth="2"
                    />
                  </g>

                  {/* Glutes & Hamstrings */}
                  <g
                    onClick={() => handlePick("Legs")}
                    className="cursor-pointer transition-all"
                  >
                    <rect
                      x="78"
                      y="174"
                      width="28"
                      height="78"
                      rx="12"
                      fill={zoneFill("Legs")}
                      stroke={zoneStroke("Legs")}
                      strokeWidth="2"
                    />
                    <rect
                      x="114"
                      y="174"
                      width="28"
                      height="78"
                      rx="12"
                      fill={zoneFill("Legs")}
                      stroke={zoneStroke("Legs")}
                      strokeWidth="2"
                    />
                  </g>
                  <rect x="82" y="256" width="20" height="48" rx="8" fill="#E2E8F0" />
                  <rect x="118" y="256" width="20" height="48" rx="8" fill="#E2E8F0" />
                </g>
              )}
            </svg>
          </div>
          <p className="text-[11px] font-mono text-slate-400 mt-2">
            Tap any muscle group to inspect biomechanics
          </p>
        </div>

        {/* RIGHT: Muscle Telemetry & Direct Launch */}
        <div className="flex-1 w-full space-y-5">
          {/* Quick Pill Selector */}
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(MUSCLE_INFO) as MuscleCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  handlePick(cat);
                  if (cat === "Back" || cat === "Triceps") setView("back");
                  else if (cat === "Chest" || cat === "Biceps") setView("front");
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all ${
                  active === cat
                    ? "bg-coral text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-navy">
                <span className="font-serif italic font-normal text-coral-dark lowercase mr-2">Target:</span>
                {info.label}
              </h3>
              {fatiguedCategories.length > 0 && (
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    isFatigued(active)
                      ? "bg-coral/15 text-coral-dark border border-coral/30"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  }`}
                >
                  {isFatigued(active) ? "Recovering (48h)" : "Recovered & Ready"}
                </span>
              )}
            </div>

            {!compact && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Biomechanics
                  </div>
                  <div className="text-xs font-bold text-navy mt-1">{info.biomechanics}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Fiber Focus
                  </div>
                  <div className="text-xs font-bold text-navy mt-1">{info.fiberFocus}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Primary Lifts
                  </div>
                  <div className="text-xs font-bold text-navy mt-1">{info.keyLift}</div>
                </div>
              </div>
            )}

            {/* Featured Protocol for this Muscle */}
            {topModule && (
              <div className="p-4 sm:p-5 rounded-2xl bg-navy text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-coral">
                    <Activity size={12} />
                    <span>
                      {matchingModules.length} Protocols Available &bull; {topModule.level}
                    </span>
                  </div>
                  <div className="text-base sm:text-lg font-black uppercase tracking-tight">
                    {topModule.title}
                  </div>
                  <div className="text-xs text-slate-300 flex items-center gap-3">
                    <span>{topModule.durationMins} min</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1 text-coral">
                      <Flame size={12} /> {topModule.calories} kcal
                    </span>
                    <span>&bull;</span>
                    <span>{topModule.exercises.length} Drills</span>
                  </div>
                </div>

                <Link
                  href={`/modules/${topModule.slug}`}
                  className="px-5 py-3 rounded-full bg-coral-dark text-white text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-navy transition-colors flex items-center justify-center gap-2 flex-shrink-0"
                >
                  <span>Start Protocol</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
