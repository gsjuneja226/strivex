"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, CheckCircle2, ArrowRight, ArrowLeft, Play, X, Dumbbell, Calendar, Target } from "lucide-react";
import { MODULES } from "@/lib/modules";
import {
  loadProfile,
  saveProfile,
  logDailyWeight,
  loadUnitSystem,
  saveUnitSystem,
  lbsToKg,
  UnitSystem,
  ScheduledDay,
} from "@/lib/storage";

const GOALS = [
  { id: "Fat Loss", label: "Lose Fat & Tone", desc: "High-burn circuits + calorie deficit" },
  { id: "Lean Muscle & Energy", label: "Build Lean Muscle", desc: "Balanced hypertrophy + daily energy" },
  { id: "Strength & Power", label: "Get Stronger", desc: "Progressive resistance & compound lifts" },
  { id: "Flexibility & Mobility", label: "Flexibility & Recovery", desc: "Yoga flows, posture & core stability" },
];

const EQUIP_OPTIONS: { id: "without" | "with" | "mixed"; label: string; desc: string }[] = [
  { id: "without", label: "At Home (No Equipment)", desc: "Bodyweight only — zero gear needed" },
  { id: "with", label: "Gym / Dumbbells", desc: "Barbells, cables, and free weights" },
  { id: "mixed", label: "Hybrid Mix", desc: "Combine home & gym sessions" },
];

const DAYS_OPTIONS = [3, 4, 5, 6];

const WEEK_NAMES = [
  { day: "Mon", name: "Monday" },
  { day: "Tue", name: "Tuesday" },
  { day: "Wed", name: "Wednesday" },
  { day: "Thu", name: "Thursday" },
  { day: "Fri", name: "Friday" },
  { day: "Sat", name: "Saturday" },
  { day: "Sun", name: "Sunday" },
];

