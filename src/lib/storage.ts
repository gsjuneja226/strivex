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
  dietStyle?: "all" | "vegetarian";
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
