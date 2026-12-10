"use client";
import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Clock,
  Flame,
  Play,
  ChevronRight,
  Printer,
  Sparkles,
  Share2,
  Check,
} from "lucide-react";
import { MODULES, Module } from "@/lib/modules";
import { loadProfile, saveProfile } from "@/lib/storage";

type Units = { height: "cm" | "ft"; weight: "kg" | "lbs" };
type EquipPref = "without" | "with" | "mixed";

interface DayPlan {
  day: string;
  name: string;
  moduleTitle: string;
  slug: string;
  category: string;
  duration: string;
  durationMins: number;
  calories: number;
  equipment: string;
  level: string;
  focus: string;
  isRest?: boolean;
}

const DAYS_META = [
  { day: "Mon", name: "Monday" },
  { day: "Tue", name: "Tuesday" },
  { day: "Wed", name: "Wednesday" },
  { day: "Thu", name: "Thursday" },
  { day: "Fri", name: "Friday" },
  { day: "Sat", name: "Saturday" },
  { day: "Sun", name: "Sunday" },
];

const GOALS = [
  { id: "hypertrophy", label: "Build Muscle", desc: "Progressive tension & volume" },
  { id: "fat_loss", label: "Fat Loss", desc: "High-burn conditioning & intervals" },
  { id: "calisthenics", label: "Bodyweight Strength", desc: "Relative strength & core control" },
  { id: "mobility", label: "Yoga & Mobility", desc: "Flow, posture & joint recovery" },
];

const ACTIVITY_LEVELS = [
  { label: "3 Days / Wk", days: 3, mult: 1.375, desc: "Light active" },
  { label: "5 Days / Wk", days: 5, mult: 1.55, desc: "Moderate active" },
  { label: "6 Days / Wk", days: 6, mult: 1.725, desc: "High output" },
];

const EQUIPMENT_PREFS: { id: EquipPref; label: string }[] = [
  { id: "without", label: "No Equipment" },
  { id: "with", label: "With Dumbbells" },
  { id: "mixed", label: "Mixed / All" },
];

function generatePersonalizedSchedule(params: {
  goalId: string;
  trainingDays: number;
  equipPref: EquipPref;
  bmi: number;
  age: number;
}): DayPlan[] {
  const { goalId, trainingDays, equipPref, bmi, age } = params;

  // Determine recommended difficulty based on user BMI & age
  const targetLevel: Module["level"] =
    age >= 50 || bmi >= 29 || bmi < 18
      ? "Beginner"
      : bmi <= 25 && age <= 38
      ? "Intermediate"
      : "Beginner";

  // Filter catalog by equipment preference
  const equipMatches = (m: Module) => {
    if (equipPref === "without") return m.equipment === "bodyweight";
    if (equipPref === "with") return m.equipment === "dumbbells" || m.equipment === "mixed";
    return true;
  };

  // Preferred category rotation per goal
  const goalCategories: Record<string, string[]> = {
    hypertrophy: ["Chest", "Back", "Legs", "Shoulders", "Biceps", "Triceps", "Core"],
    fat_loss: ["Conditioning", "Legs", "Core", "Chest", "Back", "Conditioning"],
    calisthenics: ["Chest", "Legs", "Core", "Triceps", "Back", "Shoulders"],
    mobility: ["Yoga", "Mobility", "Core", "Yoga", "Mobility", "Yoga"],
  };

  const restModules = MODULES.filter((m) => m.category === "Yoga" || m.category === "Mobility");
  const cats = goalCategories[goalId] || goalCategories.hypertrophy;
  const usedSlugs = new Set<string>();

  // Which indices of the 7-day week are active training days
  const activeDayIndices =
    trainingDays === 3
      ? [0, 2, 4] // Mon, Wed, Fri
      : trainingDays === 5
      ? [0, 1, 2, 4, 5] // Mon, Tue, Wed, Fri, Sat
      : [0, 1, 2, 3, 4, 5]; // Mon-Sat

  let catCursor = 0;

  return DAYS_META.map((d, idx) => {
    const isTrainingDay = activeDayIndices.includes(idx);

    if (!isTrainingDay) {
      const restMod =
        restModules[(idx + (goalId === "mobility" ? 1 : 0)) % restModules.length] || MODULES[0];
      return {
        day: d.day,
        name: d.name,
        moduleTitle: restMod.title,
        slug: restMod.slug,
        category: restMod.category,
        duration: `${restMod.durationMins} min`,
        durationMins: restMod.durationMins,
        calories: restMod.calories,
        equipment: "No Equipment",
        level: restMod.level,
        focus: `Active recovery & parasympathetic reset (${restMod.subtitle})`,
        isRest: true,
      };
    }

    const desiredCat = cats[catCursor % cats.length];
    catCursor++;

    // Find best matching module from catalog
    const pool = MODULES.filter((m) => m.category === desiredCat && equipMatches(m));
    const fallbackPool =
      pool.length > 0 ? pool : MODULES.filter((m) => equipMatches(m) && m.category !== "Yoga");

    const preferred =
      fallbackPool.find((m) => m.level === targetLevel && !usedSlugs.has(m.slug)) ||
      fallbackPool.find((m) => !usedSlugs.has(m.slug)) ||
      fallbackPool[0] ||
      MODULES[0];

    usedSlugs.add(preferred.slug);

    return {
      day: d.day,
      name: d.name,
      moduleTitle: preferred.title,
      slug: preferred.slug,
      category: preferred.category,
      duration: `${preferred.durationMins} min`,
      durationMins: preferred.durationMins,
      calories: preferred.calories,
      equipment: preferred.equipment === "bodyweight" ? "No Equipment" : "Dumbbells / Mixed",
      level: preferred.level,
      focus: preferred.subtitle,
      isRest: false,
    };
  });
}

