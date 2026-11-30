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
}

export interface StoredHistory {
  completedSlugs: string[];
  totalMinutes: number;
  totalCalories: number;
  lastCompletedTitle?: string;
  lastCompletedAt?: string;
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

export function recordCompletedModule(slug: string, title: string, mins: number, calories: number): void {
  if (typeof window === "undefined") return;
  try {
    const current = loadHistory();
    const updated: StoredHistory = {
      completedSlugs: current.completedSlugs.includes(slug)
        ? current.completedSlugs
        : [...current.completedSlugs, slug],
      totalMinutes: current.totalMinutes + mins,
      totalCalories: current.totalCalories + calories,
      lastCompletedTitle: title,
      lastCompletedAt: new Date().toISOString(),
    };
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
  } catch {
    // ignore
  }
}
