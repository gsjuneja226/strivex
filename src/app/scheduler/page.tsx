"use client";
import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Flame,
  Dumbbell,
  ArrowRight,
  Play,
  RotateCcw,
  Sparkles,
  Heart,
  ChevronRight,
  Sliders,
  CheckCircle2,
  Printer,
} from "lucide-react";
import { MODULES } from "@/lib/modules";

type Units = { height: "cm" | "ft"; weight: "kg" | "lbs" };

interface DayPlan {
  day: string;
  name: string;
  moduleTitle: string;
  slug: string;
  category: string;
  duration: string;
  calories: number;
  equipment: string;
  focus: string;
  isRest?: boolean;
}

const GOALS = [
  { id: "hypertrophy", label: "Build Muscle & Hypertrophy", desc: "Progressive mechanical tension for muscular volume" },
  { id: "fat_loss", label: "Fat Loss & Metabolic Conditioning", desc: "High density intervals accelerating daily caloric expenditure" },
  { id: "calisthenics", label: "Pure Bodyweight Strength", desc: "Relative strength, core stability, and zero-equipment control" },
  { id: "mobility", label: "Mobility, Posture & Recovery", desc: "Spinal decompression, joint freedom, and active athletic balance" },
];

const ACTIVITY_LEVELS = [
  { label: "Light Active", mult: 1.375, desc: "1-3 workout days/wk" },
  { label: "Moderate Active", mult: 1.55, desc: "3-5 workout days/wk" },
  { label: "Highly Active", mult: 1.725, desc: "6-7 intense days/wk" },
];

