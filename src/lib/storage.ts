export interface ScheduledDay {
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

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface StoredProfile {
  name: string;
  height: string;
  weight: string;
  age: string;
  sex: "male" | "female";
  goal: string;
  activityIdx: number;
  equipPref: "without" | "with" | "mixed";
  units: { height: "cm" | "ft"; weight: "kg" | "lbs" };
  targets: MacroTargets;
  schedule: ScheduledDay[];
}

export interface StoredNutrition {
  loggedMealIds: string[];
  waterMl: number;
  ethnicity?: string;
  dietStyle?: "all" | "vegetarian" | "vegan";
  nutritionGoal?: "fat_loss" | "maintenance" | "muscle_gain";
}

export interface PersonalRecord {
  weightKg: number;
  reps: number;
  e1rm: number;
  date: string;
}

export interface StoredHistory {
  completedSlugs: string[];
  totalMinutes: number;
  totalCalories: number;
  lastCompletedTitle?: string;
  lastCompletedAt?: string;
  dailyActivity?: Record<string, number>;
  personalRecords?: Record<string, PersonalRecord>;
  categoryHistory?: Record<string, string>;
}

const KEYS = {
  PROFILE: "strivexis_profile_v1",
  NUTRITION: "strivexis_nutrition_v1",
  HISTORY: "strivexis_history_v1",
};

export function loadProfile(): StoredProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEYS.PROFILE);
    return raw ? (JSON.parse(raw) as StoredProfile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: StoredProfile): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function loadNutrition(): StoredNutrition | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEYS.NUTRITION);
    return raw ? (JSON.parse(raw) as StoredNutrition) : null;
  } catch {
    return null;
  }
}

export function saveNutrition(data: StoredNutrition): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEYS.NUTRITION, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function loadHistory(): StoredHistory {
  if (typeof window === "undefined") {
    return { completedSlugs: [], totalMinutes: 0, totalCalories: 0 };
  }
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    return raw
      ? (JSON.parse(raw) as StoredHistory)
      : { completedSlugs: [], totalMinutes: 0, totalCalories: 0 };
  } catch {
    return { completedSlugs: [], totalMinutes: 0, totalCalories: 0 };
  }
}

