"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  AncestryGroup,
  calculateKarvonenZones,
  calculateNhsBmi,
  calculateOneRepMax,
  calculateUsNavyBodyFat,
} from "@/lib/sportsScience";

type LabTab = "hr" | "navy" | "bmi" | "onerm";

export default function SportsScienceLabPage() {
  const [activeTab, setActiveTab] = useState<LabTab>("hr");

  // 1. Karvonen HR State
  const [age, setAge] = useState(28);
  const [restingHr, setRestingHr] = useState(56);

  // 2. US Navy Body Fat State
  const [sex, setSex] = useState<"male" | "female">("male");
  const [heightCm, setHeightCm] = useState(178);
  const [neckCm, setNeckCm] = useState(38);
  const [waistCm, setWaistCm] = useState(81);
  const [hipCm, setHipCm] = useState(95);

  // 3. NHS Ethnicity-Adjusted BMI State
  const [weightKg, setWeightKg] = useState(74);
  const [bmiHeightCm, setBmiHeightCm] = useState(175);
  const [ancestry, setAncestry] = useState<AncestryGroup>("general");

  // 4. 1RM State
  const [liftWeight, setLiftWeight] = useState(100);
  const [liftReps, setLiftReps] = useState(5);

  const hrResult = calculateKarvonenZones(age, restingHr);
  const navyResult = calculateUsNavyBodyFat({ sex, heightCm, neckCm, waistCm, hipCm });
  const bmiResult = calculateNhsBmi({ weightKg, heightCm: bmiHeightCm, ancestry });
  const oneRmResult = calculateOneRepMax(liftWeight, liftReps);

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
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto scrollbar-none">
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
                    Age (years)
                  </label>
                  <input
                    type="number"
                    min={14}
                    max={95}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value) || 28)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Resting Heart Rate (bpm)
                  </label>
                  <input
                    type="number"
                    min={35}
                    max={110}
                    value={restingHr}
                    onChange={(e) => setRestingHr(Number(e.target.value) || 56)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Max HR</div>
                  <div className="text-2xl font-bold font-mono text-navy">{hrResult.maxHr} bpm</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">HR Reserve</div>
                  <div className="text-2xl font-bold font-mono text-coral-dark">
                    {hrResult.reserveHr} bpm
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-navy">
                Zone 1 through Zone 5 VO2 Max Spectrum
              </h3>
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
                  <label className="text-[11px] font-bold uppercase text-slate-500">Height (cm)</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value) || 178)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-500">Neck (cm)</label>
                  <input
                    type="number"
                    value={neckCm}
                    onChange={(e) => setNeckCm(Number(e.target.value) || 38)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-500">Waist (cm)</label>
                  <input
                    type="number"
                    value={waistCm}
                    onChange={(e) => setWaistCm(Number(e.target.value) || 81)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                  />
                </div>
                {sex === "female" && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase text-slate-500">Hip (cm)</label>
                    <input
                      type="number"
                      value={hipCm}
                      onChange={(e) => setHipCm(Number(e.target.value) || 95)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 bg-navy-dark text-white border border-navy-light rounded-3xl p-8 flex flex-col justify-center space-y-4">
              <span className="text-xs font-mono uppercase tracking-widest text-coral">
                Estimated Body Fat
              </span>
              <div className="text-6xl sm:text-7xl font-bold font-mono tracking-tight">
                {navyResult.bodyFatPct}%
              </div>
              <div className="inline-flex self-start px-4 py-1.5 rounded-full bg-coral-dark text-white text-xs font-bold uppercase tracking-wider">
                Classification: {navyResult.category}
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
                  <label className="text-[11px] font-bold uppercase text-slate-500">Weight (kg)</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value) || 74)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase text-slate-500">Height (cm)</label>
                  <input
                    type="number"
                    value={bmiHeightCm}
                    onChange={(e) => setBmiHeightCm(Number(e.target.value) || 175)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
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
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-8 flex flex-col justify-center space-y-5">
              <div className="flex items-baseline justify-between flex-wrap gap-3">
                <div>
                  <div className="text-xs font-mono uppercase text-slate-500">Computed BMI</div>
                  <div className="text-5xl sm:text-6xl font-bold font-mono text-navy">
                    {bmiResult.bmi} <span className="text-lg text-slate-500">kg/m2</span>
                  </div>
                </div>
                <span className="px-4 py-1.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider">
                  {bmiResult.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Overweight Cut-off
                  </div>
                  <div className="text-xl font-mono font-bold text-coral-dark mt-1">
                    {bmiResult.overweightThreshold} kg/m2
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    High Risk Cut-off
                  </div>
                  <div className="text-xl font-mono font-bold text-navy mt-1">
                    {bmiResult.obeseThreshold} kg/m2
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
                    Load Lifted (kg)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={liftWeight}
                    onChange={(e) => setLiftWeight(Number(e.target.value) || 100)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase text-slate-500">
                    Repetitions Completed (1-20)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={liftReps}
                    onChange={(e) => setLiftReps(Number(e.target.value) || 5)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-navy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Epley 1RM</div>
                  <div className="text-xl font-mono font-bold text-navy">{oneRmResult.epley} kg</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Brzycki 1RM</div>
                  <div className="text-xl font-mono font-bold text-coral-dark">
                    {oneRmResult.brzycki} kg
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
                  Avg 1RM: {oneRmResult.average1rm} kg
                </span>
              </div>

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
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
