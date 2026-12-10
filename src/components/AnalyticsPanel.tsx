"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Sparkles, Flame, Trophy, ShieldAlert, Loader2, Play, RotateCcw } from "lucide-react";
import {
  loadProfile,
  StoredHistory,
  computeStreak,
  restoreStreakDay,
  loadStreakRestores,
  StreakSummary,
} from "@/lib/storage";
import { InfoTip } from "@/components/InfoTip";

const WEEKLY_TELEMETRY = [
  { day: "Mon", minutes: 42, calories: 380 },
  { day: "Tue", minutes: 55, calories: 490 },
  { day: "Wed", minutes: 25, calories: 190 },
  { day: "Thu", minutes: 48, calories: 440 },
  { day: "Fri", minutes: 60, calories: 560 },
  { day: "Sat", minutes: 35, calories: 310 },
  { day: "Sun", minutes: 20, calories: 140 },
];

interface CoachPlanResponse {
  safetyIntercept?: boolean;
  message?: string;
  resources?: { region: string; name: string; contact: string }[];
  plan?: {
    headline: string;
    deloadRecommended: boolean;
    volumeAdjustmentPct: number;
    dailyCalories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatsGrams: number;
    safetyNotice?: string;
    weeklyFocus: {
      day: string;
      session: string;
      slug?: string;
      rpeTarget: string;
      rationale: string;
    }[];
  };
}