export default function SchedulerPage() {
  const [name, setName] = useState("Athlete");
  const [units, setUnits] = useState<Units>({ height: "cm", weight: "kg" });
  const [height, setHeight] = useState("178");
  const [weight, setWeight] = useState("75");
  const [age, setAge] = useState("26");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [goal, setGoal] = useState("hypertrophy");
  const [activityIdx, setActivityIdx] = useState(1);
  const [equipPref, setEquipPref] = useState<EquipPref>("mixed");
  const [selectedDayTab, setSelectedDayTab] = useState("Mon");
  const [mobileSection, setMobileSection] = useState<"inputs" | "plan">("inputs");
  const [hydrated, setHydrated] = useState(false);
  const [coachPrompt, setCoachPrompt] = useState("");
  const [coachReply, setCoachReply] = useState<string | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);

  const askAdaptiveCoach = async (customPrompt?: string) => {
    const note = (customPrompt ?? coachPrompt).trim();
    if (!note) return;
    setCoachLoading(true);
    try {
      const hCm =
        units.height === "cm" ? parseFloat(height) || 178 : (parseFloat(height) || 5.8) * 30.48;
      const wKg =
        units.weight === "kg" ? parseFloat(weight) || 75 : (parseFloat(weight) || 165) * 0.4536;
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: goal === "mobility" ? "longevity" : goal === "calisthenics" ? "athletic" : goal,
          sex,
          weightKg: Math.min(250, Math.max(35, Math.round(wKg))),
          heightCm: Math.min(230, Math.max(120, Math.round(hCm))),
          age: Math.min(95, Math.max(16, parseInt(age) || 26)),
          rpeLastWeek: /(tired|sleep|sore|exhaust)/i.test(note) ? 9 : 7,
          soreness: /(sore|pain|hurt|tired|sleep)/i.test(note) ? "high" : "moderate",
          equipment: equipPref === "without" ? "bodyweight" : equipPref === "with" ? "dumbbells" : "mixed",
          notes: note,
        }),
      });
      const data = await res.json();
      if (data.safetyIntercept) {
        setCoachReply(data.message);
        return;
      }
      if (data.adaptation) {
        if (data.adaptation.recommendedGoal) setGoal(data.adaptation.recommendedGoal);
        if (data.adaptation.recommendedEquip) setEquipPref(data.adaptation.recommendedEquip);
        if (typeof data.adaptation.recommendedDaysIdx === "number") {
          setActivityIdx(data.adaptation.recommendedDaysIdx);
        }
        setCoachReply(data.adaptation.coachReply);
      }
    } catch {
      setCoachReply("Unable to reach coach engine right now.");
    } finally {
      setCoachLoading(false);
    }
  };

  useEffect(() => {
    const saved = loadProfile();
    if (saved) {
      setName(saved.name || "Athlete");
      setUnits(saved.units);
      setHeight(saved.height);
      setWeight(saved.weight);
      setAge(saved.age);
      setSex(saved.sex);
      setGoal(saved.goal);
      setActivityIdx(saved.activityIdx);
      setEquipPref(saved.equipPref);
    }
    setHydrated(true);
  }, []);

  // Real-time personalized calculation & workout schedule generation
  const calculations = useMemo(() => {
    const heightInCm =
      units.height === "cm" ? parseFloat(height) || 178 : (parseFloat(height) || 5.8) * 30.48;
    const weightInKg =
      units.weight === "kg" ? parseFloat(weight) || 75 : (parseFloat(weight) || 165) * 0.4536;
    const ageNum = parseInt(age) || 26;

    const bmi = weightInKg / Math.pow(heightInCm / 100, 2);

    const bmr =
      sex === "male"
        ? 10 * weightInKg + 6.25 * heightInCm - 5 * ageNum + 5
        : 10 * weightInKg + 6.25 * heightInCm - 5 * ageNum - 161;

    const tdee = bmr * ACTIVITY_LEVELS[activityIdx].mult;
    // Goal-adjusted daily target calories
    const targetCalories =
      goal === "fat_loss"
        ? Math.round(tdee - 400)
        : goal === "hypertrophy"
        ? Math.round(tdee + 250)
        : Math.round(tdee);

    const proteinGrams = Math.round(weightInKg * (goal === "hypertrophy" ? 2.1 : 1.9));
    const fatGrams = Math.round((targetCalories * 0.25) / 9);
    const carbGrams = Math.max(
      60,
      Math.round((targetCalories - (proteinGrams * 4 + fatGrams * 9)) / 4)
    );

    const schedule = generatePersonalizedSchedule({
      goalId: goal,
      trainingDays: ACTIVITY_LEVELS[activityIdx].days,
      equipPref,
      bmi,
      age: ageNum,
    });

    const weeklyBurn = schedule.reduce((acc, s) => acc + s.calories, 0);
    const weeklyMins = schedule.reduce((acc, s) => acc + s.durationMins, 0);

    return {
      bmi,
      bmr: Math.round(bmr),
      tdee: targetCalories,
      proteinGrams,
      fatGrams,
      carbGrams,
      schedule,
      weeklyBurn,
      weeklyMins,
    };
  }, [height, weight, age, sex, units, goal, activityIdx, equipPref]);

  const activeDayPlan =
    calculations.schedule.find((d) => d.day === selectedDayTab) ?? calculations.schedule[0];

  useEffect(() => {
    if (!hydrated) return;
    saveProfile({
      name,
      height,
      weight,
      age,
      sex,
      goal,
      activityIdx,
      equipPref,
      units,
      targets: {
        calories: calculations.tdee,
        protein: calculations.proteinGrams,
        carbs: calculations.carbGrams,
        fat: calculations.fatGrams,
      },
      schedule: calculations.schedule,
    });
  }, [name, height, weight, age, sex, goal, activityIdx, equipPref, units, calculations, hydrated]);

  const [copiedPlan, setCopiedPlan] = useState(false);
  const [showCoach, setShowCoach] = useState(false);

  const shareWeeklyPlan = async () => {
    const lines = [
      `STRIVEXIS 7-DAY PLAN (${goal})`,
      `Daily Target: ${calculations.tdee} kcal | P: ${calculations.proteinGrams}g | C: ${calculations.carbGrams}g | F: ${calculations.fatGrams}g`,
      "",
      ...calculations.schedule.map(
        (d) => `${d.day}: ${d.moduleTitle} (${d.duration}${d.isRest ? " • Recovery" : ""})`
      ),
    ];
    const text = lines.join("\n");
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "My Strivexis 7-Day Plan", text });
        return;
      } catch {
        // user cancelled or unsupported -> fall back to copy
      }
    }
    await navigator.clipboard?.writeText(text);
    setCopiedPlan(true);
    setTimeout(() => setCopiedPlan(false), 2500);
  };

  return (
    <div className="pt-14 sm:pt-16 min-h-screen bg-slate-50 text-navy pb-24 md:pb-16">
      {/* Compact Header */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-5 sm:py-9 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider">
                Personalized Periodization
              </span>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                &bull; Mifflin-St Jeor &bull; Adaptive Split
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-navy">
              Workout Scheduler
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
              Feed your body metrics, equipment, and goal below to dynamically build your weekly workout split and macro targets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={shareWeeklyPlan}
              className="px-4 py-2 rounded-full border border-slate-200 bg-white text-navy text-[11px] font-bold uppercase tracking-wider hover:border-navy transition-colors flex items-center gap-1.5 shadow-sm"
            >
              {copiedPlan ? <Check size={13} className="text-emerald-600" /> : <Share2 size={13} className="text-coral" />}
              <span>{copiedPlan ? "Copied Plan!" : "Share / Copy"}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-full border border-slate-200 bg-white text-navy text-[11px] font-bold uppercase tracking-wider hover:border-navy transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Printer size={13} />
              <span>Print</span>
            </button>
            <Link
              href={`/modules/${activeDayPlan.slug}`}
              className="px-5 py-2 rounded-full bg-navy text-white text-[11px] font-bold uppercase tracking-wider hover:bg-navy-light transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Play size={12} fill="white" />
              <span>Start {activeDayPlan.day}</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-8">
        {/* Collapsible Adaptive AI Performance Coach */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-coral" />
              <span className="text-xs font-black uppercase tracking-wider text-navy">
                Adaptive AI Coach
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                &bull; Adjust plan for soreness, travel, or goals
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowCoach((v) => !v)}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-navy hover:text-white text-navy text-[10px] font-bold uppercase tracking-wider transition-colors"
            >
              {showCoach ? "Hide Coach" : "Ask Coach"}
            </button>
          </div>
          {showCoach && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                value={coachPrompt}
                onChange={(e) => setCoachPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && askAdaptiveCoach()}
                placeholder='e.g. "Slept 5 hours & sore knees" or "Traveling, no equipment"'
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-navy focus:outline-none focus:border-navy"
              />
              <button
                type="button"
                onClick={() => askAdaptiveCoach()}
                disabled={coachLoading}
                className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors flex-shrink-0 disabled:opacity-50"
              >
                {coachLoading ? "Adapting..." : "Adapt Plan"}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              "Slept 5h, knees sore",
              "Traveling, no equipment",
              "Switch to fat loss cut",
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setCoachPrompt(preset);
                  askAdaptiveCoach(preset);
                }}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[10px] font-semibold text-slate-600 transition-colors"
              >
                {preset}
              </button>
            ))}
          </div>

          {coachReply && (
            <div className="px-3.5 py-2.5 rounded-xl bg-coral/10 border border-coral/25 text-xs text-navy font-medium">
              <span className="font-black uppercase text-[10px] text-coral-dark mr-2">Coach:</span>
              {coachReply}
            </div>
          )}
          </div>
          )}
        </div>

        {/* Mobile Section Switcher (keeps mobile page short & scannable) */}
        <div className="lg:hidden flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm sticky top-16 z-20">
          <button
            onClick={() => setMobileSection("inputs")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              mobileSection === "inputs" ? "bg-navy text-white shadow-sm" : "text-slate-500"
            }`}
          >
            1. My Info &amp; Goals
          </button>
          <button
            onClick={() => setMobileSection("plan")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              mobileSection === "plan" ? "bg-coral text-white shadow-sm" : "text-slate-500"
            }`}
          >
            2. Generated Plan ({ACTIVITY_LEVELS[activityIdx].days}d)
          </button>
        </div>

        {/* TOP ROW: BIOMETRICS FORM + LIVE TELEMETRY */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Biometrics Input Card */}
          <div
            className={`lg:col-span-7 bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-7 space-y-4 sm:space-y-5 shadow-sm ${
              mobileSection === "inputs" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-navy">
                  Your Profile &amp; Preferences
                </h2>
                <div className="text-[11px] text-slate-400">
                  Schedule adapts automatically as you edit
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                Auto-Sync
              </span>
            </div>

            {/* Athlete Name + 4 Compact Biometric Inputs */}
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-600 block">Athlete Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-navy focus:outline-none focus:border-navy"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>Height</span>
                  <button
                    onClick={() =>
                      setUnits((u) => ({ ...u, height: u.height === "cm" ? "ft" : "cm" }))
                    }
                    className="text-[10px] font-mono text-navy underline font-bold"
                  >
                    {units.height}
                  </button>
                </div>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black text-navy focus:outline-none focus:border-navy"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>Weight</span>
                  <button
                    onClick={() =>
                      setUnits((u) => ({ ...u, weight: u.weight === "kg" ? "lbs" : "kg" }))
                    }
                    className="text-[10px] font-mono text-navy underline font-bold"
                  >
                    {units.weight}
                  </button>
                </div>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black text-navy focus:outline-none focus:border-navy"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-600 block">Age</span>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black text-navy focus:outline-none focus:border-navy"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-600 block">Sex</span>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {(["male", "female"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSex(s)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                        sex === s ? "bg-white text-navy shadow-sm" : "text-slate-500"
                      }`}
                    >
                      {s === "male" ? "M" : "F"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Equipment Preference */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Available Equipment
              </label>
              <div className="grid grid-cols-3 gap-2">
                {EQUIPMENT_PREFS.map((eq) => (
                  <button
                    key={eq.id}
                    onClick={() => setEquipPref(eq.id)}
                    className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold uppercase transition-all ${
                      equipPref === eq.id
                        ? "border-navy bg-navy text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {eq.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Weekly Days */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Training Frequency
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ACTIVITY_LEVELS.map((act, idx) => (
                  <button
                    key={act.label}
                    onClick={() => setActivityIdx(idx)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      activityIdx === idx
                        ? "border-navy bg-navy/5 text-navy shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-[11px] sm:text-xs font-black uppercase">{act.label}</div>
                    <div className="text-[10px] text-slate-400">{act.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Objective */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Primary Goal
              </label>
              <div className="grid grid-cols-2 gap-2">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setGoal(g.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      goal === g.id
                        ? "border-navy bg-navy text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    <div className="text-xs font-black uppercase tracking-tight">{g.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 line-clamp-1 ${
                        goal === g.id ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {g.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile "Generate & View Plan" CTA */}
            <button
              onClick={() => setMobileSection("plan")}
              className="lg:hidden w-full py-3 rounded-full bg-coral text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm active:scale-95"
            >
              <Sparkles size={14} />
              <span>View My Generated Plan</span>
            </button>
          </div>

          {/* Real-time Physiological Output Cards */}
          <div
            className={`lg:col-span-5 space-y-4 ${
              mobileSection === "plan" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">BMI Metric</div>
                <div className="text-2xl sm:text-3xl font-black text-navy">
                  {calculations.bmi.toFixed(1)}
                </div>
                <div className="text-[10px] font-semibold text-emerald-600">
                  {calculations.bmi < 18.5
                    ? "Underweight"
                    : calculations.bmi < 25
                    ? "Athletic Range"
                    : "Elevated Mass"}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">Goal Calories</div>
                <div className="text-2xl sm:text-3xl font-black text-navy">{calculations.tdee}</div>
                <div className="text-[10px] text-slate-500">kcal / day target</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">Weekly Burn</div>
                <div className="text-2xl sm:text-3xl font-black text-coral">
                  {calculations.weeklyBurn}
                </div>
                <div className="text-[10px] text-slate-500">{calculations.weeklyMins} mins active</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">Daily Protein</div>
                <div className="text-2xl sm:text-3xl font-black text-navy">
                  {calculations.proteinGrams}g
                </div>
                <div className="text-[10px] text-slate-500">Muscle synthesis</div>
              </div>
            </div>

            {/* Compact Macro Split Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-navy">
                  Daily Macronutrient Split
                </h3>
                <Link
                  href="/nutrition"
                  className="text-[11px] font-bold uppercase text-coral hover:underline flex items-center gap-0.5"
                >
                  <span>Log Fuel</span>
                  <ChevronRight size={12} />
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Protein</div>
                  <div className="text-sm sm:text-base font-black text-navy">{calculations.proteinGrams}g</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Carbs</div>
                  <div className="text-sm sm:text-base font-black text-navy">{calculations.carbGrams}g</div>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Fats</div>
                  <div className="text-sm sm:text-base font-black text-navy">{calculations.fatGrams}g</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: PERSONALIZED 7-DAY SPLIT */}
        <div
          className={`bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-7 space-y-4 sm:space-y-6 shadow-sm ${
            mobileSection === "plan" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 sm:pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Tailored to Your Input &bull; {ACTIVITY_LEVELS[activityIdx].label}
              </span>
              <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-navy">
                Your Weekly Training Split
              </h2>
            </div>

            {/* Day Selector Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              {calculations.schedule.map((item) => (
                <button
                  key={item.day}
                  onClick={() => setSelectedDayTab(item.day)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedDayTab === item.day
                      ? "bg-navy text-white shadow-sm"
                      : item.isRest
                      ? "bg-slate-100 text-slate-400"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {item.day}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop 7-Day Grid (hidden on mobile to prevent excessive vertical scroll) */}
          <div className="hidden lg:grid grid-cols-7 gap-3">
            {calculations.schedule.map((slot) => {
              const isSelected = slot.day === selectedDayTab;
              return (
                <div
                  key={slot.day}
                  onClick={() => setSelectedDayTab(slot.day)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? "border-navy ring-2 ring-navy/10 bg-navy/5 shadow-sm"
                      : slot.isRest
                      ? "border-slate-200 bg-slate-50/70 opacity-85 hover:opacity-100"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-navy font-mono">
                        {slot.day}
                      </span>
                      <span
                        className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          slot.isRest
                            ? "bg-slate-200 text-slate-500"
                            : "bg-coral/15 text-coral-dark"
                        }`}
                      >
                        {slot.isRest ? "Recovery" : slot.category}
                      </span>
                    </div>
                    <h3 className="text-xs font-black text-navy leading-snug line-clamp-2">
                      {slot.moduleTitle}
                    </h3>
                    <p className="text-[10px] text-slate-500 line-clamp-2">{slot.focus}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {slot.duration}
                      </span>
                      <span className="flex items-center gap-1 text-coral font-bold">
                        <Flame size={10} />
                        {slot.calories}
                      </span>
                    </div>

                    <Link
                      href={`/modules/${slot.slug}`}
                      className={`w-full py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors ${
                        slot.isRest
                          ? "bg-slate-200 text-navy hover:bg-slate-300"
                          : "bg-navy text-white hover:bg-navy-light"
                      }`}
                    >
                      <Play size={9} fill="currentColor" />
                      <span>{slot.isRest ? "Yoga Flow" : "Start"}</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Day Detail Card (always visible on mobile & desktop) */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span>{activeDayPlan.name}</span>
                <span>&bull;</span>
                <span className="text-coral">{activeDayPlan.category}</span>
                <span>&bull;</span>
                <span>{activeDayPlan.level}</span>
              </div>
              <div className="text-base sm:text-lg font-black uppercase text-navy">
                {activeDayPlan.moduleTitle}
              </div>
              <p className="text-xs text-slate-600 max-w-xl">
                {activeDayPlan.focus} &bull; {activeDayPlan.duration} &bull; {activeDayPlan.calories} kcal &bull; {activeDayPlan.equipment}
              </p>
            </div>

            <Link
              href={`/modules/${activeDayPlan.slug}`}
              className="px-6 py-3 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light text-center transition-colors flex items-center justify-center gap-2 shadow-sm flex-shrink-0"
            >
              <Play size={13} fill="white" />
              <span>Launch {activeDayPlan.name}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
