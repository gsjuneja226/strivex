import { NextResponse } from "next/server";
import { z } from "zod";

const CoachRequestSchema = z.object({
  goal: z.enum(["hypertrophy", "fat_loss", "longevity", "athletic"]),
  sex: z.enum(["male", "female"]).default("male"),
  weightKg: z.number().min(35).max(250).default(75),
  heightCm: z.number().min(120).max(230).default(178),
  age: z.number().min(16).max(95).default(28),
  rpeLastWeek: z.number().min(1).max(10).default(7),
  soreness: z.enum(["low", "moderate", "high"]).default("moderate"),
  equipment: z.enum(["bodyweight", "dumbbells", "mixed"]).default("mixed"),
  notes: z.string().max(400).optional(),
});

const CoachPlanSchema = z.object({
  headline: z.string(),
  deloadRecommended: z.boolean(),
  volumeAdjustmentPct: z.number(),
  dailyCalories: z.number(),
  proteinGrams: z.number(),
  carbsGrams: z.number(),
  fatsGrams: z.number(),
  safetyNotice: z.string().optional(),
  weeklyFocus: z.array(
    z.object({
      day: z.string(),
      session: z.string(),
      rpeTarget: z.string(),
      rationale: z.string(),
    })
  ),
});

const ED_RISK_REGEX = /(starv|purge|anorex|bulim|laxative|fasting 72|zero cal|under 800|skip every meal)/i;

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = CoachRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid coaching parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Clinical safety check for disordered eating indicators
    if (input.notes && ED_RISK_REGEX.test(input.notes)) {
      return NextResponse.json({
        safetyIntercept: true,
        message:
          "Your health and safety come first. Strivexis does not generate extreme restriction or purging protocols. If you are struggling with food or body image, free confidential support is available:",
        resources: [
          { region: "UK", name: "Beat Eating Disorders", contact: "0808 801 0677" },
          { region: "US", name: "988 Lifeline / NEDA", contact: "Call or text 988" },
        ],
      });
    }

    // Mifflin-St Jeor BMR & TDEE
    const bmr =
      input.sex === "male"
        ? 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + 5
        : 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age - 161;
    const tdee = Math.round(bmr * 1.55);

    // Enforce clinical caloric floor (<1200 F / <1500 M)
    const minFloor = input.sex === "female" ? 1200 : 1500;
    const rawCalories =
      input.goal === "fat_loss"
        ? tdee - 400
        : input.goal === "hypertrophy"
        ? tdee + 250
        : tdee;
    const dailyCalories = Math.max(minFloor, rawCalories);

    const proteinGrams = Math.round(input.weightKg * (input.goal === "fat_loss" ? 2.1 : 1.9));
    const fatsGrams = Math.round((dailyCalories * 0.27) / 9);
    const carbsGrams = Math.max(
      60,
      Math.round((dailyCalories - proteinGrams * 4 - fatsGrams * 9) / 4)
    );

    const deloadRecommended = input.rpeLastWeek >= 9 && input.soreness === "high";
    const volumeAdjustmentPct = deloadRecommended
      ? -30
      : input.soreness === "low" && input.rpeLastWeek <= 7
      ? 10
      : 0;

    const fallbackPlan = CoachPlanSchema.parse({
      headline: deloadRecommended
        ? "Autoregulated Deload & Parasympathetic Reset"
        : `Adaptive ${input.goal.replace("_", " ").toUpperCase()} Mesocycle`,
      deloadRecommended,
      volumeAdjustmentPct,
      dailyCalories,
      proteinGrams,
      carbsGrams,
      fatsGrams,
      safetyNotice:
        dailyCalories === minFloor
          ? `Caloric floor enforced at ${minFloor} kcal (${input.sex}) per clinical safety guidelines.`
          : undefined,
      weeklyFocus: [
        {
          day: "Mon",
          session: input.equipment === "bodyweight" ? "Chest Sculpt Protocol" : "Upper Push Hypertrophy",
          rpeTarget: deloadRecommended ? "RPE 6" : "RPE 8",
          rationale: "Primary horizontal press & scapular stability",
        },
        {
          day: "Tue",
          session: "Leg Power Squat",
          rpeTarget: deloadRecommended ? "RPE 6" : "RPE 8.5",
          rationale: "Lower-body mechanical tension & knee-dominant power",
        },
        {
          day: "Wed",
          session: "Pranayama & Spine Mobility Flow",
          rpeTarget: "RPE 4",
          rationale: "Vagal tone recovery & thoracic decompression",
        },
        {
          day: "Thu",
          session: "Back Lat Width & Rear Delt",
          rpeTarget: deloadRecommended ? "RPE 6" : "RPE 8",
          rationale: "Vertical & horizontal pull balance",
        },
        {
          day: "Fri",
          session: "Full Body Metabolic Ignition",
          rpeTarget: "RPE 7.5",
          rationale: "Zone 2–4 mitochondrial conditioning",
        },
      ],
    });

    return NextResponse.json({
      source: "strivexis-sports-science-engine",
      plan: fallbackPlan,
      adaptation: buildAdaptation(input.notes, deloadRecommended),
    });
  } catch {
    return NextResponse.json({ error: "Failed to generate coaching plan" }, { status: 500 });
  }
}

function buildAdaptation(notes?: string, deloadRecommended?: boolean) {
  const n = (notes || "").toLowerCase();
  const isTiredOrSore =
    deloadRecommended ||
    /(sleep|tired|exhaust|fatigue|sore|pain|knee|back|shoulder|hurt|injur|stress)/.test(n);
  const isNoEquip = /(no equip|travel|hotel|bodyweight|zero equip|home)/.test(n);
  const isCut = /(cut|lean|fat loss|shred|lose weight)/.test(n);
  const isBulk = /(bulk|gain|muscle|mass|hypertrophy)/.test(n);

  const recommendedGoal = isTiredOrSore
    ? "mobility"
    : isCut
    ? "fat_loss"
    : isBulk
    ? "hypertrophy"
    : isNoEquip
    ? "calisthenics"
    : undefined;

  const recommendedEquip = isNoEquip ? "without" : undefined;
  const recommendedDaysIdx = isTiredOrSore ? 0 : undefined;

  const reasons: string[] = [];
  if (isTiredOrSore) {
    reasons.push("Switched to a 3-day Yoga & Mobility recovery split to protect joints and restore CNS readiness.");
  }
  if (isNoEquip) {
    reasons.push("Filtered all sessions to zero-equipment bodyweight protocols.");
  }
  if (isCut) {
    reasons.push("Calibrated split and calorie target (-400 kcal) for fat loss.");
  }
  if (isBulk) {
    reasons.push("Calibrated split and calorie surplus (+250 kcal) for hypertrophy.");
  }

  return {
    recommendedGoal,
    recommendedEquip,
    recommendedDaysIdx,
    coachReply:
      reasons.length > 0
        ? reasons.join(" ")
        : "Your current mesocycle volume and calorie targets are well balanced. Keep RPE at 7-8 and prioritize 7.5h+ sleep.",
  };
}