export function recordCompletedModule(
  slug: string,
  title: string,
  mins: number,
  calories: number,
  category?: string
): void {
  if (typeof window === "undefined") return;
  try {
    const current = loadHistory();
    const todayKey = new Date().toISOString().slice(0, 10);
    const dailyActivity = { ...(current.dailyActivity || {}) };
    dailyActivity[todayKey] = (dailyActivity[todayKey] || 0) + mins;

    const categoryHistory = { ...(current.categoryHistory || {}) };
    if (category) {
      categoryHistory[category] = new Date().toISOString();
    }

    const updated: StoredHistory = {
      completedSlugs: current.completedSlugs.includes(slug)
        ? current.completedSlugs
        : [...current.completedSlugs, slug],
      totalMinutes: current.totalMinutes + mins,
      totalCalories: current.totalCalories + calories,
      lastCompletedTitle: title,
      lastCompletedAt: new Date().toISOString(),
      dailyActivity,
      personalRecords: current.personalRecords || {},
      categoryHistory,
    };
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

export function recordPersonalRecord(
  exerciseId: string,
  weightKg: number,
  reps: number
): { isNewPr: boolean; e1rm: number; previousBest: number } {
  const e1rm = Math.round(weightKg * (1 + reps / 30));
  if (typeof window === "undefined") {
    return { isNewPr: false, e1rm, previousBest: 0 };
  }
  const current = loadHistory();
  const records = { ...(current.personalRecords || {}) };
  const prev = records[exerciseId]?.e1rm || 0;
  const isNewPr = e1rm > prev && weightKg > 0 && reps > 0;

  if (isNewPr) {
    records[exerciseId] = {
      weightKg,
      reps,
      e1rm,
      date: new Date().toISOString().slice(0, 10),
    };
    const todayKey = new Date().toISOString().slice(0, 10);
    const dailyActivity = { ...(current.dailyActivity || {}) };
    dailyActivity[todayKey] = (dailyActivity[todayKey] || 0) + 5;
    try {
      localStorage.setItem(
        KEYS.HISTORY,
        JSON.stringify({ ...current, personalRecords: records, dailyActivity })
      );
    } catch {
      // ignore
    }
  }
  return { isNewPr, e1rm, previousBest: prev };
}

export function loadFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("strivexis_favorites_v1");
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteSlug(slug: string): string[] {
  const current = loadFavorites();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [...current, slug];
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("strivexis_favorites_v1", JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export interface WeightEntry {
  date: string;
  weightKg: number;
}

export function loadWeightLogs(): WeightEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("strivexis_weights_v1");
    return raw ? (JSON.parse(raw) as WeightEntry[]) : [];
  } catch {
    return [];
  }
}

export function logDailyWeight(weightKg: number): WeightEntry[] {
  const today = new Date().toISOString().slice(0, 10);
  const current = loadWeightLogs().filter((w) => w.date !== today);
  const next = [...current, { date: today, weightKg }].slice(-14);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("strivexis_weights_v1", JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function loadDailyChecklist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const today = new Date().toISOString().slice(0, 10);
    const raw = localStorage.getItem(`strivexis_checklist_${today}`);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleDailyChecklistItem(id: string): string[] {
  const current = loadDailyChecklist();
  const next = current.includes(id)
    ? current.filter((x) => x !== id)
    : [...current, id];
  if (typeof window !== "undefined") {
    try {
      const today = new Date().toISOString().slice(0, 10);
      localStorage.setItem(`strivexis_checklist_${today}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export interface GroceryItem {
  id: string;
  name: string;
  checked: boolean;
}

const GROCERY_KEY = "strivexis_grocery_v1";

export function loadGroceryList(): GroceryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GROCERY_KEY);
    return raw ? (JSON.parse(raw) as GroceryItem[]) : [];
  } catch {
    return [];
  }
}

function saveGroceryList(items: GroceryItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(GROCERY_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function addGroceryItems(names: string[]): GroceryItem[] {
  const current = loadGroceryList();
  const existingNames = new Set(current.map((i) => i.name.trim().toLowerCase()));
  const additions: GroceryItem[] = [];
  for (const raw of names) {
    const clean = raw.trim();
    if (!clean) continue;
    if (!existingNames.has(clean.toLowerCase())) {
      existingNames.add(clean.toLowerCase());
      additions.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: clean,
        checked: false,
      });
    }
  }
  const next = [...additions, ...current];
  saveGroceryList(next);
  return next;
}

export function toggleGroceryItem(id: string): GroceryItem[] {
  const next = loadGroceryList().map((i) => (i.id === id ? { ...i, checked: !i.checked } : i));
  saveGroceryList(next);
  return next;
}

export function removeGroceryItem(id: string): GroceryItem[] {
  const next = loadGroceryList().filter((i) => i.id !== id);
  saveGroceryList(next);
  return next;
}

export function clearCheckedGroceryItems(): GroceryItem[] {
  const next = loadGroceryList().filter((i) => !i.checked);
  saveGroceryList(next);
  return next;
}

export function applyStarterSetup(): StoredProfile {
  const starter: StoredProfile = {
    name: "Starter Athlete",
    height: "174",
    weight: "72",
    age: "27",
    sex: "male",
    goal: "Lean Muscle & Energy",
    activityIdx: 2,
    equipPref: "without",
    units: { height: "cm", weight: "kg" },
    targets: { calories: 2350, protein: 145, carbs: 265, fat: 72 },
    schedule: [
      { day: "Mon", name: "Monday", moduleTitle: "Chest Bodyweight Sculpt", slug: "chest-bodyweight-sculpt", category: "Chest", duration: "18 min", durationMins: 18, calories: 190, equipment: "No Equipment", level: "Beginner", focus: "Push endurance & upper body tone" },
      { day: "Tue", name: "Tuesday", moduleTitle: "Leg Power Squat", slug: "leg-power-squat", category: "Legs", duration: "22 min", durationMins: 22, calories: 240, equipment: "No Equipment", level: "Beginner", focus: "Glutes, quads & athletic base" },
      { day: "Wed", name: "Wednesday", moduleTitle: "Morning Breath & Spine Flow", slug: "morning-breath-spine-flow", category: "Yoga", duration: "15 min", durationMins: 15, calories: 85, equipment: "No Equipment", level: "Beginner", focus: "Recovery & mobility", isRest: true },
      { day: "Thu", name: "Thursday", moduleTitle: "Back Lat Width & Posture", slug: "back-bodyweight-posture", category: "Back", duration: "18 min", durationMins: 18, calories: 175, equipment: "No Equipment", level: "Beginner", focus: "Upper back & posture strength" },
      { day: "Fri", name: "Friday", moduleTitle: "Full Body Metabolic Ignition", slug: "full-body-metabolic-ignition", category: "Conditioning", duration: "20 min", durationMins: 20, calories: 260, equipment: "No Equipment", level: "Intermediate", focus: "Stamina & fat burn" },
      { day: "Sat", name: "Saturday", moduleTitle: "Core & Abs Shred", slug: "core-abs-shred", category: "Core", duration: "15 min", durationMins: 15, calories: 155, equipment: "No Equipment", level: "Beginner", focus: "Midsection stability" },
      { day: "Sun", name: "Sunday", moduleTitle: "Deep Rest & Hydration", slug: "morning-breath-spine-flow", category: "Yoga", duration: "10 min", durationMins: 10, calories: 50, equipment: "No Equipment", level: "Beginner", focus: "Full recovery day", isRest: true },
    ],
  };
  saveProfile(starter);
  logDailyWeight(72);
  return starter;
}

export type UnitSystem = "metric" | "imperial";

const UNIT_KEY = "strivexis_units_v1";

export function loadUnitSystem(): UnitSystem {
  if (typeof window === "undefined") return "metric";
  try {
    const raw = localStorage.getItem(UNIT_KEY);
    return raw === "imperial" ? "imperial" : "metric";
  } catch {
    return "metric";
  }
}

export function saveUnitSystem(unit: UnitSystem) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(UNIT_KEY, unit);
  } catch {
    // ignore
  }
}

export function kgToLbs(kg: number): number {
  return Number((kg * 2.20462).toFixed(1));
}

export function lbsToKg(lbs: number): number {
  return Number((lbs / 2.20462).toFixed(1));
}

export function cmToInches(cm: number): number {
  return Number((cm / 2.54).toFixed(1));
}

export function inchesToCm(inches: number): number {
  return Number((inches * 2.54).toFixed(1));
}

export function exportAllUserData(): string {
  if (typeof window === "undefined") return "{}";
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("strivexis_")) {
      const val = localStorage.getItem(k);
      if (val !== null) data[k] = val;
    }
  }
  return JSON.stringify(
    { app: "strivexis", exportedAt: new Date().toISOString(), data },
    null,
    2
  );
}

export function importAllUserData(rawJson: string): { ok: boolean; count: number; error?: string } {
  if (typeof window === "undefined") return { ok: false, count: 0, error: "Browser unavailable" };
  try {
    const parsed = JSON.parse(rawJson) as { app?: string; data?: Record<string, string> };
    if (!parsed || parsed.app !== "strivexis" || !parsed.data || typeof parsed.data !== "object") {
      return { ok: false, count: 0, error: "Invalid Strivexis backup file." };
    }
    let count = 0;
    for (const [k, v] of Object.entries(parsed.data)) {
      if (k.startsWith("strivexis_") && typeof v === "string") {
        localStorage.setItem(k, v);
        count++;
      }
    }
    return { ok: true, count };
  } catch {
    return { ok: false, count: 0, error: "Could not read backup JSON file." };
  }
}

export interface StreakRestoreState {
  month: string;
  restoredDates: string[];
}

export interface StreakSummary {
  streak: number;
  brokenDate: string | null;
  restoresLeft: number;
  restoredDates: string[];
}

const STREAK_RESTORE_KEY = "strivexis_streak_restores_v1";
const MAX_MONTHLY_RESTORES = 3;

function currentMonthKey(): string {
  return new Date().toISOString().slice(0, 7);
}

export function loadStreakRestores(): StreakRestoreState {
  const month = currentMonthKey();
  if (typeof window === "undefined") return { month, restoredDates: [] };
  try {
    const raw = localStorage.getItem(STREAK_RESTORE_KEY);
    if (!raw) return { month, restoredDates: [] };
    const parsed = JSON.parse(raw) as StreakRestoreState;
    if (parsed.month !== month || !Array.isArray(parsed.restoredDates)) {
      return { month, restoredDates: [] };
    }
    return parsed;
  } catch {
    return { month, restoredDates: [] };
  }
}

export function computeStreak(
  dailyActivity: Record<string, number> = {},
  restoreState?: StreakRestoreState
): StreakSummary {
  const state = restoreState ?? loadStreakRestores();
  const restoredSet = new Set(state.restoredDates);
  const restoresLeft = Math.max(0, MAX_MONTHLY_RESTORES - state.restoredDates.length);

  const cursor = new Date();
  let streak = 0;
  let brokenDate: string | null = null;

  // Check today first (if non-Sunday and active/restored, include it; otherwise start checking from yesterday)
  const todayKey = cursor.toISOString().slice(0, 10);
  if (cursor.getDay() !== 0 && ((dailyActivity[todayKey] || 0) > 0 || restoredSet.has(todayKey))) {
    streak += 1;
  }

  for (let i = 1; i <= 120; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    // Sundays are rest days and are not counted in streaks
    if (d.getDay() === 0) continue;

    const key = d.toISOString().slice(0, 10);
    if ((dailyActivity[key] || 0) > 0 || restoredSet.has(key)) {
      streak += 1;
    } else {
      brokenDate = key;
      break;
    }
  }

  return {
    streak,
    brokenDate,
    restoresLeft,
    restoredDates: state.restoredDates,
  };
}

export function restoreStreakDay(dateKey: string): {
  ok: boolean;
  summary: StreakSummary;
  error?: string;
} {
  const month = currentMonthKey();
  const current = loadStreakRestores();
  if (current.restoredDates.length >= MAX_MONTHLY_RESTORES) {
    return {
      ok: false,
      summary: computeStreak(loadHistory().dailyActivity, current),
      error: "All 3 monthly streak restores have been used this month.",
    };
  }
  const next: StreakRestoreState = {
    month,
    restoredDates: current.restoredDates.includes(dateKey)
      ? current.restoredDates
      : [...current.restoredDates, dateKey],
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STREAK_RESTORE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return {
    ok: true,
    summary: computeStreak(loadHistory().dailyActivity, next),
  };
}

const BIOMETRICS_LAST_UPDATED_KEY = "strivexis_biometrics_last_updated_v1";
const BIOMETRIC_COOLDOWN_DAYS = 90;
const BIOMETRIC_COOLDOWN_MS = BIOMETRIC_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;

export interface BiometricLockStatus {
  canUpdate: boolean;
  lastUpdatedAt: string | null;
  nextAllowedDate: string | null;
  daysRemaining: number;
}

export function getBiometricLockStatus(): BiometricLockStatus {
  if (typeof window === "undefined") {
    return { canUpdate: true, lastUpdatedAt: null, nextAllowedDate: null, daysRemaining: 0 };
  }
  try {
    const raw = localStorage.getItem(BIOMETRICS_LAST_UPDATED_KEY);
    if (!raw) {
      return { canUpdate: true, lastUpdatedAt: null, nextAllowedDate: null, daysRemaining: 0 };
    }
    const lastMs = Date.parse(raw);
    if (Number.isNaN(lastMs)) {
      return { canUpdate: true, lastUpdatedAt: null, nextAllowedDate: null, daysRemaining: 0 };
    }
    const nextMs = lastMs + BIOMETRIC_COOLDOWN_MS;
    const remainingMs = nextMs - Date.now();
    if (remainingMs <= 0) {
      return {
        canUpdate: true,
        lastUpdatedAt: new Date(lastMs).toISOString(),
        nextAllowedDate: null,
        daysRemaining: 0,
      };
    }
    const daysRemaining = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
    return {
      canUpdate: false,
      lastUpdatedAt: new Date(lastMs).toISOString(),
      nextAllowedDate: new Date(nextMs).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      daysRemaining,
    };
  } catch {
    return { canUpdate: true, lastUpdatedAt: null, nextAllowedDate: null, daysRemaining: 0 };
  }
}

export function recordBiometricUpdate(): BiometricLockStatus {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(BIOMETRICS_LAST_UPDATED_KEY, new Date().toISOString());
    } catch {
      // ignore
    }
  }
  return getBiometricLockStatus();
}
