"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Plus, Check, Filter } from "lucide-react";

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
];

const DAILY_WATER_TARGET = 3000;

export default function NutritionPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [loggedMealIds, setLoggedMealIds] = useState<string[]>(["m-01", "m-07", "m-13", "m-19"]);
  const [waterMl, setWaterMl] = useState(1750);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredMeals = NUTRITION_ITEMS.filter((meal) => {
    const matchesCategory = activeCategory === "All" || meal.category === activeCategory;
    const matchesSearch =
      meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meal.timing.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const loggedMeals = NUTRITION_ITEMS.filter((m) => loggedMealIds.includes(m.id));

  const totalCalories = loggedMeals.reduce((acc, m) => acc + m.calories, 0);
  const totalProtein = loggedMeals.reduce((acc, m) => acc + m.protein, 0);
  const totalCarbs = loggedMeals.reduce((acc, m) => acc + m.carbs, 0);
  const totalFat = loggedMeals.reduce((acc, m) => acc + m.fat, 0);

  const toggleLogMeal = (id: string) => {
    setLoggedMealIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="pt-16 min-h-screen bg-slate-50 text-navy">
      {/* Light Clean Header */}
      <div className="bg-white border-b border-slate-200 py-10 sm:py-12 px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider">
                Nutritional Telemetry &bull; Fuel Synthesis
              </span>
              <span className="text-xs font-mono text-slate-400">&bull; 24 Verified Meals &bull; Live Macro Balancer</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-navy">
              Macronutrient Tracking
            </h1>
            <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
              Real-time metabolic calculation, protein bioavailability tracking, and athletic caloric partition calibrated to your training demand.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/scheduler"
              className="px-5 py-2.5 rounded-full border border-slate-200 bg-white text-navy text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors shadow-sm"
            >
              Scheduler Target
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors shadow-sm"
            >
              Dashboard Stats
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        {/* Daily Macros Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Logged Calories</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">Daily Target</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy">{totalCalories}</span>
              <span className="text-xs text-slate-400 font-mono">/ 2,400 kcal</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-navy transition-all duration-300"
                style={{ width: `${Math.min((totalCalories / 2400) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Protein Synthesis</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">Target 180g</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy">{totalProtein}g</span>
              <span className="text-xs text-slate-400 font-mono">/ 180g</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-navy-light transition-all duration-300"
                style={{ width: `${Math.min((totalProtein / 180) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Glycogen Carbs</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">Target 240g</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy">{totalCarbs}g</span>
              <span className="text-xs text-slate-400 font-mono">/ 240g</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-700 transition-all duration-300"
                style={{ width: `${Math.min((totalCarbs / 240) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Essential Lipids</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">Target 70g</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy">{totalFat}g</span>
              <span className="text-xs text-slate-400 font-mono">/ 70g</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-coral transition-all duration-300"
                style={{ width: `${Math.min((totalFat / 70) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Hydration Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Hydration Tracking</h2>
                <span className="text-[10px] font-bold text-coral bg-coral/10 px-2 py-0.5 rounded">Optimum Electrolytes</span>
              </div>
              <div className="text-2xl font-black text-navy mt-1">
                {waterMl} ml <span className="text-sm font-normal text-slate-400">/ {DAILY_WATER_TARGET} ml target</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setWaterMl((prev) => Math.min(prev + 250, DAILY_WATER_TARGET))}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold uppercase tracking-wider hover:border-navy hover:bg-slate-50 transition-colors text-navy"
              >
                +250 ml
              </button>
              <button
                onClick={() => setWaterMl((prev) => Math.min(prev + 500, DAILY_WATER_TARGET))}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold uppercase tracking-wider hover:border-navy hover:bg-slate-50 transition-colors text-navy"
              >
                +500 ml
              </button>
              <button
                onClick={() => setWaterMl(0)}
                className="px-4 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-bold uppercase tracking-wider hover:bg-red-50 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-navy transition-all duration-300"
              style={{ width: `${(waterMl / DAILY_WATER_TARGET) * 100}%` }}
            />
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight text-navy">
                Nutrition Menu & Macro Library
              </h2>
              <p className="text-xs text-slate-500">
                Click any meal card to toggle logging into your daily macros ({loggedMealIds.length} logged currently).
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Search meals, timing, ingredients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs text-navy focus:outline-none focus:border-navy w-full sm:w-64"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            {["All", "Breakfast", "Lunch", "Dinner", "Snack"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                  activeCategory === cat
                    ? "bg-navy text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat} {cat === "All" ? `(${NUTRITION_ITEMS.length})` : `(${NUTRITION_ITEMS.filter((m) => m.category === cat).length})`}
              </button>
            ))}
          </div>

          {/* Meals Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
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
                    <div className="h-44 bg-slate-100 overflow-hidden relative">
                      <img src={meal.image} alt={meal.name} className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm ${
                            isLogged ? "bg-navy text-white" : "bg-white/90 backdrop-blur-sm text-navy"
                          }`}
                        >
                          {isLogged ? <Check size={12} /> : <Plus size={12} />}
                          {isLogged ? "Logged" : "Log Meal"}
                        </span>
                      </div>
                      <div className="absolute bottom-2 left-2">
                        <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-white text-[10px] font-mono">
                          {meal.timing}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        {meal.category}
                      </span>
                      <h3 className="text-sm font-bold text-navy leading-snug">{meal.name}</h3>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs font-mono font-semibold text-slate-600">
                      <span className="text-navy font-bold">{meal.calories} kcal</span>
                      <span>P: {meal.protein}g</span>
                      <span>C: {meal.carbs}g</span>
                      <span>F: {meal.fat}g</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