function buildScheduleForGoal(goalId: string): DayPlan[] {
  switch (goalId) {
    case "fat_loss":
      return [
        { day: "Mon", name: "Monday", moduleTitle: "Full Body Conditioning", slug: "full-body-metabolic-ignition", category: "Full Body", duration: "30 min", calories: 340, equipment: "Bodyweight", focus: "High density intervals & stamina" },
        { day: "Tue", name: "Tuesday", moduleTitle: "Core Stability Protocol", slug: "core-abs-shred", category: "Core", duration: "15 min", calories: 150, equipment: "Bodyweight", focus: "Abdominal & spinal bracing" },
        { day: "Wed", name: "Wednesday", moduleTitle: "Lower Body Strength Protocol", slug: "leg-power-squat", category: "Legs", duration: "28 min", calories: 280, equipment: "Bodyweight", focus: "Quad drive & unilateral jumps" },
        { day: "Thu", name: "Thursday", moduleTitle: "Chest Sculpt Protocol", slug: "chest-bodyweight-sculpt", category: "Chest", duration: "20 min", calories: 220, equipment: "Bodyweight", focus: "Push endurance & shoulder stability" },
        { day: "Fri", name: "Friday", moduleTitle: "Full Body Conditioning", slug: "full-body-metabolic-ignition", category: "Full Body", duration: "30 min", calories: 340, equipment: "Bodyweight", focus: "Metabolic burnout intervals" },
        { day: "Sat", name: "Saturday", moduleTitle: "Core Stability Protocol", slug: "core-abs-shred", category: "Core", duration: "15 min", calories: 150, equipment: "Bodyweight", focus: "Pillar rotational control" },
        { day: "Sun", name: "Sunday", moduleTitle: "Active Recovery & Walk", slug: "core-abs-shred", category: "Recovery", duration: "25 min", calories: 120, equipment: "None", focus: "Light parasympathetic flow", isRest: true },
      ];
    case "calisthenics":
      return [
        { day: "Mon", name: "Monday", moduleTitle: "Chest Sculpt Protocol", slug: "chest-bodyweight-sculpt", category: "Chest", duration: "20 min", calories: 220, equipment: "Bodyweight", focus: "Bodyweight push progression" },
        { day: "Tue", name: "Tuesday", moduleTitle: "Core Stability Protocol", slug: "core-abs-shred", category: "Core", duration: "15 min", calories: 150, equipment: "Bodyweight", focus: "Anterior core tension & planks" },
        { day: "Wed", name: "Wednesday", moduleTitle: "Lower Body Strength Protocol", slug: "leg-power-squat", category: "Legs", duration: "28 min", calories: 280, equipment: "Bodyweight", focus: "Pistol squats & Bulgarian splits" },
        { day: "Thu", name: "Thursday", moduleTitle: "Tricep Strength Protocol", slug: "triceps-dip-extension", category: "Triceps", duration: "22 min", calories: 200, equipment: "Bodyweight", focus: "Dips & diamond lockout" },
        { day: "Fri", name: "Friday", moduleTitle: "Chest Sculpt Protocol", slug: "chest-bodyweight-sculpt", category: "Chest", duration: "20 min", calories: 220, equipment: "Bodyweight", focus: "Wide & archer push-up leverage" },
        { day: "Sat", name: "Saturday", moduleTitle: "Full Body Conditioning", slug: "full-body-metabolic-ignition", category: "Full Body", duration: "30 min", calories: 340, equipment: "Bodyweight", focus: "Dynamic bodyweight circuit" },
        { day: "Sun", name: "Sunday", moduleTitle: "Joint Mobility Flow", slug: "core-abs-shred", category: "Recovery", duration: "20 min", calories: 100, equipment: "None", focus: "Wrist & shoulder decompression", isRest: true },
      ];
    case "mobility":
      return [
        { day: "Mon", name: "Monday", moduleTitle: "Core Stability Protocol", slug: "core-abs-shred", category: "Core", duration: "15 min", calories: 150, equipment: "Bodyweight", focus: "Pelvic tilt & spinal alignment" },
        { day: "Tue", name: "Tuesday", moduleTitle: "Lower Body Strength Protocol", slug: "leg-power-squat", category: "Legs", duration: "28 min", calories: 280, equipment: "Bodyweight", focus: "Deep squat ankle mobility" },
        { day: "Wed", name: "Wednesday", moduleTitle: "Active Recovery Mobility", slug: "core-abs-shred", category: "Mobility", duration: "25 min", calories: 130, equipment: "None", focus: "Thoracic spine rotational flow", isRest: true },
        { day: "Thu", name: "Thursday", moduleTitle: "Chest Sculpt Protocol", slug: "chest-bodyweight-sculpt", category: "Chest", duration: "20 min", calories: 220, equipment: "Bodyweight", focus: "Pectoral & anterior deltoid stretch" },
        { day: "Fri", name: "Friday", moduleTitle: "Core Stability Protocol", slug: "core-abs-shred", category: "Core", duration: "15 min", calories: 150, equipment: "Bodyweight", focus: "Side plank & lateral chain" },
        { day: "Sat", name: "Saturday", moduleTitle: "Full Body Flow", slug: "full-body-metabolic-ignition", category: "Full Body", duration: "20 min", calories: 210, equipment: "Bodyweight", focus: "Multi-planar movement agility" },
        { day: "Sun", name: "Sunday", moduleTitle: "Spine & Hip Restorative", slug: "core-abs-shred", category: "Recovery", duration: "30 min", calories: 110, equipment: "None", focus: "Decompression & parasympathetic reset", isRest: true },
      ];
    default: // hypertrophy
      return [
        { day: "Mon", name: "Monday", moduleTitle: "Chest Sculpt Protocol", slug: "chest-bodyweight-sculpt", category: "Chest", duration: "20 min", calories: 220, equipment: "Bodyweight", focus: "Pectoral hypertrophy & lockout" },
        { day: "Tue", name: "Tuesday", moduleTitle: "Bicep Hypertrophy Protocol", slug: "biceps-peak-hypertrophy", category: "Biceps", duration: "25 min", calories: 190, equipment: "Dumbbells", focus: "Mechanical elbow tension & peaks" },
        { day: "Wed", name: "Wednesday", moduleTitle: "Lower Body Strength Protocol", slug: "leg-power-squat", category: "Legs", duration: "28 min", calories: 280, equipment: "Bodyweight", focus: "Quad & glute hypertrophy" },
        { day: "Thu", name: "Thursday", moduleTitle: "Tricep Strength Protocol", slug: "triceps-dip-extension", category: "Triceps", duration: "22 min", calories: 200, equipment: "Mixed", focus: "Overhead extensions & dips" },
        { day: "Fri", name: "Friday", moduleTitle: "Core Stability Protocol", slug: "core-abs-shred", category: "Core", duration: "15 min", calories: 150, equipment: "Bodyweight", focus: "Abdominal wall density" },
        { day: "Sat", name: "Saturday", moduleTitle: "Full Body Conditioning", slug: "full-body-metabolic-ignition", category: "Full Body", duration: "30 min", calories: 340, equipment: "Bodyweight", focus: "Hypertrophic conditioning finisher" },
        { day: "Sun", name: "Sunday", moduleTitle: "Systemic Rest Day", slug: "core-abs-shred", category: "Recovery", duration: "15 min", calories: 90, equipment: "None", focus: "Muscle protein synthesis & sleep", isRest: true },
      ];
  }
}

