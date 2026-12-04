import { MacroTargets } from "./storage";

export type EthnicityId =
  | "indian"
  | "mediterranean"
  | "east_asian"
  | "latin"
  | "middle_eastern"
  | "western";

export type DietStyle = "all" | "vegetarian";
export type NutritionGoal = "fat_loss" | "maintenance" | "muscle_gain";

export interface EthnicityOption {
  id: EthnicityId;
  label: string;
  region: string;
  staples: string;
}

export interface EthnicMeal {
  id: string;
  ethnicity: EthnicityId;
  category: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  name: string;
  ingredients: string;
  isVeg: boolean;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface ScaledPlanMeal extends EthnicMeal {
  portionMultiplier: number;
  scaledCalories: number;
  scaledProtein: number;
  scaledCarbs: number;
  scaledFat: number;
}

export const ETHNICITIES: EthnicityOption[] = [
  {
    id: "indian",
    label: "Indian / South Asian",
    region: "North & South Indian",
    staples: "Paneer, Dal, Tandoori, Roti, Curd",
  },
  {
    id: "mediterranean",
    label: "Mediterranean",
    region: "Greek, Italian & Coastal",
    staples: "Olive Oil, Chickpeas, Feta, Fish, Farro",
  },
  {
    id: "east_asian",
    label: "East Asian",
    region: "Japanese, Korean & Chinese",
    staples: "Tofu, Edamame, Salmon, Rice, Bok Choy",
  },
  {
    id: "latin",
    label: "Latin American",
    region: "Mexican, Peruvian & Brazilian",
    staples: "Black Beans, Avocado, Quinoa, Grilled Meat",
  },
  {
    id: "middle_eastern",
    label: "Middle Eastern",
    region: "Levantine & Arabic",
    staples: "Hummus, Labneh, Lentils, Shawarma, Za'atar",
  },
  {
    id: "western",
    label: "Western Athletic",
    region: "Modern High-Protein",
    staples: "Oats, Chicken, Salmon, Greek Yogurt",
  },
];

export const ETHNIC_MEALS: EthnicMeal[] = [
  // ================= INDIAN / SOUTH ASIAN =================
  {
    id: "ind-b1",
    ethnicity: "indian",
    category: "Breakfast",
    name: "Moong Dal Chilla with Mint Curd",
    ingredients: "2 moong dal crepes, 150g Greek dahi, coriander chutney",
    isVeg: true,
    calories: 380,
    protein: 28,
    carbs: 46,
    fat: 8,
  },
  {
    id: "ind-b2",
    ethnicity: "indian",
    category: "Breakfast",
    name: "Masala Egg Bhurji & 2 Multigrain Rotis",
    ingredients: "3 whole eggs + 2 egg whites, onions, tomatoes, 2 rotis",
    isVeg: false,
    calories: 440,
    protein: 32,
    carbs: 42,
    fat: 14,
  },
  {
    id: "ind-l1",
    ethnicity: "indian",
    category: "Lunch",
    name: "Tandoori Chicken Tikka & Jeera Brown Rice",
    ingredients: "200g tandoori chicken breast, 150g brown rice, kachumber salad",
    isVeg: false,
    calories: 590,
    protein: 52,
    carbs: 58,
    fat: 14,
  },
  {
    id: "ind-l2",
    ethnicity: "indian",
    category: "Lunch",
    name: "Palak Paneer, Dal Tadka & Quinoa",
    ingredients: "150g low-fat paneer in spinach gravy, yellow dal, 120g quinoa",
    isVeg: true,
    calories: 560,
    protein: 36,
    carbs: 56,
    fat: 18,
  },
  {
    id: "ind-d1",
    ethnicity: "indian",
    category: "Dinner",
    name: "Grilled Fish Tikka & Stir-Fried Bhindi",
    ingredients: "200g spiced white fish, okra sabzi, 1 bajra roti",
    isVeg: false,
    calories: 480,
    protein: 44,
    carbs: 38,
    fat: 15,
  },
  {
    id: "ind-d2",
    ethnicity: "indian",
    category: "Dinner",
    name: "Soya Chunk & Rajma Masala Bowl",
    ingredients: "60g soya chunks, kidney bean curry, steamed basmati, cucumber raita",
    isVeg: true,
    calories: 510,
    protein: 42,
    carbs: 62,
    fat: 9,
  },
  {
    id: "ind-s1",
    ethnicity: "indian",
    category: "Snack",
    name: "Roasted Makhana, Almonds & Whey Chaas",
    ingredients: "30g foxnuts, 15g almonds, 1 scoop unflavored whey in buttermilk",
    isVeg: true,
    calories: 290,
    protein: 28,
    carbs: 22,
    fat: 10,
  },

  // ================= MEDITERRANEAN =================
  {
    id: "med-b1",
    ethnicity: "mediterranean",
    category: "Breakfast",
    name: "Shakshuka Eggs & Whole-Grain Pita",
    ingredients: "3 poached eggs in spiced tomato pepper sauce, 1 whole-wheat pita",
    isVeg: true,
    calories: 410,
    protein: 26,
    carbs: 40,
    fat: 15,
  },
  {
    id: "med-l1",
    ethnicity: "mediterranean",
    category: "Lunch",
    name: "Chicken Souvlaki, Tzatziki & Farro Bowl",
    ingredients: "190g grilled oregano chicken, cucumber yogurt, farro, olives",
    isVeg: false,
    calories: 580,
    protein: 48,
    carbs: 52,
    fat: 16,
  },
  {
    id: "med-l2",
    ethnicity: "mediterranean",
    category: "Lunch",
    name: "Chickpea, Halloumi & Quinoa Tabbouleh",
    ingredients: "120g grilled halloumi, 120g chickpeas, parsley, quinoa, olive oil",
    isVeg: true,
    calories: 550,
    protein: 32,
    carbs: 54,
    fat: 20,
  },
  {
    id: "med-d1",
    ethnicity: "mediterranean",
    category: "Dinner",
    name: "Herb-Baked Sea Bass & Roasted Zucchini",
    ingredients: "200g sea bass, cherry tomatoes, zucchini, lemon olive oil",
    isVeg: false,
    calories: 460,
    protein: 42,
    carbs: 24,
    fat: 20,
  },
  {
    id: "med-d2",
    ethnicity: "mediterranean",
    category: "Dinner",
    name: "Red Lentil & Spinach Moussaka Bake",
    ingredients: "Red lentils, eggplant, Greek yogurt bechamel, side greens",
    isVeg: true,
    calories: 490,
    protein: 30,
    carbs: 58,
    fat: 13,
  },
  {
    id: "med-s1",
    ethnicity: "mediterranean",
    category: "Snack",
    name: "Greek Strained Yogurt, Figs & Walnuts",
    ingredients: "200g 0% Greek yogurt, 2 fresh figs, 15g walnuts",
    isVeg: true,
    calories: 280,
    protein: 24,
    carbs: 24,
    fat: 9,
  },

  // ================= EAST ASIAN =================
  {
    id: "eas-b1",
    ethnicity: "east_asian",
    category: "Breakfast",
    name: "Tamagoyaki Egg Omelette & Steamed Rice",
    ingredients: "3-egg rolled omelette, 120g steamed rice, miso soup, scallions",
    isVeg: true,
    calories: 400,
    protein: 26,
    carbs: 46,
    fat: 12,
  },
  {
    id: "eas-l1",
    ethnicity: "east_asian",
    category: "Lunch",
    name: "Teriyaki Chicken, Edamame & Jasmine Rice",
    ingredients: "190g grilled chicken thigh/breast, 80g edamame, 150g jasmine rice",
    isVeg: false,
    calories: 600,
    protein: 50,
    carbs: 64,
    fat: 13,
  },
  {
    id: "eas-l2",
    ethnicity: "east_asian",
    category: "Lunch",
    name: "Crispy Sesame Tofu, Edamame & Soba Bowl",
    ingredients: "200g firm tofu, buckwheat soba noodles, edamame, bok choy",
    isVeg: true,
    calories: 540,
    protein: 36,
    carbs: 58,
    fat: 16,
  },
  {
    id: "eas-d1",
    ethnicity: "east_asian",
    category: "Dinner",
    name: "Miso-Glazed Salmon & Steamed Bok Choy",
    ingredients: "180g wild salmon, baby bok choy, shiitake mushrooms, brown rice",
    isVeg: false,
    calories: 520,
    protein: 42,
    carbs: 38,
    fat: 20,
  },
  {
    id: "eas-d2",
    ethnicity: "east_asian",
    category: "Dinner",
    name: "Korean Tempeh Bibimbap & Kimchi",
    ingredients: "160g marinated tempeh, kimchi, spinach, carrots, steamed rice",
    isVeg: true,
    calories: 500,
    protein: 34,
    carbs: 56,
    fat: 14,
  },
  {
    id: "eas-s1",
    ethnicity: "east_asian",
    category: "Snack",
    name: "Steamed Sea Salt Edamame & Matcha Shake",
    ingredients: "120g shelled edamame, 1 scoop vanilla whey with ceremonial matcha",
    isVeg: true,
    calories: 270,
    protein: 32,
    carbs: 18,
    fat: 7,
  },

  // ================= LATIN AMERICAN =================
  {
    id: "lat-b1",
    ethnicity: "latin",
    category: "Breakfast",
    name: "Huevos Rancheros & Black Bean Skillet",
    ingredients: "3 eggs, 100g black beans, salsa fresca, 2 corn tortillas",
    isVeg: true,
    calories: 430,
    protein: 28,
    carbs: 46,
    fat: 14,
  },
  {
    id: "lat-l1",
    ethnicity: "latin",
    category: "Lunch",
    name: "Grilled Carne Asada, Cilantro Rice & Avocado",
    ingredients: "180g flank steak, cilantro-lime rice, black beans, 1/3 avocado",
    isVeg: false,
    calories: 620,
    protein: 48,
    carbs: 56,
    fat: 20,
  },
  {
    id: "lat-l2",
    ethnicity: "latin",
    category: "Lunch",
    name: "Peruvian Quinoa, Black Bean & Plantain Bowl",
    ingredients: "160g quinoa, black beans, roasted sweet plantain, queso fresco",
    isVeg: true,
    calories: 560,
    protein: 30,
    carbs: 72,
    fat: 15,
  },
  {
    id: "lat-d1",
    ethnicity: "latin",
    category: "Dinner",
    name: "Mojo Chicken Fajita Bowl & Salsa Verde",
    ingredients: "190g grilled chicken, bell peppers, onions, pinto beans",
    isVeg: false,
    calories: 490,
    protein: 46,
    carbs: 42,
    fat: 13,
  },
  {
    id: "lat-d2",
    ethnicity: "latin",
    category: "Dinner",
    name: "Stuffed Zucchini Boats with Soyrizo & Beans",
    ingredients: "Soyrizo, black beans, roasted corn, cotija cheese",
    isVeg: true,
    calories: 470,
    protein: 32,
    carbs: 48,
    fat: 15,
  },
  {
    id: "lat-s1",
    ethnicity: "latin",
    category: "Snack",
    name: "Chia, Mango & Plant Protein Smoothie",
    ingredients: "1 scoop plant/whey protein, mango, chia seeds, lime zest",
    isVeg: true,
    calories: 280,
    protein: 28,
    carbs: 32,
    fat: 5,
  },

  // ================= MIDDLE EASTERN =================
  {
    id: "mea-b1",
    ethnicity: "middle_eastern",
    category: "Breakfast",
    name: "Ful Medames Fava Bowl & 2 Poached Eggs",
    ingredients: "Spiced fava beans, 2 eggs, parsley, lemon, 1 pita",
    isVeg: true,
    calories: 420,
    protein: 28,
    carbs: 48,
    fat: 12,
  },
  {
    id: "mea-l1",
    ethnicity: "middle_eastern",
    category: "Lunch",
    name: "Chicken Shish Tawook, Hummus & Tabouli",
    ingredients: "200g garlic-lemon chicken skewers, 60g hummus, bulgur tabouli",
    isVeg: false,
    calories: 570,
    protein: 50,
    carbs: 48,
    fat: 17,
  },
  {
    id: "mea-l2",
    ethnicity: "middle_eastern",
    category: "Lunch",
    name: "Mujadara Lentils, Caramelized Onion & Labneh",
    ingredients: "Green lentils & brown rice, crispy onions, 120g labneh",
    isVeg: true,
    calories: 540,
    protein: 30,
    carbs: 66,
    fat: 15,
  },
  {
    id: "mea-d1",
    ethnicity: "middle_eastern",
    category: "Dinner",
    name: "Grilled Beef Kofta & Saffron Cauliflower Rice",
    ingredients: "180g lean beef kofta, saffron cauliflower/basmati mix, sumac salad",
    isVeg: false,
    calories: 500,
    protein: 42,
    carbs: 34,
    fat: 20,
  },
  {
    id: "mea-d2",
    ethnicity: "middle_eastern",
    category: "Dinner",
    name: "Baked Falafel, Tahini & Roasted Eggplant",
    ingredients: "5 baked chickpea falafel, tahini drizzle, fattoush greens",
    isVeg: true,
    calories: 480,
    protein: 26,
    carbs: 54,
    fat: 17,
  },
  {
    id: "mea-s1",
    ethnicity: "middle_eastern",
    category: "Snack",
    name: "Za'atar Labneh, Cucumber & Pistachios",
    ingredients: "180g strained labneh, sliced cucumber, 20g roasted pistachios",
    isVeg: true,
    calories: 270,
    protein: 22,
    carbs: 14,
    fat: 13,
  },

  // ================= WESTERN ATHLETIC =================
  {
    id: "wes-b1",
    ethnicity: "western",
    category: "Breakfast",
    name: "Steel-Cut Oats, Whey & Blueberries",
    ingredients: "60g oats, 1 scoop whey isolate, blueberries, flaxseed",
    isVeg: true,
    calories: 420,
    protein: 34,
    carbs: 56,
    fat: 7,
  },
  {
    id: "wes-l1",
    ethnicity: "western",
    category: "Lunch",
    name: "Grilled Herb Chicken & Tri-Color Quinoa",
    ingredients: "200g chicken breast, 150g quinoa, roasted broccoli",
    isVeg: false,
    calories: 560,
    protein: 52,
    carbs: 50,
    fat: 12,
  },
  {
    id: "wes-l2",
    ethnicity: "western",
    category: "Lunch",
    name: "Roasted Chickpea, Cottage Cheese & Quinoa Bowl",
    ingredients: "150g cottage cheese, 100g chickpeas, avocado, mixed greens",
    isVeg: true,
    calories: 520,
    protein: 36,
    carbs: 52,
    fat: 16,
  },
  {
    id: "wes-d1",
    ethnicity: "western",
    category: "Dinner",
    name: "Atlantic Salmon & Roasted Sweet Potato",
    ingredients: "180g baked salmon, 180g sweet potato, steamed asparagus",
    isVeg: false,
    calories: 540,
    protein: 44,
    carbs: 38,
    fat: 21,
  },
  {
    id: "wes-d2",
    ethnicity: "western",
    category: "Dinner",
    name: "Lentil Bolognese over Chickpea Pasta",
    ingredients: "Red lentil marinara, 90g chickpea pasta, nutritional yeast",
    isVeg: true,
    calories: 510,
    protein: 34,
    carbs: 66,
    fat: 9,
  },
  {
    id: "wes-s1",
    ethnicity: "western",
    category: "Snack",
    name: "Whey Isolate Shake & Raw Almonds",
    ingredients: "1.5 scoops whey isolate, 15g almonds, banana",
    isVeg: true,
    calories: 300,
    protein: 36,
    carbs: 24,
    fat: 7,
  },
];

export function generateEthnicNutritionPlan(params: {
  ethnicity: EthnicityId;
  dietStyle: DietStyle;
  goal: NutritionGoal;
  baseTargets: MacroTargets;
}) {
  const { ethnicity, dietStyle, goal, baseTargets } = params;

  const calDelta = goal === "fat_loss" ? -350 : goal === "muscle_gain" ? 300 : 0;
  const targetCalories = Math.max(1400, baseTargets.calories + calDelta);
  const targetProtein = Math.round(
    baseTargets.protein * (goal === "muscle_gain" ? 1.08 : goal === "fat_loss" ? 1.05 : 1)
  );
  const targetFat = Math.round((targetCalories * 0.25) / 9);
  const targetCarbs = Math.max(
    80,
    Math.round((targetCalories - (targetProtein * 4 + targetFat * 9)) / 4)
  );

  const categories: EthnicMeal["category"][] = ["Breakfast", "Lunch", "Dinner", "Snack"];
  const picked: EthnicMeal[] = categories.map((cat) => {
    const pool = ETHNIC_MEALS.filter(
      (m) =>
        m.ethnicity === ethnicity &&
        m.category === cat &&
        (dietStyle === "all" || m.isVeg)
    );
    const fallback = ETHNIC_MEALS.filter(
      (m) => m.ethnicity === ethnicity && m.category === cat
    );
    // Prefer non-veg option for "all" when available on Lunch/Dinner for higher protein density
    if (dietStyle === "all" && pool.length > 1) {
      return pool.find((m) => !m.isVeg) ?? pool[0];
    }
    return pool[0] ?? fallback[0];
  });

  const rawCalories = picked.reduce((sum, m) => sum + m.calories, 0);
  const rawRatio = rawCalories > 0 ? targetCalories / rawCalories : 1;
  // Snap portion multiplier to realistic 0.25x steps between 0.75x and 1.75x
  const portionMultiplier = Math.min(1.75, Math.max(0.75, Math.round(rawRatio * 4) / 4));

  const planMeals: ScaledPlanMeal[] = picked.map((m) => ({
    ...m,
    portionMultiplier,
    scaledCalories: Math.round(m.calories * portionMultiplier),
    scaledProtein: Math.round(m.protein * portionMultiplier),
    scaledCarbs: Math.round(m.carbs * portionMultiplier),
    scaledFat: Math.round(m.fat * portionMultiplier),
  }));

  const totals: MacroTargets = {
    calories: planMeals.reduce((s, m) => s + m.scaledCalories, 0),
    protein: planMeals.reduce((s, m) => s + m.scaledProtein, 0),
    carbs: planMeals.reduce((s, m) => s + m.scaledCarbs, 0),
    fat: planMeals.reduce((s, m) => s + m.scaledFat, 0),
  };

  return {
    planMeals,
    totals,
    portionMultiplier,
    adjustedTargets: {
      calories: targetCalories,
      protein: targetProtein,
      carbs: targetCarbs,
      fat: targetFat,
    },
  };
}

export interface GroceryGroup {
  aisle: "Proteins" | "Produce & Greens" | "Grains & Legumes" | "Pantry & Dairy";
  items: { id: string; label: string }[];
}

export function generateCulturalGroceryList(
  planMeals: ScaledPlanMeal[],
  days: 1 | 7
): GroceryGroup[] {
  const aisleBuckets: Record<GroceryGroup["aisle"], Map<string, number>> = {
    Proteins: new Map(),
    "Produce & Greens": new Map(),
    "Grains & Legumes": new Map(),
    "Pantry & Dairy": new Map(),
  };

  const classify = (rawItem: string): GroceryGroup["aisle"] => {
    const s = rawItem.toLowerCase();
    if (/(chicken|egg|fish|salmon|bass|beef|steak|kofta|tofu|tempeh|soya|whey|protein|paneer|halloumi|cottag|labneh|yogurt|dahi)/.test(s)) {
      return "Proteins";
    }
    if (/(spinach|bok choy|zucchini|onion|tomato|cucumber|avocado|pepper|greens|carrot|broccoli|asparagus|eggplant|parsley|mushroom|figs|mango|blueberr|banana|lime|lemon|okra|bhindi)/.test(s)) {
      return "Produce & Greens";
    }
    if (/(rice|quinoa|oat|roti|pita|farro|soba|pasta|tortilla|dal|lentil|bean|chickpea|fava|edamame|falafel|bulgur)/.test(s)) {
      return "Grains & Legumes";
    }
    return "Pantry & Dairy";
  };

  for (const meal of planMeals) {
    const parts = meal.ingredients
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    for (const part of parts) {
      const aisle = classify(part);
      const count = aisleBuckets[aisle].get(part) ?? 0;
      aisleBuckets[aisle].set(part, count + days);
    }
  }

  return (Object.keys(aisleBuckets) as GroceryGroup["aisle"][])
    .map((aisle) => ({
      aisle,
      items: Array.from(aisleBuckets[aisle].entries()).map(([item, mult], idx) => ({
        id: `${aisle}-${idx}`,
        label: mult > 1 ? `${item} (×${mult} servings)` : item,
      })),
    }))
    .filter((g) => g.items.length > 0);
}

export interface PrepGuide {
  prepMins: number;
  steps: string[];
  chefTip: string;
}

export function getMealPrepGuide(meal: EthnicMeal): PrepGuide {
  const ingList = meal.ingredients.split(",").map((s) => s.trim()).filter(Boolean);
  const mainProtein = ingList[0] || meal.name;
  const baseSide = ingList[1] || "whole grains & greens";
  const garnish = ingList.slice(2).join(", ") || "fresh herbs & spices";

  if (meal.category === "Breakfast") {
    return {
      prepMins: 8,
      steps: [
        `Prep ${mainProtein} over medium-low heat in a lightly oiled non-stick pan for 3–4 minutes.`,
        `Plate alongside ${baseSide} so complex carbs and protein digest together steadily.`,
        `Finish with ${garnish} and serve warm.`,
      ],
      chefTip: "Use a measured teaspoon of oil or cooking spray to keep morning fats controlled.",
    };
  }
  if (meal.category === "Snack") {
    return {
      prepMins: 3,
      steps: [
        `Portion ${mainProtein} into a bowl or shaker bottle.`,
        `Combine with ${baseSide} and ${garnish} for sustained energy.`,
        `Consume 45–60 minutes pre-workout or within 30 minutes post-session.`,
      ],
      chefTip: "Pre-portion dry ingredients into small containers for grab-and-go consistency.",
    };
  }
  return {
    prepMins: 12,
    steps: [
      `Season ${mainProtein} with salt, pepper, and regional spices; sear or grill 4–5 minutes per side until cooked through.`,
      `Warm or toss ${baseSide} in the same pan to capture natural flavors without extra butter.`,
      `Assemble bowl with ${garnish} for micronutrients and fiber.`,
    ],
    chefTip: "Batch-cook 3–4 portions of the protein and grain base on Sunday for 5-minute weekday assembly.",
  };
}

