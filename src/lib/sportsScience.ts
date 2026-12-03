export type AncestryGroup = "general" | "south_asian" | "black" | "chinese_middle_eastern";

export interface HeartRateZone {
  zone: number;
  name: string;
  pctRange: string;
  minBpm: number;
  maxBpm: number;
  benefit: string;
}

/**
 * Karvonen Heart Rate Zones using Tanaka HRmax (208 - 0.7 * age).
 */
export function calculateKarvonenZones(age: number, restingHr: number): {
  maxHr: number;
  reserveHr: number;
  zones: HeartRateZone[];
} {
  const safeAge = Math.max(14, Math.min(95, age));
  const safeRest = Math.max(35, Math.min(110, restingHr));
  const maxHr = Math.round(208 - 0.7 * safeAge);
  const reserveHr = Math.max(40, maxHr - safeRest);

  const bands = [
    { zone: 1, name: "Recovery", lo: 0.5, hi: 0.6, benefit: "Active parasympathetic flush" },
    { zone: 2, name: "Aerobic Base", lo: 0.6, hi: 0.7, benefit: "Mitochondrial density & fat oxidation" },
    { zone: 3, name: "Tempo", lo: 0.7, hi: 0.8, benefit: "Lactate clearance & muscular endurance" },
    { zone: 4, name: "Threshold", lo: 0.8, hi: 0.9, benefit: "Anaerobic capacity & pace sustainability" },
    { zone: 5, name: "VO2 Max", lo: 0.9, hi: 1.0, benefit: "Peak oxygen uptake & neuromuscular output" },
  ];

  const zones: HeartRateZone[] = bands.map((b) => ({
    zone: b.zone,
    name: b.name,
    pctRange: `${Math.round(b.lo * 100)}-${Math.round(b.hi * 100)}%`,
    minBpm: Math.round(safeRest + reserveHr * b.lo),
    maxBpm: Math.round(safeRest + reserveHr * b.hi),
    benefit: b.benefit,
  }));

  return { maxHr, reserveHr, zones };
}

/**
 * US Navy Circumference Body Fat % (metric cm inputs).
 */
export function calculateUsNavyBodyFat(params: {
  sex: "male" | "female";
  heightCm: number;
  neckCm: number;
  waistCm: number;
  hipCm?: number;
}): { bodyFatPct: number; category: string } {
  const { sex, heightCm, neckCm, waistCm, hipCm = 95 } = params;
  const h = Math.max(120, heightCm);
  const n = Math.max(20, neckCm);
  const w = Math.max(45, waistCm);

  let raw = 15;
  if (sex === "male") {
    const diff = Math.max(5, w - n);
    raw = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(h)) - 450;
  } else {
    const sum = Math.max(10, w + Math.max(50, hipCm) - n);
    raw = 495 / (1.29579 - 0.35004 * Math.log10(sum) + 0.221 * Math.log10(h)) - 450;
  }

  const bodyFatPct = Math.max(3, Math.min(60, Number(raw.toFixed(1))));
  const category =
    sex === "male"
      ? bodyFatPct < 6
        ? "Essential"
        : bodyFatPct < 14
        ? "Athletic"
        : bodyFatPct < 18
        ? "Fitness"
        : bodyFatPct < 25
        ? "Average"
        : "Elevated"
      : bodyFatPct < 14
      ? "Essential"
      : bodyFatPct < 21
      ? "Athletic"
      : bodyFatPct < 25
      ? "Fitness"
      : bodyFatPct < 32
      ? "Average"
      : "Elevated";

  return { bodyFatPct, category };
}

/**
 * NHS Ethnicity-Adjusted BMI risk assessment.
 * South Asian, Black, Chinese, and Middle Eastern ancestries carry a 23.0 kg/m2 overweight threshold.
 */
export function calculateNhsBmi(params: {
  weightKg: number;
  heightCm: number;
  ancestry: AncestryGroup;
}): {
  bmi: number;
  overweightThreshold: number;
  obeseThreshold: number;
  status: string;
} {
  const hMeters = Math.max(1.2, params.heightCm / 100);
  const bmi = Number((Math.max(30, params.weightKg) / (hMeters * hMeters)).toFixed(1));
  const isAdjusted = params.ancestry !== "general";
  const overweightThreshold = isAdjusted ? 23.0 : 25.0;
  const obeseThreshold = isAdjusted ? 27.5 : 30.0;

  let status = "Healthy Range";
  if (bmi < 18.5) status = "Underweight";
  else if (bmi >= obeseThreshold) status = "High Risk (Obese)";
  else if (bmi >= overweightThreshold) status = "Increased Risk (Overweight)";

  return { bmi, overweightThreshold, obeseThreshold, status };
}

/**
 * Brzycki & Epley 1RM + 60%-95% load matrix.
 */
export function calculateOneRepMax(weightKg: number, reps: number): {
  epley: number;
  brzycki: number;
  average1rm: number;
  loadTable: { pct: number; weightKg: number; targetReps: string }[];
} {
  const w = Math.max(1, weightKg);
  const r = Math.max(1, Math.min(20, Math.round(reps)));

  const epley = r === 1 ? w : Math.round(w * (1 + r / 30));
  const brzycki = r === 1 ? w : Math.round(w * (36 / (37 - Math.min(r, 36))));
  const average1rm = Math.round((epley + brzycki) / 2);

  const percentages = [
    { pct: 95, targetReps: "2 reps" },
    { pct: 90, targetReps: "3-4 reps" },
    { pct: 85, targetReps: "5-6 reps" },
    { pct: 80, targetReps: "7-8 reps" },
    { pct: 75, targetReps: "10 reps" },
    { pct: 70, targetReps: "12 reps" },
    { pct: 65, targetReps: "15 reps" },
    { pct: 60, targetReps: "18-20 reps" },
  ];

  const loadTable = percentages.map((row) => ({
    pct: row.pct,
    weightKg: Math.round((average1rm * row.pct) / 100),
    targetReps: row.targetReps,
  }));

  return { epley, brzycki, average1rm, loadTable };
}
