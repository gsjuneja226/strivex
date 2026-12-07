"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Play,
  ArrowRight,
  Clock,
  Flame,
  Sparkles,
} from "lucide-react";
import { MODULES } from "@/lib/modules";
import { AnatomyMap } from "@/components/AnatomyMap";
import { InfoTip } from "@/components/InfoTip";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import {
  UnitSystem,
  loadUnitSystem,
  saveUnitSystem,
  kgToLbs,
  lbsToKg,
  cmToInches,
  inchesToCm,
} from "@/lib/storage";

// Curated 6 featured protocols across categories for the homepage preview
const FEATURED_MODULE_SLUGS = [
  "chest-bodyweight-sculpt",
  "biceps-peak-hypertrophy",
  "back-lat-width-pulldown",
  "shoulders-deltoid-boulder-sculpt",
  "legs-quadriceps-power-squat",
  "core-anti-extension-pillar",
];

export default function HomePage() {
  // Mini-calculator interactive state
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");
  const [calcHeight, setCalcHeight] = useState("178");
  const [calcWeight, setCalcWeight] = useState("75");
  const [calcAge, setCalcAge] = useState("26");
  const [calcSex, setCalcSex] = useState<"male" | "female">("male");
  const [showWizard, setShowWizard] = useState(false);

  useEffect(() => {
    const savedUnit = loadUnitSystem();
    if (savedUnit === "imperial") {
      setUnitSystem("imperial");
      setCalcHeight("70");
      setCalcWeight("165");
    }
  }, []);

  const handleUnitToggle = (next: UnitSystem) => {
    if (next === unitSystem) return;
    const hNum = parseFloat(calcHeight) || (unitSystem === "metric" ? 178 : 70);
    const wNum = parseFloat(calcWeight) || (unitSystem === "metric" ? 75 : 165);
    setCalcHeight(String(Math.round(next === "imperial" ? cmToInches(hNum) : inchesToCm(hNum))));
    setCalcWeight(String(Math.round(next === "imperial" ? kgToLbs(wNum) : lbsToKg(wNum))));
    setUnitSystem(next);
    saveUnitSystem(next);
  };

  const weightKg = unitSystem === "imperial" ? lbsToKg(parseFloat(calcWeight) || 165) : (parseFloat(calcWeight) || 75);
  const heightCm = unitSystem === "imperial" ? inchesToCm(parseFloat(calcHeight) || 70) : (parseFloat(calcHeight) || 178);

  // Real-time BMR calculation
  const bmr = Math.round(
    calcSex === "male"
      ? 10 * weightKg + 6.25 * heightCm - 5 * (parseInt(calcAge) || 26) + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * (parseInt(calcAge) || 26) - 161
  );
  const tdee = Math.round(bmr * 1.55);
  const bmi = (weightKg / Math.pow(heightCm / 100, 2)).toFixed(1);

  const featuredModules = MODULES.filter((m) => FEATURED_MODULE_SLUGS.includes(m.slug));
  const displayModules = featuredModules.length >= 4 ? featuredModules : MODULES.slice(0, 6);

  return (
    <div className="pt-14 sm:pt-16 bg-white text-navy min-h-screen pb-8 sm:pb-16">

      {/* =====================================================
          HERO — geometric diagonal split matching brand logo
         ===================================================== */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200">
        {/* Subtle geometric polygon accent on far left (light slate) */}
        <div
          className="absolute inset-y-0 left-0 w-32 sm:w-64 lg:w-80 bg-slate-100/80 pointer-events-none"
          style={{ clipPath: "polygon(0 0, 55% 0, 100% 42%, 40% 100%, 0 100%)" }}
        />

        {/* Desktop Right-Side Angled Image Frame */}
        <div
          className="hidden lg:block absolute inset-y-0 right-0 w-[53%] bg-navy-dark pointer-events-none"
          style={{ clipPath: "polygon(24% 0, 100% 0, 100% 100%, 16% 100%, 4% 62%)" }}
        >
          <img
            src="/hero-athlete.jpg"
            alt="Strivexis athlete training"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-dark/30 via-transparent to-transparent" />
        </div>

        {/* Main Hero Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 lg:py-24">
          <div className="lg:w-[54%] space-y-4 sm:space-y-6">
            {/* Editorial Display Title */}
            <div className="space-y-1">
              <div className="text-3xl sm:text-5xl lg:text-6xl font-serif italic text-coral-dark leading-none">
                Train with precision.
              </div>
              <h1 className="text-4xl sm:text-7xl lg:text-[5.25rem] font-bold uppercase tracking-tight text-navy leading-[0.92]">
                STRIVEXIS
              </h1>
            </div>

            {/* Full-bleed Left Horizontal Accent Ribbon */}
            <div
              className="relative -ml-4 sm:-ml-6 lg:-ml-[max(2rem,calc((100vw-80rem)/2+2rem))] pl-4 sm:pl-6 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-6 sm:pr-10 py-2 sm:py-3 bg-navy text-white flex items-center justify-end max-w-[230px] sm:max-w-[400px] lg:max-w-[460px]"
              style={{ clipPath: "polygon(0 0, 100% 0, 95% 100%, 0 100%)" }}
            >
              <span className="text-lg sm:text-2xl lg:text-3xl font-bold uppercase tracking-wider text-coral">
                PERFORMANCE
              </span>
            </div>

            {/* Description */}
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-md pt-0.5">
              34 structured calisthenics and strength protocols with live cadence timers, hands-free voice coaching, and adaptive weekly splits.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/modules"
                className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-widest hover:bg-coral-dark transition-colors"
              >
                <Play size={12} fill="white" />
                <span>Start Training</span>
              </Link>
              <Link
                href="/scheduler"
                className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full border border-navy bg-white text-navy text-xs font-bold uppercase tracking-wider hover:bg-navy hover:text-white transition-colors"
              >
                <span>Build Schedule</span>
                <ArrowRight size={13} />
              </Link>
              <button
                type="button"
                onClick={() => setShowWizard(true)}
                className="inline-flex items-center gap-1.5 px-5 py-3 sm:py-3.5 rounded-full bg-coral/15 border border-coral/40 text-navy text-xs font-black uppercase tracking-wider hover:bg-coral hover:text-white transition-colors"
              >
                <Sparkles size={13} className="text-coral-dark" />
                <span>Start Here (30s Quiz)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Angled Image Frame */}
        <div className="lg:hidden relative h-52 sm:h-72 w-full bg-navy-dark overflow-hidden mt-1">
          <div
            className="absolute inset-0 bg-white z-10 h-8 -top-1"
            style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}
          />
          <img
            src="/hero-athlete.jpg"
            alt="Strivexis athlete training"
            className="w-full h-full object-cover object-top"
          />
        </div>
      </section>

      {/* Guided Start Here Onboarding (auto-shows for new users or on quiz click) */}
      <OnboardingWizard forceOpen={showWizard} onClose={() => setShowWizard(false)} />

      {/* 
        ==================================================
        2. FEATURED TRAINING PROTOCOLS (34 TOTAL IN CATALOG)
        ==================================================
      */}
      <section className="py-10 sm:py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-10">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  Curated Disciplines
                </span>
                <span className="px-2 py-0.5 rounded-full bg-navy/5 text-navy text-[10px] font-mono font-bold">
                  34 Modules Available
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-navy">
                <span className="font-serif italic font-normal text-coral-dark lowercase mr-2">Structured</span>
                Training Protocols
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-lg">
                10 movements per module with live SVG cadence animations, work-rest countdown timers, and automated voice cues.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <Link
                href="/yoga"
                className="px-4 py-2 sm:py-2.5 rounded-full border border-coral/30 bg-coral/10 text-coral-dark hover:bg-coral/20 text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
              >
                Yoga Flows
              </Link>
              <Link
                href="/modules"
                className="px-5 py-2 sm:py-2.5 rounded-full border border-slate-300 bg-white text-navy hover:border-navy text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>View All {MODULES.length}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Featured Protocols Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayModules.map((mod) => (
              <Link
                key={mod.slug}
                href={`/modules/${mod.slug}`}
                className="group bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-navy transition-all duration-200 flex flex-col shadow-sm"
              >
                {/* Photo frame */}
                <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={mod.img}
                    alt={mod.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter contrast-[1.02]"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white/95 text-navy text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                      {mod.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-navy text-white text-[10px] font-bold uppercase tracking-wider">
                      {mod.equipment === "bodyweight" ? "Zero Equip" : "Dumbbells"}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className="px-2.5 py-1 rounded-full bg-black/60 text-white text-[10px] font-mono font-bold backdrop-blur-sm">
                      {mod.level}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-base font-black uppercase text-navy group-hover:text-coral transition-colors">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                      {mod.subtitle}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono text-slate-500">
                    <span className="flex items-center gap-1 font-semibold text-navy">
                      <Clock size={13} />
                      {mod.durationMins}m
                    </span>
                    <span className="flex items-center gap-1 text-coral font-bold">
                      <Flame size={13} />
                      {mod.calories} kcal
                    </span>
                    <span className="font-bold text-navy">
                      {mod.exercises.length} Drills
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          1.5 INTERACTIVE ANATOMICAL MUSCLE EXPLORER
         ===================================================== */}
      <section className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-navy">
                <span className="font-serif italic font-normal text-coral-dark lowercase mr-2">Target</span>
                Muscle Explorer
              </h2>
            </div>
            <Link
              href="/modules"
              className="text-xs font-bold uppercase tracking-wider text-navy hover:text-coral-dark flex items-center gap-1"
            >
              <span>Browse All {MODULES.length} Protocols</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          <AnatomyMap />
        </div>
      </section>

      {/* 
        ==================================================
        3. INSTANT PERIODIZATION CALCULATOR (INTERACTIVE WIDGET)
        ==================================================
      */}
      <section className="py-10 sm:py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-10 lg:p-12 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Info & Inputs */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Science-Backed Calorie Estimator
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight text-navy mt-1">
                    Instant Schedule & Metabolic Estimator
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2">
                    Adjust your height, weight, and age to instantly calibrate your resting basal metabolic rate, total daily energy expenditure, and daily protein targets.
                  </p>
                </div>

                {/* Unit Toggle + 4 Interactive Inputs */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Units:</span>
                  <div className="inline-flex bg-white p-0.5 rounded-full border border-slate-200">
                    <button
                      type="button"
                      onClick={() => handleUnitToggle("metric")}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-colors ${
                        unitSystem === "metric" ? "bg-navy text-white" : "text-slate-500 hover:text-navy"
                      }`}
                    >
                      cm / kg
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUnitToggle("imperial")}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-colors ${
                        unitSystem === "imperial" ? "bg-navy text-white" : "text-slate-500 hover:text-navy"
                      }`}
                    >
                      in / lbs
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 uppercase">
                      Height ({unitSystem === "metric" ? "cm" : "in"})
                    </label>
                    <input
                      type="number"
                      value={calcHeight}
                      onChange={(e) => setCalcHeight(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-black text-navy focus:outline-none focus:border-navy"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 uppercase">
                      Weight ({unitSystem === "metric" ? "kg" : "lbs"})
                    </label>
                    <input
                      type="number"
                      value={calcWeight}
                      onChange={(e) => setCalcWeight(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-black text-navy focus:outline-none focus:border-navy"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 uppercase">Age</label>
                    <input
                      type="number"
                      value={calcAge}
                      onChange={(e) => setCalcAge(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-black text-navy focus:outline-none focus:border-navy"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 uppercase">Sex</label>
                    <div className="flex gap-1 bg-white p-1 rounded-xl border border-slate-200">
                      <button
                        onClick={() => setCalcSex("male")}
                        className={`flex-1 py-1 rounded text-xs font-bold uppercase ${calcSex === "male" ? "bg-navy text-white" : "text-slate-500"
                          }`}
                      >
                        M
                      </button>
                      <button
                        onClick={() => setCalcSex("female")}
                        className={`flex-1 py-1 rounded text-xs font-bold uppercase ${calcSex === "female" ? "bg-navy text-white" : "text-slate-500"
                          }`}
                      >
                        F
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/scheduler"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors shadow-sm"
                  >
                    <span>Generate Full 7-Day Calendar</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              {/* Right Live Computed Cards */}
              <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Body Mass Index</div>
                  <div className="text-3xl font-black text-navy">{bmi}</div>
                  <div className="text-[11px] font-semibold text-emerald-600">Healthy Athletic</div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Resting Burn (BMR)
                    <InfoTip
                      label="Resting Burn"
                      text="Calories your body burns each day just keeping you alive at complete rest."
                    />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-navy">{bmr}</div>
                  <div className="text-[11px] text-slate-400">kcal/day at rest</div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Daily Calorie Burn
                    <InfoTip
                      label="Daily Calorie Burn"
                      text="Total calories you burn per day including your activity level. Eat near this to maintain weight, or ~400 less to lose fat."
                    />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-navy">{tdee}</div>
                  <div className="text-[11px] text-slate-400">kcal/day active target</div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Daily Protein</div>
                  <div className="text-3xl font-black text-coral">{Math.round((parseFloat(calcWeight) || 75) * 2)}g</div>
                  <div className="text-[11px] text-slate-400">2.0g/kg target</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 
        ==================================================
        4. FOUR FOUNDATIONAL PILLARS (CLEAN MINIMAL GRID)
        ==================================================
      */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              The Architecture
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-navy">
              Four Principles of Strivexis
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-navy text-white flex items-center justify-center font-black text-sm">
                01
              </div>
              <h3 className="text-sm font-black uppercase text-navy">Timed Cadence</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every drill incorporates exact work & rest timers calibrated for optimal muscular mechanical tension.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-coral text-white flex items-center justify-center font-black text-sm">
                02
              </div>
              <h3 className="text-sm font-black uppercase text-navy">Voice Guidance</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Hands-free voice coaching via Web Speech API delivers real-time set cues and rest intervals directly to you.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-navy text-white flex items-center justify-center font-black text-sm">
                03
              </div>
              <h3 className="text-sm font-black uppercase text-navy">Zero Barrier</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bodyweight calisthenics protocols require zero gym equipment, while weighted modules utilize simple dumbbells.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-coral text-white flex items-center justify-center font-black text-sm">
                04
              </div>
              <h3 className="text-sm font-black uppercase text-navy">Physiological Science</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Custom periodization splits and macronutrient distribution dynamically calibrated to Mifflin-St Jeor metrics.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
