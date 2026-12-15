"use client";
import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import {
  AncestryGroup,
  calculateKarvonenZones,
  calculateNhsBmi,
  calculateOneRepMax,
  calculateUsNavyBodyFat,
} from "@/lib/sportsScience";

type LabTab = "hr" | "navy" | "bmi" | "onerm";

function parseInRange(raw: string, min: number, max: number): number | null {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

export default function SportsScienceLabPage() {
  const [activeTab, setActiveTab] = useState<LabTab>("hr");

  // 1. Karvonen HR State (string-backed so users can freely type/clear)
  const [ageStr, setAgeStr] = useState("28");
  const [restingHrStr, setRestingHrStr] = useState("56");

  // 2. US Navy Body Fat State
  const [sex, setSex] = useState<"male" | "female">("male");
  const [heightCmStr, setHeightCmStr] = useState("178");
  const [neckCmStr, setNeckCmStr] = useState("38");
  const [waistCmStr, setWaistCmStr] = useState("81");
  const [hipCmStr, setHipCmStr] = useState("95");

  // 3. NHS Ethnicity-Adjusted BMI State
  const [weightKgStr, setWeightKgStr] = useState("74");
  const [bmiHeightCmStr, setBmiHeightCmStr] = useState("175");
  const [ancestry, setAncestry] = useState<AncestryGroup>("general");

  // 4. 1RM State
  const [liftWeightStr, setLiftWeightStr] = useState("100");
  const [liftRepsStr, setLiftRepsStr] = useState("5");

  // --- Validation ---
  const ageVal = parseInRange(ageStr, 14, 95);
  const restingHrVal = parseInRange(restingHrStr, 35, 110);
  const hrErrors: string[] = [];
  if (ageVal === null) hrErrors.push("Enter a valid age between 14 and 95 years.");
  if (restingHrVal === null) hrErrors.push("Enter a valid resting heart rate between 35 and 110 bpm.");
  const hrValid = hrErrors.length === 0;
  const hrResult = hrValid ? calculateKarvonenZones(ageVal!, restingHrVal!) : null;

  const navyHeightVal = parseInRange(heightCmStr, 120, 230);
  const neckVal = parseInRange(neckCmStr, 25, 65);
  const waistVal = parseInRange(waistCmStr, 45, 180);
  const hipVal = parseInRange(hipCmStr, 60, 180);
  const navyErrors: string[] = [];
  if (navyHeightVal === null) navyErrors.push("Enter a valid height between 120 and 230 cm.");
  if (neckVal === null) navyErrors.push("Enter a valid neck circumference between 25 and 65 cm.");
  if (waistVal === null) navyErrors.push("Enter a valid waist circumference between 45 and 180 cm.");
  if (sex === "female" && hipVal === null) {
    navyErrors.push("Enter a valid hip circumference between 60 and 180 cm.");
  }
  if (sex === "male" && neckVal !== null && waistVal !== null && waistVal <= neckVal) {
    navyErrors.push("Waist measurement must be larger than neck measurement.");
  }
  if (
    sex === "female" &&
    neckVal !== null &&
    waistVal !== null &&
    hipVal !== null &&
    waistVal + hipVal <= neckVal
  ) {
    navyErrors.push("Waist + hip measurement must be larger than neck measurement.");
  }
  const navyValid = navyErrors.length === 0;
  const navyResult = navyValid
    ? calculateUsNavyBodyFat({
        sex,
        heightCm: navyHeightVal!,
        neckCm: neckVal!,
        waistCm: waistVal!,
        hipCm: hipVal ?? 95,
      })
    : null;

  const bmiWeightVal = parseInRange(weightKgStr, 30, 300);
  const bmiHeightVal = parseInRange(bmiHeightCmStr, 120, 230);
  const bmiErrors: string[] = [];
  if (bmiWeightVal === null) bmiErrors.push("Enter a valid weight between 30 and 300 kg.");
  if (bmiHeightVal === null) bmiErrors.push("Enter a valid height between 120 and 230 cm.");
  const bmiValid = bmiErrors.length === 0;
  const bmiResult = bmiValid
    ? calculateNhsBmi({ weightKg: bmiWeightVal!, heightCm: bmiHeightVal!, ancestry })
    : null;

  const liftWeightVal = parseInRange(liftWeightStr, 1, 500);
  const liftRepsVal = parseInRange(liftRepsStr, 1, 20);
  const oneRmErrors: string[] = [];
  if (liftWeightVal === null) oneRmErrors.push("Enter a valid load lifted between 1 and 500 kg.");
  if (liftRepsVal === null || !Number.isInteger(liftRepsVal)) {
    oneRmErrors.push("Enter whole repetitions between 1 and 20.");
  }
  const oneRmValid = oneRmErrors.length === 0;
  const oneRmResult = oneRmValid ? calculateOneRepMax(liftWeightVal!, liftRepsVal!) : null;

  const TABS: { id: LabTab; label: string }[] = [
    { id: "hr", label: "Karvonen HR Zones" },
    { id: "navy", label: "US Navy Body Fat %" },
    { id: "bmi", label: "NHS Adjusted BMI" },
    { id: "onerm", label: "Brzycki & Epley 1RM" },
  ];

  return (
    <div className="pt-14 sm:pt-16 min-h-screen bg-slate-50 text-navy pb-20 md:pb-16">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-navy">
              <span className="font-serif italic font-normal text-coral-dark lowercase mr-2.5">
                Quantify
              </span>
              Sports Science Lab
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Clinical-grade physiological calculators for heart rate training zones, circumference body composition, ethnicity-adjusted BMI risk, and 1-rep max load periodization.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="px-5 py-2.5 rounded-full border border-navy bg-white text-navy text-xs font-bold uppercase tracking-wider hover:bg-navy hover:text-white transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/modules"
              className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-coral-dark transition-colors"
            >
              Training Modules
            </Link>
          </div>
        </div>
      </div>

      {/* Lab Selector Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-14 sm:top-16 z-30 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ${
                activeTab === t.id
                  ? "bg-navy text-white border-navy"
                  : "bg-white text-slate-700 border-slate-200 hover:border-navy"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Calculator Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* 1. KARVONEN HR ZONES */}
        {activeTab === "hr" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold uppercase tracking-tight text-navy">
                  <span className="font-serif italic font-normal text-coral-dark lowercase mr-1.5">
                    Calibrate
                  </span>
                  Heart Rate Reserve
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Uses Tanaka HRmax (208 - 0.7 x age) and your resting pulse.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Age (14–95 years)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={14}
                    max={95}
                    value={ageStr}
                    onChange={(e) => setAgeStr(e.target.value)}
                    placeholder="e.g. 28"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono font-bold text-navy ${
                      ageVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                    }`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Resting Heart Rate (35–110 bpm)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={35}
                    max={110}
                    value={restingHrStr}
                    onChange={(e) => setRestingHrStr(e.target.value)}
                    placeholder="e.g. 56"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono font-bold text-navy ${
                      restingHrVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                    }`}
                  />
                </div>
              </div>

              {hrErrors.length > 0 && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
                  {hrErrors.map((err) => (
                    <div key={err} className="flex items-start gap-1.5 font-semibold">
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Max HR</div>
                  <div className="text-2xl font-bold font-mono text-navy">
                    {hrResult ? `${hrResult.maxHr} bpm` : "—"}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">HR Reserve</div>
                  <div className="text-2xl font-bold font-mono text-coral-dark">
                    {hrResult ? `${hrResult.reserveHr} bpm` : "—"}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-navy">
                Zone 1 through Zone 5 VO2 Max Spectrum
              </h3>
              {!hrResult ? (
                <div className="py-12 text-center text-xs font-semibold text-slate-500">
                  Enter a valid age and resting heart rate to compute your training zones.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {hrResult.zones.map((z) => (
                    <div
                      key={z.zone}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-navy text-white text-[10px] font-mono font-bold">
                            Z{z.zone}
                          </span>
                          <span className="text-sm font-bold uppercase text-navy">{z.name}</span>
                          <span className="text-xs font-mono text-slate-500">({z.pctRange})</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{z.benefit}</p>
                      </div>
                      <div className="text-lg font-mono font-bold text-coral-dark flex-shrink-0">
                        {z.minBpm} - {z.maxBpm} bpm
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. US NAVY BODY FAT % */}
        {activeTab === "navy" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold uppercase tracking-tight text-navy">
                  <span className="font-serif italic font-normal text-coral-dark lowercase mr-1.5">
                    Measure
                  </span>
                  US Navy Circumference
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Validated anthropometric body fat estimation using tape measurements in cm.
                </p>
              </div>

              <div className="flex gap-2">
                {(["male", "female"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSex(s)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-colors ${
                      sex === s
                        ? "bg-navy text-white border-navy"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-500">
                    Height (120–230 cm)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={heightCmStr}
                    onChange={(e) => setHeightCmStr(e.target.value)}
                    placeholder="178"
                    className={`w-full px-3 py-2 rounded-xl border text-sm font-mono font-bold text-navy ${
                      navyHeightVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-500">
                    Neck (25–65 cm)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={neckCmStr}
                    onChange={(e) => setNeckCmStr(e.target.value)}
                    placeholder="38"
                    className={`w-full px-3 py-2 rounded-xl border text-sm font-mono font-bold text-navy ${
                      neckVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-500">
                    Waist (45–180 cm)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={waistCmStr}
                    onChange={(e) => setWaistCmStr(e.target.value)}
                    placeholder="81"
                    className={`w-full px-3 py-2 rounded-xl border text-sm font-mono font-bold text-navy ${
                      waistVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                    }`}
                  />
                </div>
                {sex === "female" && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase text-slate-500">
                      Hip (60–180 cm)
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={hipCmStr}
                      onChange={(e) => setHipCmStr(e.target.value)}
                      placeholder="95"
                      className={`w-full px-3 py-2 rounded-xl border text-sm font-mono font-bold text-navy ${
                        hipVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                      }`}
                    />
                  </div>
                )}
              </div>

              {navyErrors.length > 0 && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
                  {navyErrors.map((err) => (
                    <div key={err} className="flex items-start gap-1.5 font-semibold">
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-navy-dark text-white border border-navy-light rounded-3xl p-8 flex flex-col justify-center space-y-4">
              <span className="text-xs font-mono uppercase tracking-widest text-coral">
                Estimated Body Fat
              </span>
              <div className="text-6xl sm:text-7xl font-bold font-mono tracking-tight">
                {navyResult ? `${navyResult.bodyFatPct}%` : "—"}
              </div>
              <div className="inline-flex self-start px-4 py-1.5 rounded-full bg-coral-dark text-white text-xs font-bold uppercase tracking-wider">
                {navyResult ? `Classification: ${navyResult.category}` : "Enter valid measurements"}
              </div>
              <p className="text-xs text-slate-200 max-w-md leading-relaxed pt-2">
                Measure waist horizontally at the navel (men) or narrowest point (women), and neck just below the larynx.
              </p>
            </div>
          </div>
        )}

        {/* 3. NHS ETHNICITY-ADJUSTED BMI */}
        {activeTab === "bmi" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold uppercase tracking-tight text-navy">
                  <span className="font-serif italic font-normal text-coral-dark lowercase mr-1.5">
                    Screen
                  </span>
                  NHS Adjusted BMI
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Applies NHS 23.0 kg/m2 metabolic risk threshold for South Asian, Black, Chinese, and Middle Eastern ancestries.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-500">
                    Weight (30–300 kg)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={weightKgStr}
                    onChange={(e) => setWeightKgStr(e.target.value)}
                    placeholder="74"
                    className={`w-full px-3 py-2 rounded-xl border text-sm font-mono font-bold text-navy ${
                      bmiWeightVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-500">
                    Height (120–230 cm)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={bmiHeightCmStr}
                    onChange={(e) => setBmiHeightCmStr(e.target.value)}
                    placeholder="175"
                    className={`w-full px-3 py-2 rounded-xl border text-sm font-mono font-bold text-navy ${
                      bmiHeightVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase text-slate-500">
                  Ancestry Risk Calibration
                </label>
                <select
                  value={ancestry}
                  onChange={(e) => setAncestry(e.target.value as AncestryGroup)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-navy bg-white"
                >
                  <option value="general">General Population (25.0 kg/m2 cut-off)</option>
                  <option value="south_asian">South Asian Ancestry (23.0 kg/m2 cut-off)</option>
                  <option value="black">Black African / Caribbean (23.0 kg/m2 cut-off)</option>
                  <option value="chinese_middle_eastern">
                    Chinese / Middle Eastern (23.0 kg/m2 cut-off)
                  </option>
                </select>
              </div>

              {bmiErrors.length > 0 && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
                  {bmiErrors.map((err) => (
                    <div key={err} className="flex items-start gap-1.5 font-semibold">
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-8 flex flex-col justify-center space-y-5">
              <div className="flex items-baseline justify-between flex-wrap gap-3">
                <div>
                  <div className="text-xs font-mono uppercase text-slate-500">Computed BMI</div>
                  <div className="text-5xl sm:text-6xl font-bold font-mono text-navy">
                    {bmiResult ? (
                      <>
                        {bmiResult.bmi} <span className="text-lg text-slate-500">kg/m2</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </div>
                </div>
                <span className="px-4 py-1.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider">
                  {bmiResult ? bmiResult.status : "Invalid Input"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Overweight Cut-off
                  </div>
                  <div className="text-xl font-mono font-bold text-coral-dark mt-1">
                    {bmiResult ? `${bmiResult.overweightThreshold} kg/m2` : "—"}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    High Risk Cut-off
                  </div>
                  <div className="text-xl font-mono font-bold text-navy mt-1">
                    {bmiResult ? `${bmiResult.obeseThreshold} kg/m2` : "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. BRZYCKI & EPLEY 1RM LOAD MATRIX */}
        {activeTab === "onerm" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold uppercase tracking-tight text-navy">
                  <span className="font-serif italic font-normal text-coral-dark lowercase mr-1.5">
                    Estimate
                  </span>
                  1-Rep Max Matrix
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Combines Brzycki and Epley equations to generate 60% to 95% working weights.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase text-slate-500">
                    Load Lifted (1–500 kg)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={1}
                    max={500}
                    value={liftWeightStr}
                    onChange={(e) => setLiftWeightStr(e.target.value)}
                    placeholder="100"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono font-bold text-navy ${
                      liftWeightVal === null ? "border-red-400 bg-red-50/40" : "border-slate-300"
                    }`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase text-slate-500">
                    Repetitions Completed (1–20)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={20}
                    value={liftRepsStr}
                    onChange={(e) => setLiftRepsStr(e.target.value)}
                    placeholder="5"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono font-bold text-navy ${
                      liftRepsVal === null || !Number.isInteger(liftRepsVal)
                        ? "border-red-400 bg-red-50/40"
                        : "border-slate-300"
                    }`}
                  />
                </div>
              </div>

              {oneRmErrors.length > 0 && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
                  {oneRmErrors.map((err) => (
                    <div key={err} className="flex items-start gap-1.5 font-semibold">
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Epley 1RM</div>
                  <div className="text-xl font-mono font-bold text-navy">
                    {oneRmResult ? `${oneRmResult.epley} kg` : "—"}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Brzycki 1RM</div>
                  <div className="text-xl font-mono font-bold text-coral-dark">
                    {oneRmResult ? `${oneRmResult.brzycki} kg` : "—"}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-navy">
                  60% to 95% Training Load Chart
                </h3>
                <span className="text-xs font-mono font-bold text-coral-dark">
                  Avg 1RM: {oneRmResult ? `${oneRmResult.average1rm} kg` : "—"}
                </span>
              </div>

              {!oneRmResult ? (
                <div className="py-12 text-center text-xs font-semibold text-slate-500">
                  Enter a valid load and repetition count to generate your 1RM load matrix.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {oneRmResult.loadTable.map((row) => (
                    <div
                      key={row.pct}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1"
                    >
                      <div className="text-[11px] font-mono font-bold text-slate-500">
                        {row.pct}% 1RM
                      </div>
                      <div className="text-2xl font-mono font-bold text-navy">
                        {row.weightKg} kg
                      </div>
                      <div className="text-[11px] text-slate-600">{row.targetReps}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