export function OnboardingWizard({
  forceOpen,
  onClose,
}: {
  forceOpen?: boolean;
  onClose?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [hasProfile, setHasProfile] = useState(true);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [goal, setGoal] = useState("Lean Muscle & Energy");
  const [equipPref, setEquipPref] = useState<"without" | "with" | "mixed">("without");
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [name, setName] = useState("");
  const [weightInput, setWeightInput] = useState("72");
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");
  const [savedTodayWorkout, setSavedTodayWorkout] = useState<ScheduledDay | null>(null);

  useEffect(() => {
    const existing = loadProfile();
    const u = loadUnitSystem();
    setUnitSystem(u);
    if (u === "imperial") setWeightInput("158");
    setHasProfile(!!existing);
    if (!existing || forceOpen) {
      setVisible(true);
    }
  }, [forceOpen]);

  const toggleUnit = (next: UnitSystem) => {
    if (next === unitSystem) return;
    const num = parseFloat(weightInput) || (unitSystem === "metric" ? 72 : 158);
    setWeightInput(
      next === "imperial" ? String(Math.round(num * 2.20462)) : String(Math.round(num / 2.20462))
    );
    setUnitSystem(next);
    saveUnitSystem(next);
  };

  const handleComplete = () => {
    const rawW = parseFloat(weightInput) || (unitSystem === "metric" ? 72 : 158);
    const weightKg = unitSystem === "imperial" ? lbsToKg(rawW) : rawW;

    const pool = MODULES.filter((m) => {
      if (equipPref === "without") return m.equipment.toLowerCase().includes("no equipment");
      if (equipPref === "with") return !m.equipment.toLowerCase().includes("no equipment");
      return true;
    });
    const activePool = pool.length >= 4 ? pool : MODULES;
    const recoveryMod =
      MODULES.find((m) => m.category === "Yoga" || m.category === "Mobility") || MODULES[0];

    const restIndices =
      daysPerWeek === 3
        ? new Set([1, 3, 5, 6])
        : daysPerWeek === 4
        ? new Set([2, 5, 6])
        : daysPerWeek === 5
        ? new Set([2, 6])
        : new Set([6]);

    let modCursor = 0;
    const schedule: ScheduledDay[] = WEEK_NAMES.map((d, idx) => {
      if (restIndices.has(idx)) {
        return {
          day: d.day,
          name: d.name,
          moduleTitle: recoveryMod.title,
          slug: recoveryMod.slug,
          category: recoveryMod.category,
          duration: `${recoveryMod.durationMins} min`,
          durationMins: recoveryMod.durationMins,
          calories: recoveryMod.calories,
          equipment: recoveryMod.equipment,
          level: recoveryMod.level,
          focus: "Active recovery & mobility",
          isRest: true,
        };
      }
      const chosen = activePool[modCursor % activePool.length];
      modCursor++;
      return {
        day: d.day,
        name: d.name,
        moduleTitle: chosen.title,
        slug: chosen.slug,
        category: chosen.category,
        duration: `${chosen.durationMins} min`,
        durationMins: chosen.durationMins,
        calories: chosen.calories,
        equipment: chosen.equipment,
        level: chosen.level,
        focus: chosen.subtitle,
      };
    });

    const baseKcal = Math.round(weightKg * 31);
    const calories =
      goal === "Fat Loss" ? baseKcal - 400 : goal === "Strength & Power" ? baseKcal + 250 : baseKcal;
    const protein = Math.round(weightKg * 2);
    const fat = Math.round((calories * 0.25) / 9);
    const carbs = Math.max(80, Math.round((calories - protein * 4 - fat * 9) / 4));

    saveProfile({
      name: name.trim() || "Athlete",
      height: "174",
      weight: String(weightKg),
      age: "27",
      sex: "male",
      goal,
      activityIdx: daysPerWeek >= 5 ? 3 : 2,
      equipPref,
      units: { height: unitSystem === "imperial" ? "ft" : "cm", weight: unitSystem === "imperial" ? "lbs" : "kg" },
      targets: { calories, protein, carbs, fat },
      schedule,
    });
    logDailyWeight(weightKg);

    const todayIdx = (new Date().getDay() + 6) % 7;
    setSavedTodayWorkout(schedule[todayIdx] || schedule[0]);
    setHasProfile(true);
    setStep(4);
  };

  if (!visible && !forceOpen) return null;

  const dismiss = () => {
    setVisible(false);
    onClose?.();
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="bg-gradient-to-br from-navy to-navy-dark text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-md border border-navy-light relative overflow-hidden">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss starter guide"
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
        >
          <X size={15} />
        </button>

        {step < 4 ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="px-2.5 py-0.5 rounded-full bg-coral text-white text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1">
                <Sparkles size={11} /> Start Here &bull; Step {step} of 3
              </span>
              <span className="text-xs text-slate-300">
                {hasProfile ? "Update your quick training plan in 30 seconds" : "Build your personalized 7-day plan in 30 seconds"}
              </span>
            </div>

            {step === 1 && (
              <div className="space-y-3">
                <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                  <Target size={20} className="text-coral shrink-0" />
                  1. What&apos;s Your Main Goal?
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setGoal(g.id);
                        setStep(2);
                      }}
                      className={`text-left p-3.5 rounded-2xl border transition-all ${
                        goal === g.id
                          ? "bg-white text-navy border-coral shadow-sm"
                          : "bg-white/10 text-white border-white/15 hover:bg-white/15"
                      }`}
                    >
                      <div className="text-xs font-black uppercase">{g.label}</div>
                      <div className={`text-[11px] mt-0.5 ${goal === g.id ? "text-slate-600" : "text-slate-300"}`}>
                        {g.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                  <Dumbbell size={20} className="text-coral shrink-0" />
                  2. Where Do You Work Out?
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {EQUIP_OPTIONS.map((eq) => (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => {
                        setEquipPref(eq.id);
                        setStep(3);
                      }}
                      className={`text-left p-4 rounded-2xl border transition-all ${
                        equipPref === eq.id
                          ? "bg-white text-navy border-coral shadow-sm"
                          : "bg-white/10 text-white border-white/15 hover:bg-white/15"
                      }`}
                    >
                      <div className="text-xs font-black uppercase">{eq.label}</div>
                      <div className={`text-[11px] mt-0.5 ${equipPref === eq.id ? "text-slate-600" : "text-slate-300"}`}>
                        {eq.desc}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white"
                >
                  <ArrowLeft size={13} /> Back
                </button>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                  <Calendar size={20} className="text-coral shrink-0" />
                  3. How Many Days Per Week?
                </h2>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDaysPerWeek(d)}
                      className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border transition-colors ${
                        daysPerWeek === d
                          ? "bg-coral text-white border-coral"
                          : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                      }`}
                    >
                      {d} Days / Week
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 max-w-2xl">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your first name (optional)"
                    className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-slate-300 focus:outline-none focus:border-coral"
                  />
                  <div className="flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-xl px-3 py-1.5">
                    <input
                      type="number"
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      aria-label="Current weight"
                      className="w-full bg-transparent text-xs font-bold text-white focus:outline-none"
                    />
                    <div className="flex bg-navy-dark rounded-lg p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleUnit("metric")}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          unitSystem === "metric" ? "bg-coral text-white" : "text-slate-300"
                        }`}
                      >
                        kg
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleUnit("imperial")}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          unitSystem === "imperial" ? "bg-coral text-white" : "text-slate-300"
                        }`}
                      >
                        lbs
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleComplete}
                    className="px-5 py-2.5 rounded-full bg-coral text-white text-xs font-black uppercase tracking-wider hover:bg-coral-dark transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Build My Plan</span>
                    <ArrowRight size={13} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white"
                >
                  <ArrowLeft size={13} /> Back
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-8">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-300">
                <CheckCircle2 size={15} />
                Your Custom 7-Day Plan Is Ready!
              </div>
              <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight">
                Today&apos;s Recommended Session: {savedTodayWorkout?.moduleTitle}
              </h2>
              <p className="text-xs text-slate-300">
                {savedTodayWorkout?.duration} &bull; {savedTodayWorkout?.calories} kcal &bull; {goal}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href={`/modules/${savedTodayWorkout?.slug || "chest-bodyweight-sculpt"}`}
                className="px-5 py-2.5 rounded-full bg-coral text-white text-xs font-black uppercase tracking-wider hover:bg-coral-dark transition-colors inline-flex items-center gap-1.5"
              >
                <Play size={12} fill="white" />
                <span>Start Today&apos;s Workout</span>
              </Link>
              <Link
                href="/dashboard"
                className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Open Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