export function AnalyticsPanel({ history }: { history: StoredHistory }) {
  const [goal, setGoal] = useState<"hypertrophy" | "fat_loss" | "longevity" | "athletic">("hypertrophy");
  const [rpe, setRpe] = useState(8);
  const [soreness, setSoreness] = useState<"low" | "moderate" | "high">("moderate");
  const [equipment, setEquipment] = useState<"bodyweight" | "dumbbells" | "mixed">("mixed");
  const [loading, setLoading] = useState(false);
  const [coachData, setCoachData] = useState<CoachPlanResponse | null>(null);

  useEffect(() => {
    const p = loadProfile();
    if (p) {
      if (p.equipPref === "without") setEquipment("bodyweight");
      else if (p.equipPref === "with") setEquipment("dumbbells");
      else setEquipment("mixed");

      if (p.goal === "fat_loss") setGoal("fat_loss");
      else if (p.goal === "mobility") setGoal("longevity");
      else if (p.goal === "calisthenics") setGoal("athletic");
      else setGoal("hypertrophy");
    }
  }, []);

  const prEntries = Object.entries(history.personalRecords || {});
  const activityMap = history.dailyActivity || {};
  const [streakInfo, setStreakInfo] = useState<StreakSummary>({
    streak: 0,
    brokenDate: null,
    restoresLeft: 3,
    restoredDates: [],
  });

  useEffect(() => {
    setStreakInfo(computeStreak(history.dailyActivity || {}, loadStreakRestores()));
  }, [history.dailyActivity]);

  const restoredSet = new Set(streakInfo.restoredDates);

  // Build 16-week (112 days) heatmap cells
  const heatmapDays = Array.from({ length: 112 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (111 - idx));
    const key = d.toISOString().slice(0, 10);
    const mins = activityMap[key] || 0;
    const isSunday = d.getDay() === 0;
    const isRestored = restoredSet.has(key);
    return { key, mins, isSunday, isRestored };
  });

  const runAiCoach = async () => {
    setLoading(true);
    try {
      const profile = loadProfile();
      const weightKg = profile ? Math.min(250, Math.max(35, Math.round(parseFloat(profile.weight) || 75))) : 75;
      const heightCm = profile ? Math.min(230, Math.max(120, Math.round(parseFloat(profile.height) || 178))) : 178;
      const age = profile ? Math.min(95, Math.max(16, parseInt(profile.age, 10) || 27)) : 27;

      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          sex: profile?.sex || "male",
          weightKg,
          heightCm,
          age,
          rpeLastWeek: rpe,
          soreness,
          equipment,
        }),
      });
      const json = (await res.json()) as CoachPlanResponse;
      setCoachData(json);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Recharts Volume Curve + Consistency Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold uppercase tracking-tight text-navy">
                <span className="font-serif italic font-normal text-coral-dark lowercase mr-1.5">Measure</span>
                Weekly Load &amp; Burn
              </h3>
            </div>
            <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-navy text-xs font-mono font-bold">
              {history.totalMinutes} Total Mins
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_TELEMETRY} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="coralGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FE9C5F" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#FE9C5F" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E2E8F0",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="calories"
                  stroke="#FE9C5F"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#coralGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Consistency Heatmap + PR Vault */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3 gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  16-Week Streak Grid &bull; Sundays Excluded
                </span>
                <h3 className="text-lg font-black uppercase tracking-tight text-navy">
                  {streakInfo.streak} Day Streak
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-navy/5 text-navy text-[10px] font-bold font-mono">
                  {streakInfo.restoresLeft}/3 restores
                </span>
                <Flame size={18} className="text-coral" />
              </div>
            </div>

            <div className="grid grid-cols-8 sm:grid-cols-[repeat(16,minmax(0,1fr))] gap-1.5 sm:gap-1">
              {heatmapDays.map((cell) => (
                <div
                  key={cell.key}
                  title={
                    cell.isSunday
                      ? `${cell.key}: Sunday (Rest day — not counted)`
                      : cell.isRestored
                      ? `${cell.key}: Streak Restored`
                      : `${cell.key}: ${cell.mins} mins`
                  }
                  className={`aspect-square rounded-[3px] transition-colors ${
                    cell.isRestored
                      ? "bg-emerald-500"
                      : cell.mins >= 45
                      ? "bg-coral"
                      : cell.mins >= 20
                      ? "bg-coral/60"
                      : cell.mins > 0
                      ? "bg-coral/30"
                      : cell.isSunday
                      ? "bg-slate-200/60 border border-dashed border-slate-300"
                      : "bg-slate-100"
                  }`}
                />
              ))}
            </div>

            {streakInfo.brokenDate && streakInfo.restoresLeft > 0 && (
              <div className="mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-amber-900">
                  Missed {streakInfo.brokenDate}? Restore to keep your streak.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const res = restoreStreakDay(streakInfo.brokenDate!);
                    if (res.ok) setStreakInfo(res.summary);
                  }}
                  className="px-2.5 py-1 rounded-full bg-navy text-white text-[10px] font-bold uppercase tracking-wider hover:bg-coral transition-colors inline-flex items-center gap-1 shrink-0"
                >
                  <RotateCcw size={10} />
                  <span>Restore ({streakInfo.restoresLeft}/3)</span>
                </button>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs font-bold text-navy mb-2">
              <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                <Trophy size={13} className="text-coral" />
                Personal Bests (Strength Score)
              </span>
              <span className="font-mono text-slate-400">{prEntries.length} Logged</span>
            </div>
            {prEntries.length === 0 ? (
              <p className="text-xs text-slate-500">
                Log a set inside any workout module to unlock live Epley e1RM tracking.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {prEntries.slice(0, 4).map(([id, pr]) => (
                  <span
                    key={id}
                    className="px-2.5 py-1 rounded-full bg-navy/5 text-navy text-[11px] font-mono font-bold"
                  >
                    {id}: {pr.e1rm}kg
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: AI Personal Coach Mesocycle Generator (Light Brand Theme & Mobile Friendly) */}
      <div className="bg-white text-navy rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-4 sm:space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-coral-dark">
              Smart Weekly Split
            </span>
            <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-navy">
              Adaptive Weekly Coach
            </h3>
          </div>

          <button
            type="button"
            onClick={runAiCoach}
            disabled={loading}
            className="px-5 py-2.5 sm:py-3 rounded-full bg-navy hover:bg-navy-light text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-60 shadow-sm w-full sm:w-auto"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} className="text-coral" />}
            <span>{loading ? "Calibrating..." : "Generate Adaptive Week"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Primary Goal
            </label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value as typeof goal)}
              className="w-full bg-white text-navy text-xs font-bold rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-navy"
            >
              <option value="hypertrophy">Hypertrophy &amp; Strength</option>
              <option value="fat_loss">Body Recomposition</option>
              <option value="longevity">Longevity &amp; Mobility</option>
              <option value="athletic">Athletic Conditioning</option>
            </select>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Equipment
            </label>
            <select
              value={equipment}
              onChange={(e) => setEquipment(e.target.value as typeof equipment)}
              className="w-full bg-white text-navy text-xs font-bold rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-navy"
            >
              <option value="mixed">Mixed / Full</option>
              <option value="bodyweight">No Equipment</option>
              <option value="dumbbells">Dumbbells Only</option>
            </select>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Effort Level ({rpe}/10 {rpe >= 9 ? "• Very Hard" : rpe >= 7 ? "• Hard" : "• Moderate"})
              <InfoTip
                label="Effort Level"
                text="How hard the session feels from 5 (moderate) to 10 (max effort). The coach adjusts your weekly volume automatically."
              />
            </label>
            <input
              type="range"
              min={5}
              max={10}
              value={rpe}
              onChange={(e) => setRpe(Number(e.target.value))}
              className="w-full accent-coral cursor-pointer"
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Systemic Soreness
            </label>
            <select
              value={soreness}
              onChange={(e) => setSoreness(e.target.value as typeof soreness)}
              className="w-full bg-white text-navy text-xs font-bold rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:border-navy"
            >
              <option value="low">Low (Fresh)</option>
              <option value="moderate">Moderate (Optimal)</option>
              <option value="high">High (Fatigued)</option>
            </select>
          </div>
        </div>

        {coachData?.safetyIntercept && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
            <div className="font-bold flex items-center gap-1.5 text-amber-700">
              <ShieldAlert size={14} /> Clinical Safety Notice
            </div>
            <p>{coachData.message}</p>
          </div>
        )}

        {coachData?.plan && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-sm sm:text-base font-black uppercase text-navy">
                {coachData.plan.headline}
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10px] sm:text-[11px] font-mono">
                <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-navy font-bold">
                  {coachData.plan.dailyCalories} kcal/day
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
                  P:{coachData.plan.proteinGrams}g C:{coachData.plan.carbsGrams}g F:{coachData.plan.fatsGrams}g
                </span>
                <span className="px-2.5 py-1 rounded-full bg-coral/15 text-coral-dark font-bold">
                  Vol: {coachData.plan.volumeAdjustmentPct >= 0 ? "+" : ""}
                  {coachData.plan.volumeAdjustmentPct}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {coachData.plan.weeklyFocus.map((d) => (
                <div key={d.day} className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col justify-between gap-2.5 shadow-sm">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-coral-dark font-bold">
                      <span>{d.day}</span>
                      <span>{d.rpeTarget}</span>
                    </div>
                    <div className="text-xs font-bold text-navy leading-snug">{d.session}</div>
                    <div className="text-[10px] text-slate-500 leading-snug">{d.rationale}</div>
                  </div>
                  <Link
                    href={`/modules/${d.slug || "chest-bodyweight-sculpt"}`}
                    className="w-full py-1.5 rounded-lg bg-navy hover:bg-coral text-white text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                  >
                    <Play size={10} fill="currentColor" />
                    <span>Start</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
