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
      slug: z.string(),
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
      weeklyFocus: buildCustomWeeklyFocus(input.goal, input.equipment, deloadRecommended, input.soreness),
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

function buildCustomWeeklyFocus(
  goal: "hypertrophy" | "fat_loss" | "longevity" | "athletic",
  equipment: "bodyweight" | "dumbbells" | "mixed",
  deload: boolean,
  soreness: "low" | "moderate" | "high"
) {
  const bw = equipment === "bodyweight";
  const rpeHigh = deload ? "RPE 6" : soreness === "low" ? "RPE 8.5" : "RPE 8";
  const rpeMod = deload ? "RPE 5.5" : "RPE 7.5";

  if (deload) {
    return [
      { day: "Mon", session: "Morning Sun Salutation Flow", slug: "yoga-morning-sun-salutation", rpeTarget: "RPE 5", rationale: "Gentle blood flow & nervous system reset" },
      { day: "Tue", session: "Chest Bodyweight Sculpt", slug: "chest-bodyweight-sculpt", rpeTarget: "RPE 6", rationale: "Light technique sets, stop 3+ reps shy of failure" },
      { day: "Wed", session: "Spinal Decompression & Posture", slug: "yoga-spinal-decompression", rpeTarget: "RPE 4", rationale: "Thoracic extension & recovery" },
      { day: "Thu", session: "Leg Power Squat", slug: "leg-power-squat", rpeTarget: "RPE 6", rationale: "Controlled tempo lower-body flush" },
      { day: "Fri", session: "Evening Parasympathetic Reset", slug: "yoga-evening-restorative", rpeTarget: "RPE 4", rationale: "Full CNS recovery before next mesocycle" },
    ];
  }

  if (goal === "fat_loss") {
    return [
      { day: "Mon", session: "Full Body Metabolic Ignition", slug: "full-body-metabolic-ignition", rpeTarget: rpeHigh, rationale: "High-density circuit to spike daily burn" },
      { day: "Tue", session: bw ? "Leg Power Squat" : "Bulgarian Split Squat", slug: bw ? "leg-power-squat" : "leg-bulgarian-split-squat", rpeTarget: rpeHigh, rationale: "Large lower-body muscle mass energy output" },
      { day: "Wed", session: "Core Abs Shred", slug: "core-abs-shred", rpeTarget: rpeMod, rationale: "Active metabolic core & trunk conditioning" },
      { day: "Thu", session: "Tabata Conditioning Burnout", slug: "conditioning-tabata-burnout", rpeTarget: rpeHigh, rationale: "20s/10s EPOC interval engine" },
      { day: "Fri", session: "Deep Hip & Hamstring Release", slug: "yoga-deep-hip-hamstring", rpeTarget: "RPE 4.5", rationale: "Lower cortisol & restore joint mobility" },
    ];
  }

  if (goal === "longevity") {
    return [
      { day: "Mon", session: "Morning Sun Salutation Flow", slug: "yoga-morning-sun-salutation", rpeTarget: "RPE 5.5", rationale: "Breath-synced full-body joint warm-up" },
      { day: "Tue", session: "Deadbug Anti-Extension Core", slug: "core-deadbug-anti-extension", rpeTarget: "RPE 6.5", rationale: "Spine-safe deep transverse core bracing" },
      { day: "Wed", session: "Spinal Decompression & Posture", slug: "yoga-spinal-decompression", rpeTarget: "RPE 5", rationale: "Counteracts sitting & thoracic stiffness" },
      { day: "Thu", session: "Kinetic Recovery Mobility", slug: "mobility-kinetic-recovery", rpeTarget: "RPE 5.5", rationale: "Ankle, hip, and shoulder capsule health" },
      { day: "Fri", session: "Evening Parasympathetic Reset", slug: "yoga-evening-restorative", rpeTarget: "RPE 4", rationale: "Vagal tone & deep sleep readiness" },
    ];
  }

  if (goal === "athletic") {
    return [
      { day: "Mon", session: "Explosive Plyo Push Power", slug: "chest-explosive-plyo", rpeTarget: rpeHigh, rationale: "Upper-body rate of force development" },
      { day: "Tue", session: "Pistol Squat Progression", slug: "leg-pistol-progression", rpeTarget: rpeHigh, rationale: "Unilateral leg power & balance" },
      { day: "Wed", session: "Power Vinyasa Core Flow", slug: "yoga-power-vinyasa-core", rpeTarget: rpeMod, rationale: "Dynamic stability & rotational control" },
      { day: "Thu", session: "Sprint Cadence Conditioning", slug: "conditioning-sprint-cadence", rpeTarget: rpeHigh, rationale: "Anaerobic speed & stride turnover" },
      { day: "Fri", session: "Hollow Body Gymnastic Core", slug: "core-hollow-body-gymnastic", rpeTarget: rpeMod, rationale: "Midline tension transfer for sport" },
    ];
  }

  // hypertrophy
  return [
    { day: "Mon", session: bw ? "Chest Bodyweight Sculpt" : "Chest Dumbbell Hypertrophy", slug: bw ? "chest-bodyweight-sculpt" : "chest-dumbbell-hypertrophy", rpeTarget: rpeHigh, rationale: "Primary pectoral mechanical tension" },
    { day: "Tue", session: bw ? "Bodyweight Back Rows" : "Dumbbell Lat Density", slug: bw ? "back-bodyweight-rows" : "back-dumbbell-lat-density", rpeTarget: rpeHigh, rationale: "Scapular retraction & lat width" },
    { day: "Wed", session: bw ? "Leg Power Squat" : "Bulgarian Split Squat", slug: bw ? "leg-power-squat" : "leg-bulgarian-split-squat", rpeTarget: rpeHigh, rationale: "Quad & glute hypertrophy stimulus" },
    { day: "Thu", session: bw ? "Pike Handstand Shoulders" : "Overhead Shoulder Press", slug: bw ? "shoulders-pike-handstand" : "shoulders-overhead-press", rpeTarget: rpeMod, rationale: "3D deltoid cap & overhead strength" },
    { day: "Fri", session: bw ? "Close-Grip Tricep Power" : "Bicep Peak Hypertrophy", slug: bw ? "triceps-close-grip-power" : "biceps-peak-hypertrophy", rpeTarget: rpeMod, rationale: "Arm volume & metabolic finisher" },
  ];
}
