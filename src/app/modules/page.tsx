"use client";
import React, { useState } from "react";
import Link from "next/link";
import { MODULES, Module } from "@/lib/modules";

const CATEGORIES = ["All", "Chest", "Biceps", "Triceps", "Shoulders", "Back", "Legs", "Core", "Conditioning", "Mobility"];
const EQUIPMENT = ["All", "bodyweight", "dumbbells", "mixed"];
const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];

export default function ModulesPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedEquipment, setSelectedEquipment] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");

  const filtered = MODULES.filter(
    (m) =>
      (selectedCategory === "All" || m.category === selectedCategory) &&
      (selectedEquipment === "All" || m.equipment === selectedEquipment) &&
      (selectedLevel === "All" || m.level === selectedLevel)
  );

  return (
    <div className="pt-16 min-h-screen bg-slate-50 text-navy">
      {/* Light Clean Minimal Header */}
      <div className="bg-white border-b border-slate-200 py-10 sm:py-12 px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider">
                Evidence-Based Protocols &bull; 34 Specialized Protocols &bull; 340 Drills
              </span>
              <span className="text-xs font-mono text-slate-400">&bull; Live Cadence Engine</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-navy">
              Training Modules
            </h1>
            <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
              34 structured movement protocols with live SVG cadence animations, work-rest countdown timers, and automated voice coaching cues.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/scheduler"
              className="px-5 py-2.5 rounded-full border border-slate-200 bg-white text-navy text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors shadow-sm"
            >
              Configure Split
            </Link>
            <Link
              href="/modules/chest-bodyweight-sculpt"
              className="px-6 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors shadow-sm"
            >
              Start Session
            </Link>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Filter:
            </span>

            {/* Category Filter */}
            <div className="flex items-center gap-1 overflow-x-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                    selectedCategory === cat
                      ? "bg-navy text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
            <span>Showing {filtered.length} Modules</span>
            {(selectedCategory !== "All" || selectedEquipment !== "All" || selectedLevel !== "All") && (
              <button
                onClick={() => {
                  setSelectedCategory("All");
                  setSelectedEquipment("All");
                  setSelectedLevel("All");
                }}
                className="underline text-navy font-bold"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modules List Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {filtered.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center space-y-4">
            <h3 className="text-lg font-black uppercase text-navy">No Modules Found</h3>
            <p className="text-xs text-slate-500">Try adjusting your filters above.</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSelectedEquipment("All");
                setSelectedLevel("All");
              }}
              className="px-6 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((m) => (
              <div
                key={m.slug}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between shadow-sm hover:border-navy transition-colors"
              >
                <div>
                  <div className="relative h-56 bg-slate-100 overflow-hidden">
                    <img
                      src={m.img}
                      alt={m.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-navy text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                      {m.category}
                    </div>
                    <div className="absolute top-3 right-3 bg-white text-navy text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded border border-slate-200">
                      {m.level}
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="text-xs text-slate-500 font-semibold">{m.subtitle}</div>
                    <h2 className="text-xl font-black text-navy uppercase tracking-tight">
                      {m.title}
                    </h2>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-bold">
                      <span>{m.durationMins} Minutes</span>
                      <span>{m.calories} kcal</span>
                      <span>{m.exercises.length} Exercises</span>
                    </div>

                    {/* Preview first 3 movements */}
                    <div className="pt-3 space-y-1.5">
                      {m.exercises.slice(0, 3).map((ex, i) => (
                        <div key={ex.id} className="text-xs text-slate-700 flex items-center justify-between">
                          <span className="font-semibold">{i + 1}. {ex.name}</span>
                          <span className="text-slate-400 font-mono text-[11px]">{ex.reps}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <Link
                    href={`/modules/${m.slug}`}
                    className="block w-full py-3 text-center rounded-xl bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors"
                  >
                    Launch Routine
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
