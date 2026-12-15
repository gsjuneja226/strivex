"use client";
import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Plus, Check, Globe2, Utensils, ShoppingCart, Copy, ChefHat, X, Refrigerator, Trash2 } from "lucide-react";
import {
  loadNutrition,
  saveNutrition,
  loadProfile,
  MacroTargets,
  GroceryItem,
  loadGroceryList,
  addGroceryItems,
  toggleGroceryItem,
  removeGroceryItem,
  clearCheckedGroceryItems,
} from "@/lib/storage";
import { MealScanner, ScannedMeal } from "@/components/MealScanner";
import { InfoTip } from "@/components/InfoTip";
import {
  ETHNICITIES,
  EthnicityId,
  DietStyle,
  NutritionGoal,
  generateEthnicNutritionPlan,
  generateCulturalGroceryList,
  getMealPrepGuide,
  PANTRY_QUICK_PICKS,
  generatePantryMeal,
  ScaledPlanMeal,
} from "@/lib/ethnicityNutrition";

interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  image: string;
  category: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  timing: string;
}

const NUTRITION_ITEMS: Meal[] = [
  // BREAKFAST
  {
    id: "m-01",
    name: "Greek Yogurt Berry Protein Bowl",
    calories: 340,
    protein: 30,
    carbs: 38,
    fat: 7,
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?q=80&w=600&auto=format&fit=crop",
    category: "Breakfast",
    timing: "Morning Activation",
  },
  {
    id: "m-02",
    name: "Spinach Egg White Scramble & Sourdough",
    calories: 380,
    protein: 36,
    carbs: 32,
    fat: 9,
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=600&auto=format&fit=crop",
    category: "Breakfast",
    timing: "Morning Activation",
  },
  {
    id: "m-03",
    name: "Rolled Steel Cut Oats with Chia & Whey",
    calories: 420,
    protein: 32,
    carbs: 58,
    fat: 8,
    image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?q=80&w=600&auto=format&fit=crop",
    category: "Breakfast",
    timing: "Pre-Training Window",
  },
  {
    id: "m-04",
    name: "Smoked Salmon, Avocado & Seeded Toast",
    calories: 450,
    protein: 34,
    carbs: 35,
    fat: 18,
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=600&auto=format&fit=crop",
    category: "Breakfast",
    timing: "Morning Activation",
  },
  {
    id: "m-05",
    name: "Cottage Cheese & Honey Walnut Parfait",
    calories: 310,
    protein: 29,
    carbs: 26,
    fat: 8,
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop",
    category: "Breakfast",
    timing: "Morning Fuel",
  },
  {
    id: "m-06",
    name: "Banana Protein Pancakes with Pure Maple",
    calories: 440,
    protein: 35,
    carbs: 60,
    fat: 6,
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?q=80&w=600&auto=format&fit=crop",
    category: "Breakfast",
    timing: "High Output Day",
  },

  // LUNCH
  {
    id: "m-07",
    name: "Grilled Herb Chicken Breast & Tri-Color Quinoa",
    calories: 560,
    protein: 54,
    carbs: 50,
    fat: 12,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    category: "Lunch",
    timing: "Midday Fueling",
  },
  {
    id: "m-08",
    name: "Citrus Flank Steak & Roasted Sweet Potatoes",
    calories: 620,
    protein: 50,
    carbs: 54,
    fat: 18,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop",
    category: "Lunch",
    timing: "Post-Hypertrophy Window",
  },
  {
    id: "m-09",
    name: "Yellowfin Tuna Poke Bowl & Edamame",
    calories: 510,
    protein: 46,
    carbs: 48,
    fat: 11,
    image: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?q=80&w=600&auto=format&fit=crop",
    category: "Lunch",
    timing: "Clean Glycogen Refuel",
  },
  {
    id: "m-10",
    name: "Mediterranean Turkey & Hummus Wrap",
    calories: 480,
    protein: 42,
    carbs: 44,
    fat: 14,
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=600&auto=format&fit=crop",
    category: "Lunch",
    timing: "Sustained Energy",
  },
  {
    id: "m-11",
    name: "Tofu, Brown Rice & Steamed Greens Bowl",
    calories: 460,
    protein: 34,
    carbs: 56,
    fat: 12,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
    category: "Lunch",
    timing: "Plant-Based Recovery",
  },
  {
    id: "m-12",
    name: "Lemon Pepper Cod with Sautéed Asparagus",
    calories: 410,
    protein: 45,
    carbs: 22,
    fat: 10,
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=600&auto=format&fit=crop",
    category: "Lunch",
    timing: "Lean Cut Window",
  },

  // DINNER
  {
    id: "m-13",
    name: "Pan-Seared Atlantic Salmon & Roasted Broccolini",
    calories: 540,
    protein: 46,
    carbs: 28,
    fat: 22,
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600&auto=format&fit=crop",
    category: "Dinner",
    timing: "Nightly Cellular Recovery",
  },
  {
    id: "m-14",
    name: "Lean Ground Turkey Bowl with Black Beans & Rice",
    calories: 580,
    protein: 48,
    carbs: 55,
    fat: 14,
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=600&auto=format&fit=crop",
    category: "Dinner",
    timing: "Nightly Cellular Recovery",
  },
  {
    id: "m-15",
    name: "Prime Sirloin Steak with Roasted Fingerling Potatoes",
    calories: 640,
    protein: 52,
    carbs: 45,
    fat: 22,
    image: "https://images.unsplash.com/photo-1558030006-450675393462?q=80&w=600&auto=format&fit=crop",
    category: "Dinner",
    timing: "Hypertrophy Synthesis",
  },
  {
    id: "m-16",
    name: "Herb Crusted Chicken Thighs & Roasted Carrots",
    calories: 520,
    protein: 44,
    carbs: 32,
    fat: 18,
    image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=600&auto=format&fit=crop",
    category: "Dinner",
    timing: "Evening Replenishment",
  },
  {
    id: "m-17",
    name: "Grilled Halibut with Lemon Garlic Zucchini",
    calories: 430,
    protein: 42,
    carbs: 18,
    fat: 14,
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=600&auto=format&fit=crop",
    category: "Dinner",
    timing: "Metabolic Optimization",
  },
  {
    id: "m-18",
    name: "Tempeh & Lentil Curry with Jasmine Rice",
    calories: 500,
    protein: 32,
    carbs: 62,
    fat: 12,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=600&auto=format&fit=crop",
    category: "Dinner",
    timing: "Anti-Inflammatory",
  },

  // SNACK & POST-WORKOUT
  {
    id: "m-19",
    name: "Whey Isolate Rapid Hydrolysate Shake",
    calories: 270,
    protein: 34,
    carbs: 22,
    fat: 3,
    image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=600&auto=format&fit=crop",
    category: "Snack",
    timing: "Immediate Post-Workout",
  },
  {
    id: "m-20",
    name: "Cold-Pressed Tart Cherry & BCAA Recovery Elixir",
    calories: 140,
    protein: 12,
    carbs: 22,
    fat: 0,
    image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?q=80&w=600&auto=format&fit=crop",
    category: "Snack",
    timing: "Post-Eccentric Recovery",
  },
  {
    id: "m-21",
    name: "Dark Chocolate & Raw Almond Nut Cluster",
    calories: 260,
    protein: 10,
    carbs: 16,
    fat: 18,
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
    category: "Snack",
    timing: "Sustained Mental Focus",
  },
  {
    id: "m-22",
    name: "Hard Boiled Pasture Eggs & Sea Salt Pretzels",
    calories: 280,
    protein: 20,
    carbs: 24,
    fat: 10,
    image: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?q=80&w=600&auto=format&fit=crop",
    category: "Snack",
    timing: "Electrolyte Balance",
  },
  {
    id: "m-23",
    name: "Rice Cakes with Raw Peanut Butter & Banana",
    calories: 310,
    protein: 12,
    carbs: 42,
    fat: 12,
    image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?q=80&w=600&auto=format&fit=crop",
    category: "Snack",
    timing: "60-Min Pre-Workout",
  },
  {
    id: "m-24",
    name: "High-Protein Vanilla Chia Pudding",
    calories: 290,
    protein: 24,
    carbs: 28,
    fat: 9,
    image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?q=80&w=600&auto=format&fit=crop",
    category: "Snack",
    timing: "Overnight Synthesis",
  },
  {
    id: "m-25",
    name: "Tofu Scramble & Avocado Sourdough",
    calories: 410,
    protein: 28,
    carbs: 38,
    fat: 16,
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=600&auto=format&fit=crop",
    category: "Breakfast",
    timing: "Morning Plant Fuel",
  },
  {
    id: "m-26",
    name: "Peanut Butter & Hemp Overnight Oats",
    calories: 440,
    protein: 24,
    carbs: 54,
    fat: 14,
    image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?q=80&w=600&auto=format&fit=crop",
    category: "Breakfast",
    timing: "Sustained Morning Energy",
  },
  {
    id: "m-27",
    name: "Roasted Chickpea & Quinoa Power Bowl",
    calories: 490,
    protein: 24,
    carbs: 62,
    fat: 14,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
    category: "Lunch",
    timing: "Post-Workout Plant Fuel",
  },
  {
    id: "m-28",
    name: "Black Bean & Edamame Fajita Bowl",
    calories: 520,
    protein: 30,
    carbs: 64,
    fat: 13,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    category: "Dinner",
    timing: "Evening Plant Recovery",
  },
];

