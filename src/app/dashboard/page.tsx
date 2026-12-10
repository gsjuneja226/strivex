"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  loadProfile,
  loadNutrition,
  loadHistory,
  loadWeightLogs,
  logDailyWeight,
  loadDailyChecklist,
  toggleDailyChecklistItem,
  applyStarterSetup,
  UnitSystem,
  loadUnitSystem,
  saveUnitSystem,
  kgToLbs,
  lbsToKg,
  exportAllUserData,
  importAllUserData,
  computeStreak,
  restoreStreakDay,
  loadStreakRestores,
  StreakSummary,
  StoredProfile,
  StoredNutrition,
  StoredHistory,
  WeightEntry,
} from "@/lib/storage";
import { AnalyticsPanel } from "@/components/AnalyticsPanel";
import { AnatomyMap } from "@/components/AnatomyMap";
import { InfoTip } from "@/components/InfoTip";
import {
  Flame,
  Dumbbell,
  Calendar,
  Apple,
  Play,
  CheckCircle2,
  Droplets,
  RotateCcw,
  Download,
  Upload,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function DashboardPage() {
  const [profile, setProfile] = useState<StoredProfile | null>(null);
  const [nutrition, setNutrition] = useState<StoredNutrition | null>(null);
  const [history, setHistory] = useState<StoredHistory>({
    completedSlugs: [],
    totalMinutes: 0,
    totalCalories: 0,
  });
  const [weightLogs, setWeightLogs] = useState<WeightEntry[]>([]);
  const [weightInput, setWeightInput] = useState("75");
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");
  const [checklist, setChecklist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [streakInfo, setStreakInfo] = useState<StreakSummary>({
    streak: 0,
    brokenDate: null,
    restoresLeft: 3,
    restoredDates: [],
  });

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    const p = loadProfile();
    const n = loadNutrition();
    const h = loadHistory();
    const wLogs = loadWeightLogs();
    const u = loadUnitSystem();
    setProfile(p);
    setNutrition(n);
    setHistory(h);
    setWeightLogs(wLogs);
    setUnitSystem(u);
    const initialKg = wLogs.length > 0 ? wLogs[wLogs.length - 1].weightKg : parseFloat(p?.weight || "75");
    setWeightInput(String(u === "imperial" ? kgToLbs(initialKg) : initialKg));
    setChecklist(loadDailyChecklist());
    setStreakInfo(computeStreak(h.dailyActivity || {}, loadStreakRestores()));
    setHydrated(true);
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const autoWorkoutDone = (history.dailyActivity?.[todayKey] || 0) > 0;
  const autoWaterDone = (nutrition?.waterMl ?? 0) >= 2500;
  const autoMealsDone = (nutrition?.loggedMealIds.length ?? 0) >= 3;

  const isChecked = (id: string, auto: boolean) => checklist.includes(id) || auto;
  const completedChecklistCount = [
    isChecked("workout", autoWorkoutDone),
    isChecked("water", autoWaterDone),
    isChecked("meals", autoMealsDone),
  ].filter(Boolean).length;

  const latestWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weightKg : parseFloat(profile?.weight || "75");
  const firstWeight = weightLogs.length > 1 ? weightLogs[0].weightKg : latestWeight;
  const weightDelta = Number((latestWeight - firstWeight).toFixed(1));

  const athleteName = profile?.name || "Athlete";
  const waterLiters = ((nutrition?.waterMl ?? 1750) / 1000).toFixed(1);
  const loggedCount = nutrition?.loggedMealIds.length ?? 0;
  const targetKcal = profile?.targets?.calories ?? 2400;
  const todayShort = new Date().toLocaleDateString("en-US", { weekday: "short" });
  const todayScheduled = profile?.schedule?.find((s) => s.day === todayShort) ?? profile?.schedule?.[0];

  const fatiguedCategories = Object.entries(history.categoryHistory || {})
    .filter(([, iso]) => Date.now() - new Date(iso).getTime() < 48 * 60 * 60 * 1000)
    .map(([cat]) => cat);

  return (
    <div className="pt-14 sm:pt-16 bg-slate-50 text-navy min-h-screen pb-24 md:pb-14 overflow-x-clip">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5">
        {/* Clean Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              My Progress &bull; {history.completedSlugs.length} Workouts Done
            </div>
            <h1 className="text-xl sm:text-3xl font-black uppercase tracking-tight text-navy">
              Welcome Back, {athleteName}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={todayScheduled ? `/modules/${todayScheduled.slug}` : "/modules"}
              className="px-4 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-coral-dark transition-colors inline-flex items-center gap-1.5"
            >
              <Play size={12} fill="white" />
              <span>Start Workout</span>
            </Link>
            <Link
              href="/scheduler"
              className="px-4 py-2.5 rounded-full border border-slate-200 bg-white text-navy text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors inline-flex items-center gap-1.5"
            >
              <Calendar size={12} />
              <span>My Plan</span>
            </Link>
          </div>
        </div>

        {/* Toast Feedback */}
        {toast && (
          <div
            role="status"
            className={`rounded-2xl px-4 py-3 text-xs font-bold flex items-center justify-between gap-3 border shadow-sm ${
              toast.type === "error"
                ? "bg-red-50 border-red-200 text-red-700"
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-[10px] uppercase tracking-wider opacity-70 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Quick-Start Empty State */}
        {hydrated && !profile && (
          <div className="bg-gradient-to-r from-navy to-navy-light text-white rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-widest text-coral">Quick Start</div>
              <h2 className="text-sm sm:text-base font-black uppercase tracking-tight">No Personal Plan Saved Yet</h2>
              <p className="text-xs text-slate-200">
                Load a balanced 7-day starter plan in 1 click or customize your own.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const starter = applyStarterSetup();
                  setProfile(starter);
                  setWeightLogs(loadWeightLogs());
                  setWeightInput(unitSystem === "imperial" ? String(kgToLbs(Number(starter.weight))) : starter.weight);
                  showToast("success", "Starter Plan loaded!");
                }}
                className="px-4 py-2 rounded-full bg-coral text-white text-xs font-bold uppercase tracking-wider hover:bg-coral-dark transition-colors"
              >
                Load Starter Setup
              </button>
              <Link
                href="/scheduler"
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Customize Plan
              </Link>
            </div>
          </div>
        )}

        {/* Card 1: Streak & Today's Simple Checklist */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-coral-dark">
                Daily Habits
              </span>
              <h2 className="text-sm sm:text-base font-black uppercase tracking-tight text-navy">
                Today&apos;s Simple Checklist ({completedChecklistCount}/3)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-coral/10 text-coral-dark text-[11px] font-black inline-flex items-center gap-1">
                <Flame size={12} />
                {streakInfo.streak}d Streak (Sun Off)
              </span>
              {streakInfo.brokenDate && streakInfo.restoresLeft > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const res = restoreStreakDay(streakInfo.brokenDate!);
                    if (res.ok) {
                      setStreakInfo(res.summary);
                      showToast(
                        "success",
                        `Streak restored for ${streakInfo.brokenDate}! (${res.summary.restoresLeft}/3 monthly restores left)`
                      );
                    } else if (res.error) {
                      showToast("error", res.error);
                    }
                  }}
                  className="px-2.5 py-1 rounded-full bg-navy text-white text-[10px] font-bold uppercase tracking-wider hover:bg-coral transition-colors inline-flex items-center gap-1"
                >
                  <RotateCcw size={10} />
                  <span>Restore Streak ({streakInfo.restoresLeft}/3)</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                id: "workout",
                label: "Complete Today's Workout",
                auto: autoWorkoutDone,
                href: todayScheduled ? `/modules/${todayScheduled.slug}` : "/modules",
              },
              { id: "water", label: "Drink 2.5L–3L Water", auto: autoWaterDone, href: "/nutrition" },
              { id: "meals", label: "Hit Daily Protein & Meals", auto: autoMealsDone, href: "/nutrition" },
            ].map((item) => {
              const done = isChecked(item.id, item.auto);
              return (
                <div
                  key={item.id}
                  onClick={() => setChecklist(toggleDailyChecklistItem(item.id))}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2 ${
                    done
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-slate-50 border-slate-200 text-navy hover:border-navy"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2
                      size={17}
                      className={done ? "text-emerald-600 flex-shrink-0" : "text-slate-300 flex-shrink-0"}
                    />
                    <span className={`text-xs font-bold truncate ${done ? "line-through opacity-75" : ""}`}>
                      {item.label}
                    </span>
                  </div>
                  <Link
                    href={item.href}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[10px] font-bold uppercase tracking-wider text-coral-dark hover:underline flex-shrink-0"
                  >
                    Go &rarr;
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 2: 3 Real, Everyday Numbers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Today's Scheduled Workout */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
              <span>Today&apos;s Workout</span>
              <Dumbbell size={15} className="text-coral" />
            </div>
            <div>
              <div className="text-sm font-black text-navy truncate">
                {todayScheduled ? todayScheduled.moduleTitle : "Pick Any Workout"}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {todayScheduled ? `${todayScheduled.duration} • ${todayScheduled.calories} kcal` : `${history.totalMinutes} total mins done`}
              </div>
            </div>
            <Link
              href={todayScheduled ? `/modules/${todayScheduled.slug}` : "/modules"}
              className="w-full py-2 rounded-full bg-navy text-white text-[11px] font-bold uppercase tracking-wider text-center hover:bg-coral-dark transition-colors"
            >
              Start Now
            </Link>
          </div>

          {/* Interactive Body Weight Log */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 gap-1">
              <span className="flex items-center uppercase text-slate-400">
                Body Weight
                <InfoTip
                  label="Body Weight"
                  text="Log your weight at the same time each morning to track your weekly trend."
                />
              </span>
              <div className="inline-flex bg-slate-100 p-0.5 rounded-md border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    if (unitSystem === "metric") return;
                    const num = parseFloat(weightInput) || kgToLbs(latestWeight);
                    setWeightInput(String(lbsToKg(num)));
                    setUnitSystem("metric");
                    saveUnitSystem("metric");
                  }}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                    unitSystem === "metric" ? "bg-navy text-white" : "text-slate-500"
                  }`}
                >
                  kg
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (unitSystem === "imperial") return;
                    const num = parseFloat(weightInput) || latestWeight;
                    setWeightInput(String(kgToLbs(num)));
                    setUnitSystem("imperial");
                    saveUnitSystem("imperial");
                  }}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                    unitSystem === "imperial" ? "bg-navy text-white" : "text-slate-500"
                  }`}
                >
                  lbs
                </button>
              </div>
            </div>
            <div className="text-base font-black text-navy">
              {unitSystem === "imperial" ? `${kgToLbs(latestWeight)} lbs` : `${latestWeight} kg`}{" "}
              {weightLogs.length > 1 && (
                <span className={`text-xs font-mono ${weightDelta <= 0 ? "text-emerald-600" : "text-coral-dark"}`}>
                  ({weightDelta > 0 ? `+${unitSystem === "imperial" ? kgToLbs(weightDelta) : weightDelta}` : unitSystem === "imperial" ? kgToLbs(weightDelta) : weightDelta})
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-navy focus:outline-none focus:border-navy"
                aria-label={`Today's weight in ${unitSystem === "imperial" ? "lbs" : "kg"}`}
              />
              <button
                type="button"
                onClick={() => {
                  const raw = parseFloat(weightInput);
                  const valKg = unitSystem === "imperial" ? lbsToKg(raw) : raw;
                  if (isNaN(valKg) || valKg < 25 || valKg > 300) {
                    showToast(
                      "error",
                      unitSystem === "imperial"
                        ? "Enter a valid weight between 55 and 660 lbs."
                        : "Enter a valid weight between 25 and 300 kg."
                    );
                    return;
                  }
                  setWeightLogs(logDailyWeight(valKg));
                  showToast("success", `Logged weight: ${raw} ${unitSystem === "imperial" ? "lbs" : "kg"}!`);
                }}
                className="px-3 py-1.5 rounded-lg bg-navy text-white text-[10px] font-bold uppercase tracking-wider hover:bg-coral transition-colors flex-shrink-0"
              >
                Log
              </button>
            </div>
          </div>

          {/* Food & Water Summary */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
              <span>Food &amp; Water</span>
              <Droplets size={15} className="text-sky-600" />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-black text-navy">
                {waterLiters}L Water &bull; {loggedCount} Meals
              </div>
              <div className="text-[11px] text-slate-500">
                Daily goal: {targetKcal} kcal
              </div>
            </div>
            <Link
              href="/nutrition"
              className="w-full py-2 rounded-full border border-slate-200 bg-slate-50 text-navy text-[11px] font-bold uppercase tracking-wider text-center hover:border-navy transition-colors inline-flex items-center justify-center gap-1"
            >
              <Apple size={12} />
              <span>Open Food &amp; Fridge</span>
            </Link>
          </div>
        </div>

        {/* Card 3: Collapsible Detailed Stats, Muscle Map & Backup */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="w-full py-3 px-4 rounded-2xl bg-white border border-slate-200 text-xs font-black uppercase tracking-wider text-navy flex items-center justify-between shadow-sm hover:border-navy transition-colors"
          >
            <span>{showAdvanced ? "Hide Detailed Charts, Muscle Map & Backup" : "Show Detailed Charts, Muscle Map & Backup"}</span>
            {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showAdvanced && (
            <div className="space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-wider text-navy">
                      48h Muscle Recovery Map
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Recently trained muscles highlight in Coral; rested groups are ready to train.
                    </p>
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
                    {fatiguedCategories.length} Recovering
                  </span>
                </div>
                <AnatomyMap compact fatiguedCategories={fatiguedCategories} />
              </div>

              <AnalyticsPanel history={history} />

              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs sm:text-sm font-black uppercase tracking-tight text-navy">
                    Backup &amp; Restore Progress
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Save a local JSON copy of your schedule, PRs, weights, and grocery list or move it to another device.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const json = exportAllUserData();
                      const blob = new Blob([json], { type: "application/json" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `strivexis-backup-${new Date().toISOString().slice(0, 10)}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                      showToast("success", "Backup JSON downloaded!");
                    }}
                    className="px-4 py-2 rounded-full bg-navy text-white text-[11px] font-bold uppercase tracking-wider hover:bg-navy-light transition-colors inline-flex items-center gap-1.5"
                  >
                    <Download size={12} />
                    <span>Backup Data</span>
                  </button>
                  <label className="px-4 py-2 rounded-full border border-slate-200 bg-slate-50 text-navy text-[11px] font-bold uppercase tracking-wider hover:border-navy transition-colors inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload size={12} />
                    <span>Restore</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const text = await file.text();
                        const res = importAllUserData(text);
                        e.target.value = "";
                        if (!res.ok) {
                          showToast("error", res.error || "Invalid backup file.");
                          return;
                        }
                        setProfile(loadProfile());
                        setNutrition(loadNutrition());
                        const h = loadHistory();
                        setHistory(h);
                        const wLogs = loadWeightLogs();
                        setWeightLogs(wLogs);
                        if (wLogs.length > 0) {
                          setWeightInput(
                            String(
                              unitSystem === "imperial"
                                ? kgToLbs(wLogs[wLogs.length - 1].weightKg)
                                : wLogs[wLogs.length - 1].weightKg
                            )
                          );
                        }
                        setChecklist(loadDailyChecklist());
                        setStreakInfo(computeStreak(h.dailyActivity || {}, loadStreakRestores()));
                        showToast("success", `Restored ${res.count} saved items!`);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