export default function SchedulerPage() {
  const [units, setUnits] = useState<Units>({ height: "cm", weight: "kg" });
  const [height, setHeight] = useState("178");
  const [weight, setWeight] = useState("75");
  const [age, setAge] = useState("26");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [goal, setGoal] = useState("hypertrophy");
  const [activityIdx, setActivityIdx] = useState(1);
  const [selectedDayTab, setSelectedDayTab] = useState("Mon");

  // Real-time recalculation on any input change
  const calculations = useMemo(() => {
    const heightInCm = units.height === "cm" ? parseFloat(height) || 178 : (parseFloat(height) || 5.8) * 30.48;
    const weightInKg = units.weight === "kg" ? parseFloat(weight) || 75 : (parseFloat(weight) || 165) * 0.4536;
    const ageNum = parseInt(age) || 26;

    // BMI: kg / m^2
    const bmi = weightInKg / Math.pow(heightInCm / 100, 2);

    // BMR (Mifflin-St Jeor)
    const bmr =
      sex === "male"
        ? 10 * weightInKg + 6.25 * heightInCm - 5 * ageNum + 5
        : 10 * weightInKg + 6.25 * heightInCm - 5 * ageNum - 161;

    // TDEE: BMR * Activity Multiplier
    const tdee = bmr * ACTIVITY_LEVELS[activityIdx].mult;

    // Target Macros
    const proteinGrams = Math.round(weightInKg * 2.0); // 2.0g per kg
    const fatGrams = Math.round((tdee * 0.25) / 9); // 25% fat
    const carbGrams = Math.round((tdee - (proteinGrams * 4 + fatGrams * 9)) / 4);

    const schedule = buildScheduleForGoal(goal);

    return {
      bmi,
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      proteinGrams,
      fatGrams,
      carbGrams,
      schedule,
    };
  }, [height, weight, age, sex, units, goal, activityIdx]);

  const activeDayPlan = calculations.schedule.find((d) => d.day === selectedDayTab) ?? calculations.schedule[0];

  return (
    <div className="pt-16 min-h-screen bg-slate-50 text-navy pb-24 md:pb-16">
      {/* 
        HEADER BAR
        Clean white & navy minimal aesthetic
      */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider">
                Physiological Engine
              </span>
              <span className="text-xs font-mono text-slate-400">&bull; Mifflin-St Jeor Equation</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-navy">
              Periodization Scheduler
            </h1>
            <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
              Calibrate weekly training frequency, daily metabolic energy output, and customized workout splits tailored to height, weight, and physiological objectives.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-full border border-slate-200 bg-white text-navy text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Printer size={14} />
              <span>Print Split</span>
            </button>
            <Link
              href={`/modules/${activeDayPlan.slug}`}
              className="px-6 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors flex items-center gap-2 shadow-sm"
            >
              <Play size={13} fill="white" />
              <span>Today&apos;s Workout</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* 
          TOP ROW: BIOMETRIC PARAMETERS FORM (LEFT) & REAL-TIME TELEMETRY STATS (RIGHT)
        */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Biometrics Input Card */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-navy">Physical Metrics</h2>
                <div className="text-[11px] text-slate-400">Values update your periodization split instantly</div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                Live Calibration
              </span>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Height */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Height</span>
                  <button
                    onClick={() => setUnits((u) => ({ ...u, height: u.height === "cm" ? "ft" : "cm" }))}
                    className="text-[10px] font-mono text-navy underline font-bold"
                  >
                    {units.height}
                  </button>
                </div>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black text-navy focus:outline-none focus:border-navy transition-colors"
                />
              </div>

              {/* Weight */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Weight</span>
                  <button
                    onClick={() => setUnits((u) => ({ ...u, weight: u.weight === "kg" ? "lbs" : "kg" }))}
                    className="text-[10px] font-mono text-navy underline font-bold"
                  >
                    {units.weight}
                  </button>
                </div>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black text-navy focus:outline-none focus:border-navy transition-colors"
                />
              </div>

              {/* Age */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-600 block">Age</span>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black text-navy focus:outline-none focus:border-navy transition-colors"
                />
              </div>

              {/* Sex */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-600 block">Sex</span>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {(["male", "female"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSex(s)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                        sex === s ? "bg-white text-navy shadow-sm" : "text-slate-500 hover:text-navy"
                      }`}
                    >
                      {s === "male" ? "M" : "F"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Activity Level Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Weekly Training Volume & Frequency
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {ACTIVITY_LEVELS.map((act, idx) => (
                  <button
                    key={act.label}
                    onClick={() => setActivityIdx(idx)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      activityIdx === idx
                        ? "border-navy bg-navy/5 text-navy shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xs font-black uppercase">{act.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{act.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Training Objective */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Primary Athletic Objective
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setGoal(g.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      goal === g.id
                        ? "border-navy bg-navy text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    <div className="text-xs font-black uppercase tracking-tight">{g.label}</div>
                    <div
                      className={`text-[10px] mt-1 line-clamp-2 ${
                        goal === g.id ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {g.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Real-time Physiological Output Cards */}
          <div className="lg:col-span-5 space-y-4">
            {/* 4 Essential Stats Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* BMI */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
                  <span>BMI Metric</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <div className="text-3xl font-black text-navy">{calculations.bmi.toFixed(1)}</div>
                <div className="text-[11px] font-semibold text-emerald-600">
                  {calculations.bmi < 18.5
                    ? "Underweight"
                    : calculations.bmi < 24.9
                    ? "Normal Athletic"
                    : "Elevated Mass"}
                </div>
              </div>

              {/* BMR */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
                <div className="text-[11px] font-bold uppercase text-slate-400">Basal BMR</div>
                <div className="text-3xl font-black text-navy">{calculations.bmr}</div>
                <div className="text-[11px] text-slate-500">Resting kcal/day</div>
              </div>

              {/* TDEE */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
                <div className="text-[11px] font-bold uppercase text-slate-400">Active TDEE</div>
                <div className="text-3xl font-black text-navy">{calculations.tdee}</div>
                <div className="text-[11px] text-slate-500">Total daily burn</div>
              </div>

              {/* Protein Target */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-2">
                <div className="text-[11px] font-bold uppercase text-slate-400">Protein Target</div>
                <div className="text-3xl font-black text-navy">{calculations.proteinGrams}g</div>
                <div className="text-[11px] text-slate-500">Daily synthesis</div>
              </div>
            </div>

            {/* Macro Fuel Breakdown Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-navy">
                  Target Macronutrient Split
                </h3>
                <span className="text-[10px] font-mono text-slate-400">Per 24h cycle</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Protein</div>
                  <div className="text-base font-black text-navy">{calculations.proteinGrams}g</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">30% kcal</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Carbs</div>
                  <div className="text-base font-black text-navy">{calculations.carbGrams}g</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">45% kcal</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Fats</div>
                  <div className="text-base font-black text-navy">{calculations.fatGrams}g</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">25% kcal</div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/nutrition"
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-navy hover:text-white text-navy text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Log Meals in Nutrition Hub</span>
                  <ChevronRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 
          BOTTOM SECTION: 7-DAY PERIODIZATION CALENDAR
          Interactive week timeline with module slots, duration, focus & start button
        */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Seven Day Periodization
              </span>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-navy">
                Weekly Training Split
              </h2>
            </div>

            {/* Day Selector Pills for Mobile & Quick Toggling */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {calculations.schedule.map((item) => (
                <button
                  key={item.day}
                  onClick={() => setSelectedDayTab(item.day)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedDayTab === item.day
                      ? "bg-navy text-white shadow-sm"
                      : "bg-slate-100 text-slate-500 hover:text-navy hover:bg-slate-200"
                  }`}
                >
                  {item.day}
                </button>
              ))}
            </div>
          </div>

          {/* Full 7-Day Split Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
            {calculations.schedule.map((slot) => {
              const isSelected = slot.day === selectedDayTab;

              return (
                <div
                  key={slot.day}
                  onClick={() => setSelectedDayTab(slot.day)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? "border-navy ring-2 ring-navy/10 bg-navy/5 shadow-sm"
                      : slot.isRest
                      ? "border-slate-200 bg-slate-50/70 opacity-80 hover:opacity-100"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-navy font-mono">
                        {slot.name}
                      </span>
                      {slot.isRest && (
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-slate-200 px-1.5 py-0.5 rounded">
                          Rest
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs font-black text-navy leading-snug line-clamp-2">
                      {slot.moduleTitle}
                    </h3>
                    <p className="text-[10px] text-slate-500 line-clamp-2 pt-0.5">
                      {slot.focus}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {slot.duration}
                      </span>
                      <span className="flex items-center gap-1 text-coral font-bold">
                        <Flame size={11} />
                        {slot.calories} kcal
                      </span>
                    </div>

                    {!slot.isRest ? (
                      <Link
                        href={`/modules/${slot.slug}`}
                        className="w-full py-1.5 rounded-lg bg-navy text-white text-[10px] font-bold uppercase tracking-wider hover:bg-navy-light flex items-center justify-center gap-1 transition-colors"
                      >
                        <Play size={10} fill="white" />
                        <span>Start</span>
                      </Link>
                    ) : (
                      <div className="text-[10px] text-center font-bold text-slate-400 py-1">
                        Active Rest
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Day Highlight Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Selected Day Focus &bull; {activeDayPlan.name}
              </div>
              <div className="text-base font-black uppercase text-navy flex items-center gap-2">
                <span>{activeDayPlan.moduleTitle}</span>
                <span className="text-xs font-normal text-slate-500">({activeDayPlan.duration})</span>
              </div>
              <p className="text-xs text-slate-600 max-w-xl">
                {activeDayPlan.focus} &bull; Equipment required: {activeDayPlan.equipment}.
              </p>
            </div>

            <Link
              href={`/modules/${activeDayPlan.slug}`}
              className="px-6 py-3 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light text-center transition-colors flex items-center justify-center gap-2 shadow-sm flex-shrink-0"
            >
              <Play size={13} fill="white" />
              <span>Launch {activeDayPlan.name} Session</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
