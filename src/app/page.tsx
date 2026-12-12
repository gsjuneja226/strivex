"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Play,
  ArrowRight,
  Clock,
  Flame,
  Heart,
  Dumbbell,
  Wind,
  Apple,
  Activity,
} from "lucide-react";
import { MODULES } from "@/lib/modules";
import { AnatomyMap } from "@/components/AnatomyMap";
import { loadFavorites } from "@/lib/storage";

// Curated 3 featured protocols across categories for the homepage preview
const FEATURED_MODULE_SLUGS = [
  "chest-bodyweight-sculpt",
  "biceps-peak-hypertrophy",
  "back-lat-width-pulldown",
];

export default function HomePage() {
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);

  useEffect(() => {
    setFavoriteSlugs(loadFavorites());
  }, []);

  const featuredModules = MODULES.filter((m) => FEATURED_MODULE_SLUGS.includes(m.slug));
  const displayModules = (featuredModules.length >= 3 ? featuredModules : MODULES).slice(0, 3);
  const savedFavoriteModules = MODULES.filter((m) => favoriteSlugs.includes(m.slug)).slice(0, 3);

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
              {MODULES.length} guided home and gym workouts with live timers, voice coaching, AI Camera rep counting, and everyday meal tracking.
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
                href="/yoga"
                className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full border border-navy bg-white text-navy text-xs font-bold uppercase tracking-wider hover:bg-navy hover:text-white transition-colors"
              >
                <span>Yoga &amp; Mobility</span>
                <ArrowRight size={13} />
              </Link>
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

      {/* =====================================================
          1.2 QUICK-ACCESS EVERYDAY HUB (4 CLEAR DESTINATIONS)
         ===================================================== */}
      <section className="py-6 sm:py-8 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Link
            href="/modules"
            className="group p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:border-navy hover:bg-white transition-all flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-navy text-white flex items-center justify-center shrink-0">
              <Dumbbell size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black uppercase text-navy group-hover:text-coral-dark transition-colors">
                Workouts
              </div>
              <div className="text-[11px] text-slate-500 truncate">{MODULES.length} guided routines</div>
            </div>
          </Link>

          <Link
            href="/yoga"
            className="group p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:border-navy hover:bg-white transition-all flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-coral/15 text-coral-dark flex items-center justify-center shrink-0">
              <Wind size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black uppercase text-navy group-hover:text-coral-dark transition-colors">
                Yoga &amp; Breath
              </div>
              <div className="text-[11px] text-slate-500 truncate">Stretch &amp; calm focus</div>
            </div>
          </Link>

          <Link
            href="/nutrition"
            className="group p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:border-navy hover:bg-white transition-all flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center shrink-0">
              <Apple size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black uppercase text-navy group-hover:text-coral-dark transition-colors">
                Food &amp; Fridge
              </div>
              <div className="text-[11px] text-slate-500 truncate">Meals &amp; grocery list</div>
            </div>
          </Link>

          <Link
            href="/dashboard"
            className="group p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:border-navy hover:bg-white transition-all flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-700 flex items-center justify-center shrink-0">
              <Activity size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black uppercase text-navy group-hover:text-coral-dark transition-colors">
                My Progress
              </div>
              <div className="text-[11px] text-slate-500 truncate">Streaks, weight &amp; PRs</div>
            </div>
          </Link>
        </div>
      </section>

      {/* 
        ==================================================
        2. FEATURED TRAINING PROTOCOLS (3 CURATED ON HOME)
        ==================================================
      */}
      <section className="py-10 sm:py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {savedFavoriteModules.length > 0 && (
            <div className="mb-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-navy inline-flex items-center gap-1.5">
                  <Heart size={13} className="text-coral" fill="currentColor" />
                  Your Saved Favorites
                </span>
                <Link
                  href="/modules"
                  className="text-[11px] font-bold uppercase tracking-wider text-coral-dark hover:underline"
                >
                  Manage Favorites &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {savedFavoriteModules.map((fav) => (
                  <Link
                    key={fav.slug}
                    href={`/modules/${fav.slug}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 hover:bg-navy hover:text-white border border-slate-200 transition-colors group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black uppercase truncate">{fav.title}</div>
                      <div className="text-[10px] opacity-70">
                        {fav.durationMins} min &bull; {fav.category}
                      </div>
                    </div>
                    <Play size={13} className="text-coral shrink-0" fill="currentColor" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-10">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  Curated Disciplines
                </span>
                <span className="px-2 py-0.5 rounded-full bg-navy/5 text-navy text-[10px] font-mono font-bold">
                  {MODULES.length} Workouts Available
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-navy">
                <span className="font-serif italic font-normal text-coral-dark lowercase mr-2">Structured</span>
                Training Protocols
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-lg">
                Step-by-step exercises with live form visuals, work-rest countdown timers, AI Camera tracking, and voice cues.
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
              <h3 className="text-sm font-black uppercase text-navy">Guided Timers</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every exercise includes clear work &amp; rest timers, audio chimes, and easy Make Easier / Swap options.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-coral text-white flex items-center justify-center font-black text-sm">
                02
              </div>
              <h3 className="text-sm font-black uppercase text-navy">Voice Coaching</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clear spoken cues call out each exercise, posture tip, and rest countdown so you can train hands-free.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-navy text-white flex items-center justify-center font-black text-sm">
                03
              </div>
              <h3 className="text-sm font-black uppercase text-navy">Home or Gym</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Train anywhere with zero-equipment bodyweight routines or dumbbell and gym workouts.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-coral text-white flex items-center justify-center font-black text-sm">
                04
              </div>
              <h3 className="text-sm font-black uppercase text-navy">AI Camera Form Check</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Private in-browser camera tracking counts reps accurately and keeps your workout timer synced to your posture.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
