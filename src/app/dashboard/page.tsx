"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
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
  Heart,
  Activity,
  Flame,
  TrendingUp,
  Bell,
  Search,
  Dumbbell,
  Calendar,
  Apple,
  Play,
  CheckCircle2,
  ChevronRight,
  Droplets,
  Moon,
  Footprints,
  Clock,
  Sparkles,
  Settings,
  Mail,
  RotateCcw,
  Download,
  Upload,
} from "lucide-react";

/* 7-Day calendar for Mobile & Desktop */
const WEEK_DAYS = [
  { day: "05", name: "Mo" },
  { day: "06", name: "Tu" },
  { day: "07", name: "We", active: true },
  { day: "08", name: "Th" },
  { day: "09", name: "Fr" },
  { day: "10", name: "Sa" },
  { day: "11", name: "Su" },
];

/* Activities matching Image 1 Daily Activities list */
const DAILY_ACTIVITIES = [
  {
    id: "act-1",
    title: "Cardio Beginner",
    time: "11:35",
    endTime: "13:50",
    completedSets: 4,
    totalSets: 6,
    calories: 1200,
    heartRate: 90,
    duration: "03:00 hr",
    slug: "full-body-metabolic-ignition",
    status: "in_progress",
  },
  {
    id: "act-2",
    title: "Morning Running",
    time: "11:35",
    endTime: "13:50",
    completedSets: 5,
    totalSets: 6,
    calories: 1200,
    heartRate: 90,
    duration: "03:00 hr",
    slug: "full-body-metabolic-ignition",
    status: "completed",
  },
  {
    id: "act-3",
    title: "Bicycle Exercise",
    time: "11:35",
    endTime: "15:50",
    completedSets: 6,
    totalSets: 6,
    calories: 1200,
    heartRate: 90,
    duration: "03:00 hr",
    slug: "leg-power-squat",
    status: "scheduled",
  },
  {
    id: "act-4",
    title: "Weight Muscle & Push",
    time: "11:35",
    endTime: "13:50",
    completedSets: 3,
    totalSets: 8,
    calories: 1200,
    heartRate: 90,
    duration: "03:00 hr",
    slug: "chest-bodyweight-sculpt",
    status: "scheduled",
  },
];

/* Trending Exercises matching Desktop Image 2 (8 cards in 2 rows of 4) */
const TRENDING_EXERCISES = [
  {
    title: "How To Be a Better Runner",
    count: "8 Articles",
    img: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=400&auto=format&fit=crop",
    slug: "full-body-metabolic-ignition",
  },
  {
    title: "Healthy Snacks Idea",
    count: "8 Articles",
    img: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=400&auto=format&fit=crop",
    slug: "/nutrition",
  },
  {
    title: "Power Calisthenics Routine",
    count: "8 Articles",
    img: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=400&auto=format&fit=crop",
    slug: "chest-bodyweight-sculpt",
  },
  {
    title: "Elbow Flexion Hypertrophy",
    count: "8 Articles",
    img: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=400&auto=format&fit=crop",
    slug: "biceps-peak-hypertrophy",
  },
  {
    title: "Cadence & Pace Optimization",
    count: "8 Articles",
    img: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=400&auto=format&fit=crop",
    slug: "full-body-metabolic-ignition",
  },
  {
    title: "Macro Periodization Guide",
    count: "8 Articles",
    img: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=400&auto=format&fit=crop",
    slug: "/nutrition",
  },
  {
    title: "Spine & Hip Flow Mobility",
    count: "8 Articles",
    img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop",
    slug: "core-abs-shred",
  },
  {
    title: "Lower Body Compound Power",
    count: "8 Articles",
    img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop",
    slug: "leg-power-squat",
  },
];