const MEAT_PATTERN =
  /\b(chicken|beef|steak|turkey|salmon|tuna|shrimp|fish|pork|lamb|bacon|cod|tilapia|sirloin|bison|halibut)\b/i;
const ANIMAL_BYPRODUCT_PATTERN =
  /\b(egg|eggs|paneer|yogurt|greek yogurt|whey|milk|cheese|feta|halloumi|cottage|butter|ghee|cream|honey|casein)\b/i;

function isMealAllowedForDiet(mealName: string, style: DietStyle): boolean {
  if (style === "all") return true;
  if (MEAT_PATTERN.test(mealName)) return false;
  if (style === "vegan" && ANIMAL_BYPRODUCT_PATTERN.test(mealName)) return false;
  return true;
}

const DAILY_WATER_TARGET = 3000;

export default function NutritionPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [loggedMealIds, setLoggedMealIds] = useState<string[]>(["m-01", "m-07", "m-13", "m-19"]);
  const [waterMl, setWaterMl] = useState(1750);
  const [searchQuery, setSearchQuery] = useState("");
  const [targets, setTargets] = useState<MacroTargets>({
    calories: 2400,
    protein: 180,
    carbs: 240,
    fat: 70,
  });
  const [hydrated, setHydrated] = useState(false);
  const [edSafeMode, setEdSafeMode] = useState(false);
  const [mobileTab, setMobileTab] = useState<"macros" | "fridge" | "diet">("macros");
  const [scannedMeals, setScannedMeals] = useState<ScannedMeal[]>([]);
  const [ethnicity, setEthnicity] = useState<EthnicityId>("indian");
  const [dietStyle, setDietStyle] = useState<DietStyle>("all");
  const [nutritionGoal, setNutritionGoal] = useState<NutritionGoal>("maintenance");
  const [appliedEthnicMeals, setAppliedEthnicMeals] = useState<ScaledPlanMeal[]>([]);
  const [showGrocery, setShowGrocery] = useState(false);
  const [groceryDays, setGroceryDays] = useState<1 | 7>(7);
  const [checkedGrocery, setCheckedGrocery] = useState<string[]>([]);
  const [copiedGrocery, setCopiedGrocery] = useState(false);
  const [portionOverrides, setPortionOverrides] = useState<Record<string, number>>({});
  const [activePrepMeal, setActivePrepMeal] = useState<ScaledPlanMeal | null>(null);
  const [pantryInput, setPantryInput] = useState("Eggs, Spinach, Oats");
  const [pantryLogged, setPantryLogged] = useState(false);
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const [newGroceryInput, setNewGroceryInput] = useState("");
  const [groceryFeedback, setGroceryFeedback] = useState<string | null>(null);

  const showGroceryFeedback = (msg: string) => {
    setGroceryFeedback(msg);
    setTimeout(() => setGroceryFeedback((prev) => (prev === msg ? null : prev)), 2500);
  };

  const pantryMeal = useMemo(() => {
    const tokens = pantryInput.split(",").map((s) => s.trim()).filter(Boolean);
    return generatePantryMeal(tokens);
  }, [pantryInput]);

  const togglePantryIngredient = (item: string) => {
    const current = pantryInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some((c) => c.toLowerCase() === item.toLowerCase());
    const next = exists
      ? current.filter((c) => c.toLowerCase() !== item.toLowerCase())
      : [...current, item];
    setPantryInput(next.join(", "));
    setPantryLogged(false);
  };

  useEffect(() => {
    const saved = loadNutrition();
    if (saved) {
      setLoggedMealIds(saved.loggedMealIds);
      setWaterMl(saved.waterMl);
      if (saved.ethnicity) setEthnicity(saved.ethnicity as EthnicityId);
      if (saved.dietStyle) setDietStyle(saved.dietStyle);
      if (saved.nutritionGoal) setNutritionGoal(saved.nutritionGoal);
    }
    const profile = loadProfile();
    if (profile?.targets) {
      setTargets(profile.targets);
    }
    setGroceryItems(loadGroceryList());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveNutrition({ loggedMealIds, waterMl, ethnicity, dietStyle, nutritionGoal });
  }, [loggedMealIds, waterMl, ethnicity, dietStyle, nutritionGoal, hydrated]);

  const baseEthnicPlan = useMemo(
    () =>
      generateEthnicNutritionPlan({
        ethnicity,
        dietStyle,
        goal: nutritionGoal,
        baseTargets: targets,
      }),
    [ethnicity, dietStyle, nutritionGoal, targets]
  );

  const ethnicPlan = useMemo(() => {
    const planMeals = baseEthnicPlan.planMeals.map((m) => {
      const mult = portionOverrides[m.id] ?? m.portionMultiplier;
      return {
        ...m,
        portionMultiplier: mult,
        scaledCalories: Math.round(m.calories * mult),
        scaledProtein: Math.round(m.protein * mult),
        scaledCarbs: Math.round(m.carbs * mult),
        scaledFat: Math.round(m.fat * mult),
      };
    });
    return {
      ...baseEthnicPlan,
      planMeals,
      totals: {
        calories: planMeals.reduce((s, m) => s + m.scaledCalories, 0),
        protein: planMeals.reduce((s, m) => s + m.scaledProtein, 0),
        carbs: planMeals.reduce((s, m) => s + m.scaledCarbs, 0),
        fat: planMeals.reduce((s, m) => s + m.scaledFat, 0),
      },
    };
  }, [baseEthnicPlan, portionOverrides]);

  const groceryGroups = useMemo(
    () => generateCulturalGroceryList(ethnicPlan.planMeals, groceryDays),
    [ethnicPlan.planMeals, groceryDays]
  );

  const copyGroceryList = () => {
    const text = groceryGroups
      .map(
        (g) =>
          `${g.aisle.toUpperCase()}:\n` +
          g.items.map((item) => `- [ ] ${item.label}`).join("\n")
      )
      .join("\n\n");
    navigator.clipboard?.writeText(text);
    setCopiedGrocery(true);
    setTimeout(() => setCopiedGrocery(false), 2000);
  };

  const applyEthnicPlanToToday = () => {
    setLoggedMealIds([]);
    setAppliedEthnicMeals(ethnicPlan.planMeals);
  };

  const dietFilteredMeals = NUTRITION_ITEMS.filter((meal) =>
    isMealAllowedForDiet(meal.name, dietStyle)
  );

  const filteredMeals = dietFilteredMeals.filter((meal) => {
    const matchesCategory = activeCategory === "All" || meal.category === activeCategory;
    const matchesSearch =
      meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meal.timing.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const loggedMeals = NUTRITION_ITEMS.filter((m) => loggedMealIds.includes(m.id));

  const totalCalories =
    loggedMeals.reduce((acc, m) => acc + m.calories, 0) +
    scannedMeals.reduce((acc, m) => acc + m.calories, 0) +
    appliedEthnicMeals.reduce((acc, m) => acc + m.scaledCalories, 0);
  const totalProtein =
    loggedMeals.reduce((acc, m) => acc + m.protein, 0) +
    scannedMeals.reduce((acc, m) => acc + m.protein, 0) +
    appliedEthnicMeals.reduce((acc, m) => acc + m.scaledProtein, 0);
  const totalCarbs =
    loggedMeals.reduce((acc, m) => acc + m.carbs, 0) +
    scannedMeals.reduce((acc, m) => acc + m.carbs, 0) +
    appliedEthnicMeals.reduce((acc, m) => acc + m.scaledCarbs, 0);
  const totalFat =
    loggedMeals.reduce((acc, m) => acc + m.fat, 0) +
    scannedMeals.reduce((acc, m) => acc + m.fat, 0) +
    appliedEthnicMeals.reduce((acc, m) => acc + m.scaledFat, 0);

  const remCal = Math.max(0, targets.calories - totalCalories);
  const remProt = Math.max(0, targets.protein - totalProtein);
  const remCarb = Math.max(0, targets.carbs - totalCarbs);
  const remFat = Math.max(0, targets.fat - totalFat);

  const gapRecommendations = useMemo(() => {
    if (remCal <= 50 && remProt <= 5) return [];
    return NUTRITION_ITEMS.filter((m) => !loggedMealIds.includes(m.id))
      .map((m) => {
        const calPenalty = m.calories > remCal + 100 ? (m.calories - remCal) * 1.5 : 0;
        const protMatch = Math.min(m.protein, Math.max(10, remProt)) * 3;
        const score = protMatch - calPenalty - Math.abs(m.calories - Math.min(remCal, 450)) * 0.15;
        return { meal: m, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.meal);
  }, [remCal, remProt, loggedMealIds]);

  const toggleLogMeal = (id: string) => {
    setLoggedMealIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="pt-14 sm:pt-16 min-h-screen bg-slate-50 text-navy pb-24 md:pb-14 overflow-x-clip">
      {/* Light Clean Header */}
      <div className="bg-white border-b border-slate-200 py-6 sm:py-10 px-4 sm:px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider">
                Nutritional Telemetry &bull; 24 Verified Meals
              </span>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">&bull; Live Macro Balancer</span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-navy">
              Macronutrient Tracking
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Real-time metabolic calculation, protein bioavailability tracking, and athletic caloric partition calibrated to your training demand.
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setEdSafeMode((s) => !s)}
              className={`px-4 py-2 sm:py-2.5 rounded-full border text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors ${
                edSafeMode
                  ? "bg-coral-dark text-white border-coral-dark"
                  : "bg-white text-navy border-slate-200 hover:border-navy"
              }`}
            >
              {edSafeMode ? "ED Safe Mode: On" : "ED Safe Mode"}
            </button>
            <Link
              href="/dashboard"
              className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-navy text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors shadow-sm"
            >
              Dashboard Stats
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-10 space-y-5 sm:space-y-8">
        {/* Focused 3-Tab Switcher (Desktop & Mobile) */}
        <div className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm max-w-2xl">
          {[
            { id: "macros", label: "Food & Macros" },
            { id: "fridge", label: "Fridge & Shop" },
            { id: "diet", label: "Cultural Plan" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMobileTab(t.id as "macros" | "fridge" | "diet")}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-colors ${
                mobileTab === t.id ? "bg-navy text-white shadow-sm" : "text-slate-600 hover:text-navy"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Ethnicity-Based Nutrition Plan Maker */}
        <div className={`${mobileTab === "diet" ? "block" : "hidden"} bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm space-y-5`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Globe2 size={15} className="text-coral" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Cultural Meal Planner &bull; Auto-Scaled Macros
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-navy">
                Ethnicity Nutrition Plan Maker
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex bg-slate-100 p-1 rounded-full border border-slate-200">
                {(
                  [
                    { id: "all", label: "Standard" },
                    { id: "vegetarian", label: "Vegetarian" },
                    { id: "vegan", label: "Vegan" },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setDietStyle(d.id);
                      if (d.id === "vegan" && /egg|paneer|chicken|yogurt|whey/i.test(pantryInput)) {
                        setPantryInput("Tofu, Spinach, Oats");
                      }
                    }}
                    className={`px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all ${
                      dietStyle === d.id
                        ? "bg-navy text-white shadow-sm"
                        : "text-slate-600 hover:text-navy"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex bg-slate-100 p-1 rounded-full border border-slate-200">
                {(
                  [
                    { id: "fat_loss", label: "Cut" },
                    { id: "maintenance", label: "Maintain" },
                    { id: "muscle_gain", label: "Bulk" },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setPortionOverrides({});
                      setNutritionGoal(g.id);
                    }}
                    className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all ${
                      nutritionGoal === g.id
                        ? "bg-coral text-white shadow-sm"
                        : "text-slate-600 hover:text-navy"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Ethnicity Dropdown Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="sm:w-72">
              <label
                htmlFor="ethnicity-select"
                className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1"
              >
                Select Cuisine / Ethnicity
              </label>
              <select
                id="ethnicity-select"
                value={ethnicity}
                onChange={(e) => {
                  setPortionOverrides({});
                  setEthnicity(e.target.value as EthnicityId);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-bold text-navy focus:outline-none focus:border-navy cursor-pointer"
              >
                {ETHNICITIES.map((eth) => (
                  <option key={eth.id} value={eth.id}>
                    {eth.label} ({eth.region})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Core Staples
              </div>
              <div className="text-xs font-semibold text-navy">
                {ETHNICITIES.find((e) => e.id === ethnicity)?.staples}
              </div>
            </div>
          </div>

          {/* Generated 4-Meal Daily Plan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ethnicPlan.planMeals.map((meal) => (
              <div
                key={meal.id}
                className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-coral-dark">
                      {meal.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActivePrepMeal(meal)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-navy hover:border-navy transition-colors"
                    >
                      <ChefHat size={11} className="text-coral" />
                      <span>Prep Guide</span>
                    </button>
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-navy leading-snug">
                    {meal.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {meal.ingredients}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  {/* Per-Meal Portion Slider */}
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="text-slate-500 uppercase font-bold">Portion</span>
                    <input
                      type="range"
                      min={0.5}
                      max={2}
                      step={0.25}
                      value={meal.portionMultiplier}
                      onChange={(e) =>
                        setPortionOverrides((prev) => ({
                          ...prev,
                          [meal.id]: parseFloat(e.target.value),
                        }))
                      }
                      className="flex-1 accent-navy h-1.5 cursor-pointer"
                    />
                    <span className="font-bold text-navy w-9 text-right">
                      {meal.portionMultiplier}x
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] font-mono font-bold text-slate-600">
                    <span className={`text-navy ${edSafeMode ? "blur-sm select-none" : ""}`}>
                      {meal.scaledCalories} kcal
                    </span>
                    <span>P:{meal.scaledProtein}g</span>
                    <span>C:{meal.scaledCarbs}g</span>
                    <span>F:{meal.scaledFat}g</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Plan Summary & Apply CTA */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono">
              <span className="font-black uppercase text-navy flex items-center gap-1.5 font-sans">
                <Utensils size={13} className="text-coral" />
                Plan Total:
              </span>
              <span className={`font-bold text-navy ${edSafeMode ? "blur-sm select-none" : ""}`}>
                {ethnicPlan.totals.calories} / {ethnicPlan.adjustedTargets.calories} kcal
              </span>
              <span className="text-slate-600">P: {ethnicPlan.totals.protein}g</span>
              <span className="text-slate-600">C: {ethnicPlan.totals.carbs}g</span>
              <span className="text-slate-600">F: {ethnicPlan.totals.fat}g</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowGrocery((s) => !s)}
                className="px-4 py-2.5 rounded-full border border-slate-300 bg-white text-navy text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <ShoppingCart size={13} className="text-coral" />
                <span>{showGrocery ? "Hide Grocery List" : "Grocery List"}</span>
              </button>

              <button
                type="button"
                onClick={applyEthnicPlanToToday}
                className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-95 flex-shrink-0"
              >
                <Utensils size={13} className="text-coral" />
                <span>
                  {appliedEthnicMeals.length > 0 &&
                  appliedEthnicMeals[0]?.ethnicity === ethnicity
                    ? "Plan Applied Today"
                    : "Apply Plan to Today"}
                </span>
              </button>
            </div>
          </div>

          {showGrocery && (
            <div className="border-t border-slate-200 pt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-tight text-navy">
                    Smart Cultural Grocery List
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Auto-grouped by aisle for your {ETHNICITIES.find((e) => e.id === ethnicity)?.label} plan.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex bg-slate-100 p-1 rounded-full border border-slate-200">
                    {([1, 7] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setGroceryDays(d)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                          groceryDays === d ? "bg-navy text-white" : "text-slate-600"
                        }`}
                      >
                        {d === 1 ? "1 Day" : "7-Day Prep"}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={copyGroceryList}
                    className="px-3.5 py-1.5 rounded-full bg-coral text-white text-[10px] font-bold uppercase tracking-wider hover:bg-coral-dark transition-colors flex items-center gap-1"
                  >
                    <Copy size={11} />
                    <span>{copiedGrocery ? "Copied!" : "Copy List"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {groceryGroups.map((group) => (
                  <div
                    key={group.aisle}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <div className="text-[10px] font-black uppercase tracking-wider text-coral-dark">
                      {group.aisle}
                    </div>
                    <ul className="space-y-1.5">
                      {group.items.map((item) => {
                        const checked = checkedGrocery.includes(item.id);
                        return (
                          <li key={item.id}>
                            <label className="flex items-start gap-2 text-xs text-navy cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setCheckedGrocery((prev) =>
                                    prev.includes(item.id)
                                      ? prev.filter((x) => x !== item.id)
                                      : [...prev, item.id]
                                  )
                                }
                                className="mt-0.5 accent-navy rounded"
                              />
                              <span className={checked ? "line-through text-slate-400" : ""}>
                                {item.label}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* What's in My Fridge? Pantry Meal Generator */}
        <div className={`${mobileTab === "fridge" ? "block" : "hidden"} bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Refrigerator size={15} className="text-coral" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Zero-Excuse Kitchen Engine
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-navy">
                What&apos;s in My Fridge? Pantry Meal Generator
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full self-start sm:self-auto">
              Tap or type 2–5 ingredients
            </span>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={pantryInput}
              onChange={(e) => {
                setPantryInput(e.target.value);
                setPantryLogged(false);
              }}
              placeholder="e.g. Chicken Breast, Rice, Avocado, Spinach..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-navy focus:outline-none focus:border-navy"
            />

            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              {PANTRY_QUICK_PICKS.map((item) => {
                const active = pantryInput
                  .split(",")
                  .some((t) => t.trim().toLowerCase() === item.toLowerCase());
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => togglePantryIngredient(item)}
                    className={`flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-bold transition-colors border ${
                      active
                        ? "bg-navy text-white border-navy"
                        : "bg-slate-100 text-slate-600 border-slate-200 hover:border-navy"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {pantryMeal && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-7 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-coral/15 text-coral-dark text-[10px] font-bold uppercase">
                    {pantryMeal.prepMins} Min Prep
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    Using: {pantryMeal.items.join(", ")}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black uppercase text-navy">
                  {pantryMeal.name}
                </h3>
                <ol className="space-y-1 text-xs text-slate-600">
                  {pantryMeal.steps.map((s, idx) => (
                    <li key={idx}>
                      <span className="font-bold text-navy mr-1">{idx + 1}.</span>
                      {s}
                    </li>
                  ))}
                </ol>
                <p className="text-[11px] text-coral-dark font-semibold pt-1">
                  Tip: {pantryMeal.tip}
                </p>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="grid grid-cols-4 gap-2 text-center font-mono">
                  <div>
                    <div className="text-[9px] uppercase text-slate-400 font-bold">Kcal</div>
                    <div className={`text-sm font-black text-navy ${edSafeMode ? "blur-sm select-none" : ""}`}>
                      {pantryMeal.calories}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase text-slate-400 font-bold">Prot</div>
                    <div className="text-sm font-black text-navy">{pantryMeal.protein}g</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase text-slate-400 font-bold">Carb</div>
                    <div className="text-sm font-black text-navy">{pantryMeal.carbs}g</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase text-slate-400 font-bold">Fat</div>
                    <div className="text-sm font-black text-coral-dark">{pantryMeal.fat}g</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setScannedMeals((prev) => [
                      ...prev,
                      {
                        id: pantryMeal.id,
                        name: pantryMeal.name,
                        calories: pantryMeal.calories,
                        protein: pantryMeal.protein,
                        carbs: pantryMeal.carbs,
                        fat: pantryMeal.fat,
                        ukAllergens: [],
                        usAllergens: [],
                      },
                    ]);
                    setPantryLogged(true);
                  }}
                  className="w-full py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors flex items-center justify-center gap-1.5"
                >
                  {pantryLogged ? <Check size={13} /> : <Plus size={13} />}
                  <span>{pantryLogged ? "Logged to Today's Macros" : "Log This Meal Today"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ingredients = pantryInput
                      .split(",")
                      .map((x) => x.trim())
                      .filter(Boolean);
                    const next = addGroceryItems(
                      ingredients.length > 0 ? ingredients : [pantryMeal.name]
                    );
                    setGroceryItems(next);
                    showGroceryFeedback("Added ingredients to your Grocery List!");
                  }}
                  className="w-full py-2 rounded-full border border-slate-200 bg-slate-50 text-navy text-[11px] font-bold uppercase tracking-wider hover:border-navy transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart size={12} className="text-coral-dark" />
                  <span>Add Ingredients to Grocery List</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Personal Weekly Grocery List */}
        <div className={`${mobileTab === "fridge" ? "block" : "hidden"} bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-coral-dark flex items-center gap-1.5">
                <ShoppingCart size={12} />
                Shopping Checklist
              </span>
              <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
                Weekly Grocery List ({groceryItems.filter((i) => !i.checked).length} remaining)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {groceryItems.some((i) => i.checked) && (
                <button
                  type="button"
                  onClick={() => {
                    setGroceryItems(clearCheckedGroceryItems());
                    showGroceryFeedback("Cleared checked items.");
                  }}
                  className="px-3 py-1.5 rounded-full border border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600 hover:border-navy hover:text-navy transition-colors"
                >
                  Clear Checked
                </button>
              )}
              {groceryItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const text = groceryItems
                      .map((i) => `${i.checked ? "[x]" : "[ ]"} ${i.name}`)
                      .join("\n");
                    navigator.clipboard?.writeText(text);
                    showGroceryFeedback("Grocery list copied to clipboard!");
                  }}
                  className="px-3 py-1.5 rounded-full bg-navy text-white text-[11px] font-bold uppercase tracking-wider hover:bg-navy-light transition-colors inline-flex items-center gap-1.5"
                >
                  <Copy size={12} />
                  <span>Copy List</span>
                </button>
              )}
            </div>
          </div>

          {groceryFeedback && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              {groceryFeedback}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newGroceryInput}
              onChange={(e) => setNewGroceryInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newGroceryInput.trim()) {
                  e.preventDefault();
                  setGroceryItems(addGroceryItems([newGroceryInput]));
                  setNewGroceryInput("");
                }
              }}
              placeholder="Add missing ingredient (e.g. Greek Yogurt, Spinach, Oats)..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-navy focus:outline-none focus:border-navy"
            />
            <button
              type="button"
              onClick={() => {
                if (!newGroceryInput.trim()) {
                  showGroceryFeedback("Type an ingredient name first.");
                  return;
                }
                setGroceryItems(addGroceryItems([newGroceryInput]));
                setNewGroceryInput("");
              }}
              className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-coral transition-colors shrink-0"
            >
              Add
            </button>
          </div>

          {groceryItems.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-2">
              <p className="text-xs text-slate-500">
                Your grocery list is empty. Add missing items above or tap <strong>Add Ingredients to Grocery List</strong> on any meal.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGroceryItems(
                    addGroceryItems(["Eggs", "Chicken Breast", "Greek Yogurt", "Rolled Oats", "Spinach", "Avocado"])
                  );
                  showGroceryFeedback("Loaded 6 high-protein staple groceries!");
                }}
                className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-navy text-[11px] font-bold uppercase tracking-wider hover:border-navy transition-colors"
              >
                Load Starter Staples
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {groceryItems.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors ${
                    item.checked
                      ? "bg-emerald-50/70 border-emerald-200 text-slate-400"
                      : "bg-slate-50 border-slate-200 text-navy"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setGroceryItems(toggleGroceryItem(item.id))}
                    className="flex items-center gap-2 text-left flex-1 min-w-0"
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        item.checked ? "bg-emerald-500 border-emerald-500 text-white" : "bg-white border-slate-300"
                      }`}
                    >
                      {item.checked && <Check size={11} strokeWidth={3} />}
                    </span>
                    <span className={`text-xs font-bold truncate ${item.checked ? "line-through" : ""}`}>
                      {item.name}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroceryItems(removeGroceryItem(item.id))}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors shrink-0"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${mobileTab === "macros" ? "block" : "hidden"} space-y-6 sm:space-y-8`}>
        {/* Snap-a-Meal Scanner */}
        <MealScanner
          edSafeMode={edSafeMode}
          onAddScannedMeal={(meal) => setScannedMeals((prev) => [...prev, meal])}
        />

        {/* Friendly Empty State when no meals logged yet */}
        {loggedMeals.length === 0 && scannedMeals.length === 0 && appliedEthnicMeals.length === 0 && (
          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase text-navy">
                No Meals Logged Today Yet
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Tap <strong>Log Meal</strong> on any recipe below, use the <strong>Pantry Meal Generator</strong>, or load a balanced starter day.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoggedMealIds(["meal-1", "meal-7"]);
                showGroceryFeedback("Loaded 2 starter meals into today's macros!");
              }}
              className="px-4 py-2 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-coral transition-colors shrink-0"
            >
              Load Starter Day
            </button>
          </div>
        )}

        {/* Daily Macros Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-2 sm:space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
                Calories
                <InfoTip
                  label="Calories"
                  text="Daily energy budget calculated from your height, weight, age, and goal."
                />
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 hidden sm:inline">Daily Target</span>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className={`text-2xl sm:text-3xl font-black text-navy ${edSafeMode ? "blur-sm select-none" : ""}`}>
                {totalCalories}
              </span>
              <span className={`text-[10px] sm:text-xs text-slate-400 font-mono ${edSafeMode ? "blur-sm select-none" : ""}`}>
                / {targets.calories}
              </span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-navy transition-all duration-300"
                style={{ width: `${Math.min((totalCalories / targets.calories) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-2 sm:space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Protein</span>
              <span className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 hidden sm:inline">Target {targets.protein}g</span>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-2xl sm:text-3xl font-black text-navy">{totalProtein}g</span>
              <span className="text-[10px] sm:text-xs text-slate-400 font-mono">/ {targets.protein}g</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-navy-light transition-all duration-300"
                style={{ width: `${Math.min((totalProtein / targets.protein) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-2 sm:space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Carbs</span>
              <span className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 hidden sm:inline">Target {targets.carbs}g</span>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-2xl sm:text-3xl font-black text-navy">{totalCarbs}g</span>
              <span className="text-[10px] sm:text-xs text-slate-400 font-mono">/ {targets.carbs}g</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-700 transition-all duration-300"
                style={{ width: `${Math.min((totalCarbs / targets.carbs) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-2 sm:space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Fats</span>
              <span className="text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 hidden sm:inline">Target {targets.fat}g</span>
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-2xl sm:text-3xl font-black text-navy">{totalFat}g</span>
              <span className="text-[10px] sm:text-xs text-slate-400 font-mono">/ {targets.fat}g</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-coral transition-all duration-300"
                style={{ width: `${Math.min((totalFat / targets.fat) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Live Macro Gap Filler */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-coral-dark">
                Smart Macro Gap Filler
              </span>
              <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
                {gapRecommendations.length > 0
                  ? "Close Today's Remaining Targets"
                  : "Daily Macro Targets Dialed In"}
              </h2>
            </div>

            <div className={`flex flex-wrap items-center gap-2 text-[11px] font-mono ${edSafeMode ? "blur-sm select-none" : ""}`}>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-navy font-bold">
                Left: {remCal} kcal
              </span>
              <span className="px-2.5 py-1 rounded-full bg-navy/5 text-navy font-bold">
                +{remProt}g P
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                +{remCarb}g C
              </span>
              <span className="px-2.5 py-1 rounded-full bg-coral/10 text-coral-dark font-bold">
                +{remFat}g F
              </span>
            </div>
          </div>

          {gapRecommendations.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {gapRecommendations.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-coral-dark">
                      {item.category}
                    </div>
                    <div className="text-xs font-black text-navy truncate">{item.name}</div>
                    <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                      <span className={edSafeMode ? "blur-sm select-none" : ""}>{item.calories} kcal</span> &bull; P:{item.protein}g &bull; C:{item.carbs}g
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleLogMeal(item.id)}
                    className="px-3 py-1.5 rounded-full bg-navy text-white text-[10px] font-bold uppercase tracking-wider hover:bg-coral transition-colors flex-shrink-0"
                  >
                    + Fill
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hydration Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-3 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500">Hydration Tracking</h2>
                <span className="text-[9px] sm:text-[10px] font-bold text-coral bg-coral/10 px-2 py-0.5 rounded">Electrolytes</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-navy mt-0.5">
                {waterMl} ml <span className="text-xs sm:text-sm font-normal text-slate-400">/ {DAILY_WATER_TARGET} ml</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setWaterMl((prev) => Math.min(prev + 250, DAILY_WATER_TARGET))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold uppercase tracking-wider hover:border-navy hover:bg-slate-50 transition-colors text-navy"
              >
                +250 ml
              </button>
              <button
                onClick={() => setWaterMl((prev) => Math.min(prev + 500, DAILY_WATER_TARGET))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold uppercase tracking-wider hover:border-navy hover:bg-slate-50 transition-colors text-navy"
              >
                +500 ml
              </button>
              <button
                onClick={() => setWaterMl(0)}
                className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-[11px] font-bold uppercase tracking-wider hover:bg-red-50 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-navy transition-all duration-300"
              style={{ width: `${(waterMl / DAILY_WATER_TARGET) * 100}%` }}
            />
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
                Nutrition Menu &amp; Macro Library
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500">
                Tap any meal to toggle logging ({loggedMealIds.length} logged).
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Search meals or timing..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs text-navy focus:outline-none focus:border-navy w-full sm:w-64"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pb-1 border-t border-slate-100 pt-3">
            {["All", "Breakfast", "Lunch", "Dinner", "Snack"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all ${
                  activeCategory === cat
                    ? "bg-navy text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat} ({cat === "All" ? dietFilteredMeals.length : dietFilteredMeals.filter((m) => m.category === cat).length})
              </button>
            ))}
          </div>

          {/* Meals Grid (2-col compact on mobile, 4-col on desktop) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 pt-1">
            {filteredMeals.map((meal) => {
              const isLogged = loggedMealIds.includes(meal.id);
              return (
                <div
                  key={meal.id}
                  onClick={() => toggleLogMeal(meal.id)}
                  className={`border rounded-xl overflow-hidden bg-white flex flex-col justify-between cursor-pointer transition-all hover:shadow-md ${
                    isLogged ? "border-navy ring-2 ring-navy/20" : "border-slate-200"
                  }`}
                >
                  <div>
                    <div className="h-28 sm:h-44 bg-slate-100 overflow-hidden relative">
                      <img src={meal.image} alt={meal.name} className="w-full h-full object-cover" />
                      <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2">
                        <span
                          className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm ${
                            isLogged ? "bg-navy text-white" : "bg-white/90 backdrop-blur-sm text-navy"
                          }`}
                        >
                          {isLogged ? <Check size={10} /> : <Plus size={10} />}
                          <span className="hidden sm:inline">{isLogged ? "Logged" : "Log Meal"}</span>
                        </span>
                      </div>
                      <div className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2">
                        <span className="px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm text-white text-[9px] sm:text-[10px] font-mono">
                          {meal.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 sm:p-4 space-y-1">
                      <h3 className="text-xs sm:text-sm font-bold text-navy leading-snug line-clamp-2">{meal.name}</h3>
                    </div>
                  </div>

                  <div className="px-2.5 pb-2.5 sm:px-4 sm:pb-4 pt-0">
                    <div className="border-t border-slate-100 pt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-xs font-mono font-semibold text-slate-600">
                      <span className="text-navy font-bold">{meal.calories} kcal</span>
                      <span>P:{meal.protein}g</span>
                      <span className="hidden sm:inline">C:{meal.carbs}g</span>
                      <span className="hidden sm:inline">F:{meal.fat}g</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      </div>
      {/* Cultural Prep Guide Modal */}
      {activePrepMeal && (() => {
        const guide = getMealPrepGuide(activePrepMeal);
        return (
          <div
            className="fixed inset-0 z-50 bg-navy-dark/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setActivePrepMeal(null)}
          >
            <div
              className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 space-y-4 shadow-2xl border border-slate-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-coral-dark">
                    {activePrepMeal.category} &bull; {guide.prepMins} Min Athletic Prep
                  </span>
                  <h3 className="text-lg font-black uppercase tracking-tight text-navy mt-0.5">
                    {activePrepMeal.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePrepMeal(null)}
                  className="p-2 rounded-full bg-slate-100 text-navy hover:bg-slate-200 transition-colors"
                  aria-label="Close prep guide"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                <span className="font-bold text-navy uppercase text-[10px] block mb-0.5">
                  Ingredients ({activePrepMeal.portionMultiplier}x Portion)
                </span>
                {activePrepMeal.ingredients}
              </div>

              <ol className="space-y-2.5">
                {guide.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-navy leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-navy text-white text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="p-3 rounded-xl bg-coral/10 border border-coral/25 text-xs text-navy">
                <span className="font-black uppercase text-[10px] text-coral-dark mr-1.5">
                  Coach Tip:
                </span>
                {guide.chefTip}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
