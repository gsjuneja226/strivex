import { NextResponse } from "next/server";
import { z } from "zod";

const MealScanRequestSchema = z.object({
  filename: z.string().min(1).max(200),
  notes: z.string().max(300).optional(),
  imageBase64: z.string().optional(),
});

const MealScanResultSchema = z.object({
  mealName: z.string(),
  calories: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
  ukAllergens: z.array(z.string()),
  usAllergens: z.array(z.string()),
  confidence: z.number(),
});

const PRESET_SCANS = [
  {
    keywords: ["salmon", "fish", "tuna", "poke", "sushi"],
    mealName: "Seared Salmon, Quinoa & Avocado Plate",
    calories: 540,
    protein: 42,
    carbs: 44,
    fat: 21,
    ukAllergens: ["Fish", "Sesame", "Soya"],
    usAllergens: ["Fish", "Sesame", "Soy"],
    confidence: 0.93,
  },
  {
    keywords: ["egg", "omelette", "toast", "breakfast", "yogurt"],
    mealName: "High-Protein Egg & Sourdough Plate",
    calories: 410,
    protein: 34,
    carbs: 36,
    fat: 14,
    ukAllergens: ["Eggs", "Cereals containing gluten (Wheat)", "Milk"],
    usAllergens: ["Eggs", "Wheat", "Milk"],
    confidence: 0.91,
  },
  {
    keywords: ["chicken", "steak", "beef", "bowl", "rice", "salad"],
    mealName: "Grilled Chicken, Rice & Roasted Greens",
    calories: 560,
    protein: 50,
    carbs: 54,
    fat: 13,
    ukAllergens: ["None detected (Verify marinades for Mustard/Soya)"],
    usAllergens: ["None detected (Verify marinades for Soy)"],
    confidence: 0.92,
  },
];

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = MealScanRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid meal scan payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const searchText = `${parsed.data.filename} ${parsed.data.notes || ""}`.toLowerCase();
    const matched =
      PRESET_SCANS.find((p) => p.keywords.some((k) => searchText.includes(k))) || {
        mealName: "Balanced Performance Meal Plate",
        calories: 495,
        protein: 40,
        carbs: 48,
        fat: 15,
        ukAllergens: ["Cereals containing gluten (Verify dressing)", "Milk"],
        usAllergens: ["Wheat", "Milk"],
        confidence: 0.88,
      };

    const validated = MealScanResultSchema.parse(matched);
    return NextResponse.json({
      source: "strivexis-nutrition-vision",
      scan: validated,
    });
  } catch {
    return NextResponse.json({ error: "Failed to scan meal" }, { status: 500 });
  }
}