export default function DashboardPage() {
  const [selectedDay, setSelectedDay] = useState("07");
  const [mobileMode, setMobileMode] = useState<"activities" | "vitals">("activities");
  const [categoryFilter, setCategoryFilter] = useState("All Type");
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
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadMessages, setUnreadMessages] = useState(2);
  const [unreadAlerts, setUnreadAlerts] = useState(3);
  const [hydrated, setHydrated] = useState(false);
  const [showMobileAnalytics, setShowMobileAnalytics] = useState(false);
  const [streakInfo, setStreakInfo] = useState<StreakSummary>({
    streak: 0,
    brokenDate: null,
    restoresLeft: 3,
    restoredDates: [],
  });
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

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
  const loggedCount = nutrition?.loggedMealIds.length ?? 4;
  const targetKcal = profile?.targets?.calories ?? 2400;
  const targetProtein = profile?.targets?.protein ?? 180;
  const targetCarbs = profile?.targets?.carbs ?? 240;
  const targetFat = profile?.targets?.fat ?? 70;
  const todayShort = new Date().toLocaleDateString("en-US", { weekday: "short" });
  const todayScheduled = profile?.schedule?.find((s) => s.day === todayShort) ?? profile?.schedule?.[0];

  const fatiguedCategories = Object.entries(history.categoryHistory || {})
    .filter(([, iso]) => Date.now() - new Date(iso).getTime() < 48 * 60 * 60 * 1000)
    .map(([cat]) => cat);

  return (
    <div className="pt-14 sm:pt-16 bg-slate-50 text-navy min-h-screen flex pb-24 md:pb-0 overflow-x-clip">
      {/* 
        DESKTOP LEFT SIDEBAR RAIL
        Light, clean white rail with logo & icons matching Image 2
      */}
      <aside className="w-16 bg-white border-r border-slate-200 sticky top-16 h-[calc(100vh-64px)] hidden md:flex flex-col items-center justify-between py-6 flex-shrink-0 z-20 shadow-sm">
        <div className="flex flex-col items-center gap-6">
          {/* Logo at top */}
          <Link href="/" className="w-10 h-10 rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity">
            <Image
              src="/logo-symbol.png"
              alt="Logo"
              width={36}
              height={36}
              className="w-8 h-8 object-contain"
            />
          </Link>

          {/* Navigation Icons */}
          <div className="flex flex-col items-center gap-4 pt-2">
            <Link
              href="/dashboard"
              className="p-2.5 rounded-xl bg-navy text-white shadow-sm"
              title="Dashboard"
            >
              <Activity size={18} />
            </Link>
            <Link
              href="/modules"
              className="p-2.5 rounded-xl text-slate-400 hover:text-navy hover:bg-slate-100 transition-colors"
              title="Training Modules"
            >
              <Dumbbell size={18} />
            </Link>
            <Link
              href="/scheduler"
              className="p-2.5 rounded-xl text-slate-400 hover:text-navy hover:bg-slate-100 transition-colors"
              title="Periodization Planner"
            >
              <Calendar size={18} />
            </Link>
            <Link
              href="/nutrition"
              className="p-2.5 rounded-xl text-slate-400 hover:text-navy hover:bg-slate-100 transition-colors"
              title="Macronutrient Fuel"
            >
              <Apple size={18} />
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <Link
            href="/dashboard"
            className="p-2.5 rounded-xl text-slate-400 hover:text-navy hover:bg-slate-100 transition-colors"
            title="Heart Telemetry"
          >
            <Heart size={18} />
          </Link>
          <Link
            href="/scheduler"
            className="p-2.5 rounded-xl text-slate-400 hover:text-navy hover:bg-slate-100 transition-colors"
            title="Plan & Profile Settings"
            aria-label="Plan and Profile Settings"
          >
            <Settings size={18} />
          </Link>
        </div>
      </aside>

      {/* MAIN DASHBOARD CONTENT */}
      <div className="flex-1 p-3 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full pb-20 md:pb-8">
        {/* 
          TOP HEADER BAR
          Matches Image 2: "Dashboard / Hello Donal Fred, Welcome Back To BASE SPORT", Search input, badge notifications, avatar
        */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Overview &bull; Strivexis Telemetry
            </div>
            <h1 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-navy">
              Welcome Back, {athleteName}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Box */}
            <div className="relative flex-1 md:flex-initial">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search activities..."
                aria-label="Search dashboard activities"
                className="pl-8 pr-3 py-2 rounded-full border border-slate-200 bg-slate-50 text-xs w-full sm:w-56 focus:outline-none focus:border-navy text-navy transition-colors"
              />
            </div>

            {/* Notification & Message Badges */}
            <button
              type="button"
              onClick={() => {
                setUnreadMessages(0);
                showToast("success", "Coach Tip: Stay hydrated (2.5L–3L) and hit your protein target today.");
              }}
              aria-label="Coach messages"
              className="relative p-2 rounded-full border border-slate-200 text-slate-600 hover:text-navy hover:bg-slate-50 transition-colors"
            >
              <Mail size={16} />
              {unreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-navy text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadMessages}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setUnreadAlerts(0);
                showToast("success", `Daily Reminder: ${completedChecklistCount}/3 checklist goals completed today.`);
              }}
              aria-label="Daily reminders"
              className="relative p-2 rounded-full border border-slate-200 text-slate-600 hover:text-navy hover:bg-slate-50 transition-colors"
            >
              <Bell size={16} />
              {unreadAlerts > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-coral text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadAlerts}
                </span>
              )}
            </button>

            {/* User Avatar */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 flex-shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop"
                  alt={athleteName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-black uppercase text-navy">{athleteName}</div>
                <div className="text-[10px] text-slate-400 font-semibold">
                  {history.completedSlugs.length} Protocols Completed
                </div>
              </div>
            </div>
          </div>
        </div>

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

        {hydrated && !profile && (
          <div className="bg-gradient-to-r from-navy to-navy-light text-white rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-widest text-coral">
                Quick Start
              </div>
              <h2 className="text-sm sm:text-base font-black uppercase tracking-tight">
                No Personal Plan Saved Yet
              </h2>
              <p className="text-xs text-slate-200 max-w-xl">
                Load a balanced 7-day starter plan with 1 click, or customize your own body stats and schedule.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const starter = applyStarterSetup();
                  setProfile(starter);
                  setWeightLogs(loadWeightLogs());
                  setWeightInput(starter.weight);
                  showToast("success", "Starter Plan loaded! Your 7-day schedule and targets are ready.");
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

        {/* 3-Item Today's Simple Checklist */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-coral-dark">
                Daily Habits
              </span>
              <h2 className="text-sm sm:text-base font-black uppercase tracking-tight text-navy">
                Today&apos;s Simple Checklist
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
              <span className="text-[11px] font-mono text-slate-500">
                {[
                  isChecked("workout", autoWorkoutDone),
                  isChecked("water", autoWaterDone),
                  isChecked("meals", autoMealsDone),
                ].filter(Boolean).length}
                /3 Done Today
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: "workout", label: "Complete Today's Workout", auto: autoWorkoutDone, href: todayScheduled ? `/modules/${todayScheduled.slug}` : "/modules" },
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
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2
                      size={18}
                      className={done ? "text-emerald-600 flex-shrink-0" : "text-slate-300 flex-shrink-0"}
                    />
                    <span className={`text-xs font-bold truncate ${done ? "line-through opacity-75" : ""}`}>
                      {item.label}
                    </span>
                  </div>
                  <Link
                    href={item.href}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[10px] font-bold uppercase text-coral-dark hover:underline flex-shrink-0"
                  >
                    Go &rarr;
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* 
          MOBILE-ONLY VIEW SWITCHER PILLS 
          Allows mobile users to toggle seamlessly between Image 1 (Activities timeline) & Image 3 (Modern Biometrics)
        */}
        <div className="md:hidden flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setMobileMode("activities")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              mobileMode === "activities"
                ? "bg-navy text-white shadow-sm"
                : "text-slate-500 hover:text-navy"
            }`}
          >
            Daily Activities
          </button>
          <button
            onClick={() => setMobileMode("vitals")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              mobileMode === "vitals"
                ? "bg-navy text-white shadow-sm"
                : "text-slate-500 hover:text-navy"
            }`}
          >
            Biometrics & Cards
          </button>
        </div>

        {/* 
          ==================================================
          DESKTOP 4 TOP VITAL CARDS (MATCHING IMAGE 2)
          Heart Rate (82 bpm), Walking (1240), Swimming (30), Running (25)
          with colored gradients & real SVG sparkline wave graphs
          ==================================================
        */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Heart Rate (Coral / Orange) */}
          <div className="bg-gradient-to-br from-[#FE9C5F] to-[#E27B3D] text-white rounded-2xl p-3.5 sm:p-5 shadow-sm space-y-2 sm:space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
              <div className="flex items-center gap-1.5">
                <Heart size={13} fill="white" />
                <span>Heart Rate</span>
              </div>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-2xl sm:text-4xl font-black">82</span>
              <span className="text-[10px] sm:text-xs opacity-80">bpm</span>
            </div>
            {/* ECG Pulse Wave SVG */}
            <div className="h-6 sm:h-8 w-full">
              <svg className="w-full h-full stroke-white/90" viewBox="0 0 100 30" fill="none">
                <path d="M0 15 H20 L25 5 L30 25 L35 10 L40 20 L45 15 H100" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Card 2: Walking (Navy / Blue) */}
          <div className="bg-gradient-to-br from-[#1A3E72] to-[#0D2951] text-white rounded-2xl p-3.5 sm:p-5 shadow-sm space-y-2 sm:space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
              <div className="flex items-center gap-1.5">
                <Footprints size={13} />
                <span>Walking</span>
              </div>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-2xl sm:text-4xl font-black">1240</span>
              <span className="text-[10px] sm:text-xs opacity-80">steps</span>
            </div>
            {/* Smooth Step Wave SVG */}
            <div className="h-6 sm:h-8 w-full">
              <svg className="w-full h-full stroke-white/90" viewBox="0 0 100 30" fill="none">
                <path d="M0 20 Q 25 5, 50 18 T 100 12" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* Card 3: Swimming / Cardio (Amber / Gold) */}
          <div className="bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white rounded-2xl p-3.5 sm:p-5 shadow-sm space-y-2 sm:space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
              <div className="flex items-center gap-1.5">
                <Activity size={13} />
                <span>Swimming</span>
              </div>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-2xl sm:text-4xl font-black">30</span>
              <span className="text-[10px] sm:text-xs opacity-80">mins</span>
            </div>
            {/* Water Wave SVG */}
            <div className="h-6 sm:h-8 w-full">
              <svg className="w-full h-full stroke-white/90" viewBox="0 0 100 30" fill="none">
                <path d="M0 15 Q 12 5, 25 15 T 50 15 T 75 15 T 100 15" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* Card 4: Running (Sky Blue) */}
          <div className="bg-gradient-to-br from-[#0284C7] to-[#0369A1] text-white rounded-2xl p-3.5 sm:p-5 shadow-sm space-y-2 sm:space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
              <div className="flex items-center gap-1.5">
                <Flame size={13} />
                <span>Running</span>
              </div>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-2xl sm:text-4xl font-black">25</span>
              <span className="text-[10px] sm:text-xs opacity-80">mins</span>
            </div>
            {/* Runner Wave SVG */}
            <div className="h-6 sm:h-8 w-full">
              <svg className="w-full h-full stroke-white/90" viewBox="0 0 100 30" fill="none">
                <path d="M0 22 Q 30 8, 60 20 T 100 6" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* 
          ==================================================
          MIDDLE ROW (IMAGE 2):
          1. "Nutrition Fact" with 3 circular donut percentage rings
          2. "Average Steps" vertical bar chart with peak marker
          ==================================================
        */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Nutrition Fact Card */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-navy">Nutrition Fact</h2>
                <div className="text-[11px] text-slate-400">
                  Target: {targetKcal} kcal &bull; {loggedCount} Meals &bull; {waterLiters}L Water
                </div>
              </div>
              <Link href="/nutrition" className="text-xs font-bold uppercase text-navy hover:text-coral transition-colors flex items-center gap-1">
                <span>Fuel Log</span>
                <ChevronRight size={13} />
              </Link>
            </div>

            {/* 3 Circular Rings matching Image 2 */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {/* Carb Ring (Coral) */}
              <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-2">
                <div className="relative w-20 h-20 sm:w-28 sm:h-28 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="#F1F5F9" strokeWidth="3.5" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="#FE9C5F"
                      strokeWidth="3.5"
                      strokeDasharray="94.2"
                      strokeDashoffset={94.2 - (94.2 * 45) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400">Carb</div>
                    <div className="text-sm sm:text-lg font-black text-navy leading-none">45%</div>
                  </div>
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500">{targetCarbs}g &bull; Fuel</div>
              </div>

              {/* Protein Ring (Blue) */}
              <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-2">
                <div className="relative w-20 h-20 sm:w-28 sm:h-28 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="#F1F5F9" strokeWidth="3.5" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="#1A3E72"
                      strokeWidth="3.5"
                      strokeDasharray="94.2"
                      strokeDashoffset={94.2 - (94.2 * 35) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400">Protein</div>
                    <div className="text-sm sm:text-lg font-black text-navy leading-none">35%</div>
                  </div>
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500">{targetProtein}g &bull; Muscle</div>
              </div>

              {/* Fat Ring (Yellow) */}
              <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-2">
                <div className="relative w-20 h-20 sm:w-28 sm:h-28 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="#F1F5F9" strokeWidth="3.5" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="3.5"
                      strokeDasharray="94.2"
                      strokeDashoffset={94.2 - (94.2 * 20) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400">Fat</div>
                    <div className="text-sm sm:text-lg font-black text-navy leading-none">20%</div>
                  </div>
                </div>
                <div className="text-[10px] sm:text-[11px] font-mono text-slate-500">{targetFat}g &bull; Vital</div>
              </div>
            </div>

            {todayScheduled && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Scheduled Today ({todayScheduled.day})
                  </div>
                  <div className="text-xs font-black text-navy truncate">{todayScheduled.moduleTitle}</div>
                </div>
                <Link
                  href={`/modules/${todayScheduled.slug}`}
                  className="px-3.5 py-1.5 rounded-full bg-coral text-white text-[10px] font-bold uppercase tracking-wider hover:bg-coral-dark transition-colors flex-shrink-0"
                >
                  Start
                </Link>
              </div>
            )}
          </div>

          {/* Average Steps Bar Chart with Peak Marker (Image 2) */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-navy">Average Steps</h2>
                <div className="text-[11px] text-slate-400">Weekly Movement Volume & Output</div>
              </div>
              <span className="text-xs font-mono font-bold text-navy bg-slate-100 px-3 py-1 rounded-full">
                Avg: 3,420
              </span>
            </div>

            {/* Vertical Bar Chart */}
            <div className="relative h-44 sm:h-48 flex items-end justify-between gap-2 pt-6">
              {[
                { day: "Sunday", height: 45, val: "2200" },
                { day: "Monday", height: 60, val: "3100" },
                { day: "Tuesday", height: 50, val: "2700" },
                { day: "Wednesday", height: 88, val: "3648", isPeak: true },
                { day: "Thursday", height: 55, val: "2900" },
                { day: "Friday", height: 75, val: "3400" },
                { day: "Saturday", height: 40, val: "1900" },
              ].map((bar) => (
                <div key={bar.day} className="flex-1 flex flex-col items-center h-full justify-end group">
                  {/* Floating Tooltip Pill on Peak Day */}
                  {bar.isPeak && (
                    <div className="mb-1 px-2 py-0.5 rounded-md bg-amber-400 text-slate-900 text-[10px] font-black font-mono shadow-sm">
                      {bar.val}
                    </div>
                  )}

                  <div className="w-full max-w-[28px] h-full flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        bar.isPeak ? "bg-amber-400" : "bg-amber-100 hover:bg-amber-200"
                      }`}
                      style={{ height: `${bar.height}%` }}
                    />
                  </div>

                  <span className="text-[10px] font-mono text-slate-400 mt-2 truncate max-w-full">
                    {bar.day.slice(0, 3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 
          ==================================================
          MOBILE-SPECIFIC SECTION:
          When on mobile and mobileMode === "activities", render Image 1 Screen 2 & 3:
          7-Day date strip, Today's Fitness Activities card, Category pills, Timeline
          ==================================================
        */}
        <div className="md:hidden space-y-4">
          {mobileMode === "activities" ? (
            <>
              {/* 7-Day Date Selector Strip (Image 1 Screen 2) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3 text-xs font-bold text-slate-500 uppercase">
                  <span>05 - 11 (7 Days) January</span>
                  <span className="text-navy font-black">&bull;&bull;&bull;</span>
                </div>
                <div className="flex items-center justify-between gap-1 flex-wrap pb-1">
                  {WEEK_DAYS.map((item) => (
                    <button
                      key={item.day}
                      onClick={() => setSelectedDay(item.day)}
                      className={`flex flex-col items-center py-2.5 px-3 rounded-2xl text-xs transition-colors flex-1 min-w-[44px] ${
                        selectedDay === item.day
                          ? "bg-emerald-500 text-white font-black shadow-md scale-105"
                          : "text-slate-500 hover:text-navy hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-[10px] uppercase font-bold opacity-80">{item.name}</span>
                      <span className="text-sm font-black mt-0.5">{item.day}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Today's Fitness Activities Card (Image 1 Screen 3) */}
              <div className="bg-navy-dark text-white rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-tight">Today&apos;s Fitness Activities</h3>
                    <div className="text-xs text-slate-400 mt-0.5">Body Weight &bull; 7/9 Workout</div>
                  </div>
                  {/* 65% Circular Ring */}
                  <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="#1A3E72" strokeWidth="4" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="4"
                        strokeDasharray="88"
                        strokeDashoffset={88 - (88 * 65) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[11px] font-black text-white">65%</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-navy-light text-center">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Calories</div>
                    <div className="text-xs font-black text-white mt-0.5">1200 kcal</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Heart Rate</div>
                    <div className="text-xs font-black text-white mt-0.5">90 bpm</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Time</div>
                    <div className="text-xs font-black text-white mt-0.5">03:00 hr</div>
                  </div>
                </div>
              </div>

              {/* Category Pills (Image 1 Screen 3) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
                  <span>Category</span>
                  <ChevronRight size={14} />
                </div>
                <div className="flex items-center gap-2 flex-wrap pb-1">
                  {["All Type", "Cardio", "Muscle", "Weight"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                        categoryFilter === cat
                          ? "bg-emerald-500 text-white shadow-sm"
                          : "bg-white border border-slate-200 text-slate-600 hover:text-navy"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Daily Activities Timeline (Image 1 Screen 2) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Timeline Schedule
                </div>
                <div className="space-y-3">
                  {DAILY_ACTIVITIES.filter((act) =>
                    !searchQuery.trim() || act.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
                  ).map((act) => (
                    <div
                      key={act.id}
                      className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 transition-colors"
                    >
                      {/* Time Column */}
                      <div className="text-[11px] font-mono text-slate-400 text-center w-12 flex-shrink-0 pt-1">
                        <div className="font-bold text-navy">{act.time}</div>
                        <div className="text-[9px] opacity-75">{act.endTime}</div>
                      </div>

                      {/* Details & Progress */}
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-black uppercase text-navy">{act.title}</h4>
                          <span className="text-[10px] font-mono text-slate-400">
                            {act.completedSets} of {act.totalSets}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${(act.completedSets / act.totalSets) * 100}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1">
                          <span>{act.calories} kcal</span>
                          <span>{act.heartRate} bpm</span>
                          <span>{act.duration}</span>
                        </div>
                      </div>

                      {/* Play Action Button */}
                      <Link
                        href={`/modules/${act.slug}`}
                        className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm active:scale-95 transition-transform"
                      >
                        <Play size={12} fill="white" className="ml-0.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* 
              MOBILE VITALS CARDS (MATCHING IMAGE 3)
              Walk circular ring, Heart rate pink wave, Activity bars, Sleep bars
            */
            <div className="grid grid-cols-2 gap-3">
              {/* Card 1: Walk (Image 3) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Walk</span>
                  <Footprints size={16} className="text-navy" />
                </div>
                <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#F1F5F9" strokeWidth="4" />
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="#4338CA"
                      strokeWidth="4"
                      strokeDasharray="88"
                      strokeDashoffset={88 - (88 * 70) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="text-sm font-black text-navy leading-none">2831</div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 mt-0.5">Steps</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Heart Rate Pink Wave (Image 3) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Heart Rate</span>
                  <Heart size={16} className="text-rose-500" fill="#F43F5E" />
                </div>
                <div className="text-center py-1">
                  <div className="text-xl font-black text-navy">78</div>
                  <div className="text-[9px] uppercase font-bold text-slate-400">bpm</div>
                </div>
                <div className="h-14 w-full overflow-hidden rounded-xl bg-rose-50 flex items-end">
                  <svg className="w-full h-full text-rose-400" viewBox="0 0 100 40" fill="currentColor">
                    <path d="M0 40 Q 25 10, 50 30 T 100 20 L 100 40 L 0 40 Z" />
                  </svg>
                </div>
              </div>

              {/* Card 3: Activity Vertical Bars (Image 3) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Activity</span>
                  <Activity size={16} className="text-amber-500" />
                </div>
                <div>
                  <div className="text-lg font-black text-navy">3h 28m</div>
                  <div className="text-[9px] uppercase font-bold text-slate-400">Active Duration</div>
                </div>
                <div className="flex items-end gap-1 h-12 pt-2">
                  {[25, 40, 30, 70, 50, 90, 60, 45].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-amber-400 rounded-t-sm"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>

              {/* Card 4: Sleep Pills (Image 3) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Sleep</span>
                  <Moon size={16} className="text-sky-500" />
                </div>
                <div>
                  <div className="text-lg font-black text-navy">7h 32m</div>
                  <div className="text-[9px] uppercase font-bold text-slate-400">Rest Restorative</div>
                </div>
                <div className="flex items-center gap-1.5 h-12">
                  <div className="h-8 flex-1 bg-sky-200 rounded-full" />
                  <div className="h-10 flex-[2] bg-sky-500 rounded-full" />
                  <div className="h-6 flex-1 bg-sky-300 rounded-full" />
                  <div className="h-9 flex-[1.5] bg-sky-400 rounded-full" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 
          ==================================================
          TRENDING EXERCISES SECTION (MATCHING IMAGE 2)
          2 rows of 4 cards (8 cards total) with photo thumbnails, titles, article badges
          ==================================================
        */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-navy">Trending Exercises</h2>
              <div className="text-[11px] text-slate-400">Curated Workouts & Form Masterclasses</div>
            </div>
            <Link href="/modules" className="text-xs font-bold uppercase text-navy hover:text-coral transition-colors flex items-center gap-1">
              <span>View All</span>
              <ChevronRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {TRENDING_EXERCISES.map((item, idx) => (
              <Link
                key={idx}
                href={item.slug.startsWith("/") ? item.slug : `/modules/${item.slug}`}
                className="group bg-white border border-slate-200 rounded-2xl overflow-hidden p-2.5 sm:p-3 hover:border-navy transition-all duration-200 flex items-center gap-3 shadow-sm"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs font-bold text-navy truncate group-hover:text-coral transition-colors">
                    {item.title}
                  </h3>
                  <div className="text-[10px] text-slate-400 mt-0.5">{item.count}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* 
          ==================================================
          YOUR GOALS SECTION (MATCHING IMAGE 2)
          Sleep, Water, Weight, Fat, SMM with metric bars
          ==================================================
        */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-navy">Your Goals</h2>
            <span className="text-[11px] font-mono text-slate-400">Monthly Targets</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {/* Goal 1: Sleep */}
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Moon size={14} className="text-indigo-500" />
                  <span>Sleep</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">7.5/8 hr</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-[93%] rounded-full" />
              </div>
            </div>

            {/* Goal 2: Water */}
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Droplets size={14} className="text-sky-500" />
                  <span>Water</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">18/32 cup</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-sky-500 w-[56%] rounded-full" />
              </div>
            </div>

            {/* Goal 3: Interactive Today's Weight Log */}
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2 col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 gap-1">
                <span className="flex items-center">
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
              <div className="text-[10px] font-mono text-navy font-bold">
                Current: {unitSystem === "imperial" ? `${kgToLbs(latestWeight)} lbs` : `${latestWeight} kg`}{" "}
                {weightLogs.length > 1 && (
                  <span className={weightDelta <= 0 ? "text-emerald-600" : "text-coral-dark"}>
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
                  className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-navy focus:outline-none focus:border-navy"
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
                          ? "Please enter a valid weight between 55 and 660 lbs."
                          : "Please enter a valid body weight between 25 and 300 kg."
                      );
                      return;
                    }
                    setWeightLogs(logDailyWeight(valKg));
                    showToast(
                      "success",
                      `Logged today's weight: ${raw} ${unitSystem === "imperial" ? "lbs" : "kg"}!`
                    );
                  }}
                  className="px-2.5 py-1 rounded-lg bg-navy text-white text-[10px] font-bold uppercase tracking-wider hover:bg-coral transition-colors flex-shrink-0"
                >
                  Log
                </button>
              </div>
            </div>

            {/* Goal 4: Fat */}
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  Body Fat
                  <InfoTip
                    label="Body Fat"
                    text="Estimated percentage of body weight that comes from fat tissue."
                  />
                </span>
                <span className="text-[10px] font-mono text-slate-400">12/9.5%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-coral w-[65%] rounded-full" />
              </div>
            </div>

            {/* Goal 5: SMM (Skeletal Muscle Mass) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2 col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  SMM
                  <InfoTip
                    label="Skeletal Muscle Mass"
                    text="Skeletal Muscle Mass — the muscles attached to your bones that drive strength and metabolism."
                  />
                </span>
                <span className="text-[10px] font-mono text-slate-400">22/28 kg</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-navy w-[80%] rounded-full" />
              </div>
            </div>
          </div>

          <div className="md:hidden pt-1">
            <button
              type="button"
              onClick={() => setShowMobileAnalytics((v) => !v)}
              className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 text-xs font-bold uppercase tracking-wider text-navy flex items-center justify-between shadow-sm"
            >
              <span>{showMobileAnalytics ? "Hide Detailed Charts & Recovery" : "Show Detailed Charts & Recovery"}</span>
              <span>{showMobileAnalytics ? "−" : "+"}</span>
            </button>
          </div>

          {/* 48h Muscle Recovery Heatmap */}
          <div className={`${showMobileAnalytics ? "block" : "hidden md:block"} space-y-3 pt-2`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-navy">
                  48h Muscle Recovery Heatmap
                </h2>
                <p className="text-[11px] text-slate-500">
                  Recently trained muscles highlight in Coral; rested groups are ready for overload.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
                {fatiguedCategories.length} Recovering
              </span>
            </div>
            <AnatomyMap compact fatiguedCategories={fatiguedCategories} />
          </div>

          <div className={`${showMobileAnalytics ? "block" : "hidden md:block"} pt-2`}>
            <AnalyticsPanel history={history} />
          </div>

          {/* 1-Click Backup & Restore User Data */}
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
                    setHistory(loadHistory());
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
                    showToast("success", `Restored ${res.count} saved items!`);
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
