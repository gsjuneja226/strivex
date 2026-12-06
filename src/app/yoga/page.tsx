"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Play, Clock, Flame, Wind, Heart } from "lucide-react";
import { MODULES } from "@/lib/modules";
import { PranayamaSanctuary } from "@/components/PranayamaSanctuary";
import { loadFavorites, toggleFavoriteSlug } from "@/lib/storage";

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];

export default function YogaPage() {
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  const yogaModules = MODULES.filter(
    (m) =>
      m.category === "Yoga" &&
      (selectedLevel === "All" || m.level === selectedLevel)
  );

  return (
    <div className="pt-14 sm:pt-16 min-h-screen bg-slate-50 text-navy pb-20 md:pb-14">
      {/* Clean Light Header */}
      <div className="bg-white border-b border-slate-200 py-6 sm:py-10 px-4 sm:px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <Wind size={11} className="text-coral" />
                Mindful Flow &bull; Zero Equipment
              </span>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                &bull; Breath Synchronization &bull; Joint Release
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-navy">
              Yoga &amp; Mobility Flows
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Guided Vinyasa, hip decompression, and parasympathetic recovery sequences with timed breath holds and voice cues.
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/modules"
              className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border border-slate-200 bg-white text-navy text-[11px] sm:text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors shadow-sm"
            >
              All Exercises
            </Link>
            <Link
              href="/scheduler"
              className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-navy text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors shadow-sm"
            >
              Add to Plan
            </Link>
          </div>
        </div>
      </div>

      {/* Level Filter */}
      <div className="bg-white border-b border-slate-200 sticky top-14 sm:top-16 z-30 px-4 sm:px-6 py-2.5 sm:py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors ${
                  selectedLevel === lvl
                    ? "bg-navy text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono text-slate-500 flex-shrink-0">
            {yogaModules.length} Flows
          </span>
        </div>
      </div>

      {/* Yoga Modules Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
        <PranayamaSanctuary />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {yogaModules.map((m) => (
            <div
              key={m.slug}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between shadow-sm hover:border-navy transition-colors"
            >
              <div>
                <div className="relative h-44 sm:h-52 bg-slate-100 overflow-hidden">
                  <img
                    src={m.img}
                    alt={m.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-navy text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                    Yoga Flow
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <span className="bg-white text-navy text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded border border-slate-200">
                      {m.level}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFavorites(toggleFavoriteSlug(m.slug))}
                      className={`p-1.5 rounded-full border transition-colors shadow-sm ${
                        favorites.includes(m.slug)
                          ? "bg-coral text-white border-coral"
                          : "bg-white/95 text-navy border-slate-200 hover:border-coral"
                      }`}
                      aria-label={favorites.includes(m.slug) ? "Remove from saved" : "Save flow"}
                    >
                      <Heart size={13} fill={favorites.includes(m.slug) ? "white" : "none"} />
                    </button>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-2.5 sm:space-y-3">
                  <div className="text-[11px] sm:text-xs text-slate-500 font-semibold">{m.subtitle}</div>
                  <h2 className="text-lg sm:text-xl font-black text-navy uppercase tracking-tight">
                    {m.title}
                  </h2>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-bold">
                    <span className="flex items-center gap-1">
                      <Clock size={13} className="text-navy" />
                      {m.durationMins}m
                    </span>
                    <span className="flex items-center gap-1 text-coral">
                      <Flame size={13} />
                      {m.calories} kcal
                    </span>
                    <span>{m.exercises.length} Poses</span>
                  </div>

                  <div className="pt-2 space-y-1">
                    {m.exercises.slice(0, 3).map((ex, i) => (
                      <div key={ex.id} className="text-xs text-slate-700 flex items-center justify-between">
                        <span className="font-semibold truncate pr-2">{i + 1}. {ex.name}</span>
                        <span className="text-slate-400 font-mono text-[11px] flex-shrink-0">{ex.reps}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6 pt-0">
                <Link
                  href={`/modules/${m.slug}`}
                  className="w-full py-3 rounded-xl bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors flex items-center justify-center gap-1.5"
                >
                  <Play size={13} fill="white" />
                  <span>Start Yoga Flow</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
