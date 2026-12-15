"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, Search, X } from "lucide-react";
import { MODULES, Module } from "@/lib/modules";
import { AnatomyMap } from "@/components/AnatomyMap";
import { MotivationQuoteBanner } from "@/components/MotivationQuoteBanner";
import { loadFavorites, toggleFavoriteSlug } from "@/lib/storage";

const CATEGORIES = ["All", "Chest", "Biceps", "Triceps", "Shoulders", "Back", "Legs", "Core", "Cardio", "Yoga"];
const EQUIPMENT_TOGGLE = [
  { id: "All", label: "All Equipment" },
  { id: "without", label: "Without Equipment" },
  { id: "with", label: "With Equipment" },
];

export default function ModulesPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [equipmentMode, setEquipmentMode] = useState<"All" | "without" | "with">("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showAnatomy, setShowAnatomy] = useState(false);

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

  const getMatchedExercises = (m: Module) =>
    !q
      ? []
      : m.exercises.filter((ex) => {
          const text = `${ex.name} ${ex.target} ${ex.cue} ${ex.desc}`.toLowerCase();
          return tokens.every((t) => text.includes(t)) || text.includes(q);
        });

  const matchesSearchQuery = (m: Module) => {
    if (!q) return true;
    const modText = `${m.title} ${m.subtitle} ${m.category} ${m.exercises
      .map((ex) => `${ex.name} ${ex.target} ${ex.desc}`)
      .join(" ")}`.toLowerCase();
    return tokens.every((t) => modText.includes(t));
  };

  const matchesBaseFilters = (m: Module) => {
    const matchesEquip =
      equipmentMode === "All" ||
      (equipmentMode === "without" && m.equipment === "bodyweight") ||
      (equipmentMode === "with" && (m.equipment === "dumbbells" || m.equipment === "mixed"));
    const matchesLevel = selectedLevel === "All" || m.level === selectedLevel;
    const matchesFav = !onlyFavorites || favorites.includes(m.slug);
    return matchesEquip && matchesLevel && matchesFav;
  };

  const filtered = MODULES.filter((m) => {
    const matchesCat = selectedCategory === "All" || m.category === selectedCategory;
    return matchesCat && matchesBaseFilters(m) && matchesSearchQuery(m);
  });

  // Related modules: other-category matches for the search query (or same-category siblings when browsing)
  const relatedModules = q
    ? MODULES.filter((m) => {
        const alreadyShown = filtered.some((f) => f.slug === m.slug);
        if (alreadyShown || !matchesBaseFilters(m)) return false;
        // Match full query OR any meaningful token (>=3 chars) in title/exercises
        if (matchesSearchQuery(m)) return true;
        return tokens.some(
          (t) =>
            t.length >= 3 &&
            (`${m.title} ${m.category}`.toLowerCase().includes(t) ||
              m.exercises.some((ex) => ex.name.toLowerCase().includes(t)))
        );
      }).slice(0, 6)
    : [];

  return (
    <div className="pt-14 sm:pt-16 min-h-screen bg-slate-50 text-navy">
      {/* Light Clean Minimal Header */}
      <div className="bg-white border-b border-slate-200 py-6 sm:py-10 px-4 sm:px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider">
                {MODULES.length} Specialized Protocols &bull; {MODULES.length * 10} Drills
              </span>
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">&bull; Live Cadence Engine</span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-navy">
              Training Modules
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Structured movement protocols with live SVG cadence animations, work-rest countdown timers, and automated voice coaching cues.
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowAnatomy((s) => !s)}
              className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors shadow-sm ${
                showAnatomy
                  ? "bg-coral text-white border-coral"
                  : "bg-white text-navy border-slate-200 hover:border-navy"
              }`}
            >
              {showAnatomy ? "Hide Muscle Map" : "Muscle Map"}
            </button>
            <Link
              href="/yoga"
              className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border border-slate-200 bg-white text-navy text-[11px] sm:text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors shadow-sm"
            >
              Yoga Flows
            </Link>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      {showAnatomy && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
          <AnatomyMap
            compact
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => setSelectedCategory(cat)}
          />
        </div>
      )}
      <div className="bg-white border-b border-slate-200 sticky top-14 sm:top-16 z-30 px-4 sm:px-6 py-2.5 sm:py-3.5 shadow-sm">
        <div className="max-w-7xl mx-auto space-y-2.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {/* Equipment Toggle (Without Equipment vs With Equipment) */}
              <div className="inline-flex items-center bg-slate-100 p-1 rounded-full border border-slate-200">
                {EQUIPMENT_TOGGLE.map((eq) => (
                  <button
                    key={eq.id}
                    onClick={() => setEquipmentMode(eq.id as "All" | "without" | "with")}
                    className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all ${
                      equipmentMode === eq.id
                        ? "bg-navy text-white shadow-sm"
                        : "text-slate-600 hover:text-navy"
                    }`}
                  >
                    {eq.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOnlyFavorites((f) => !f)}
                className={`px-3 py-1.5 rounded-full border text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                  onlyFavorites
                    ? "bg-coral text-white border-coral"
                    : "bg-white text-navy border-slate-200 hover:border-navy"
                }`}
              >
                <Heart size={12} fill={onlyFavorites ? "white" : "none"} />
                <span>Saved ({favorites.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder='Search "bicycle", "pushup", "cardio"...'
                  className="w-full pl-8 pr-8 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-xs text-navy focus:outline-none focus:border-navy"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear module search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <span className="text-[11px] font-semibold text-slate-500 flex-shrink-0">
                {filtered.length} Shown
              </span>
              {(selectedCategory !== "All" || equipmentMode !== "All" || selectedLevel !== "All" || searchQuery || onlyFavorites) && (
                <button
                  onClick={() => {
                    setSelectedCategory("All");
                    setEquipmentMode("All");
                    setSelectedLevel("All");
                    setSearchQuery("");
                    setOnlyFavorites(false);
                  }}
                  className="underline text-navy font-bold text-xs flex-shrink-0"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 flex-wrap w-full">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors ${
                  selectedCategory === cat
                    ? "bg-coral text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modules List Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-12 sm:py-10 space-y-6">
        <MotivationQuoteBanner seed="modules-index" />
        {filtered.length === 0 ? (
          <div className="bg-white p-10 sm:p-16 rounded-2xl border border-slate-200 text-center space-y-4">
            <h3 className="text-lg font-black uppercase text-navy">No Modules Found</h3>
            <p className="text-xs text-slate-500">Try adjusting your filters above.</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setEquipmentMode("All");
                setSelectedLevel("All");
              }}
              className="px-6 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filtered.map((m) => (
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
                      {m.category}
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
                        aria-label={favorites.includes(m.slug) ? "Remove from saved" : "Save workout"}
                      >
                        <Heart size={13} fill={favorites.includes(m.slug) ? "white" : "none"} />
                      </button>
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

                    {/* Preview matched exercises when searching, otherwise first 3 movements */}
                    <div className="pt-3 space-y-1.5">
                      {(() => {
                        const matchedEx = getMatchedExercises(m);
                        const previewList = matchedEx.length > 0 ? matchedEx.slice(0, 3) : m.exercises.slice(0, 3);
                        return previewList.map((ex, i) => (
                          <div key={ex.id} className="text-xs text-slate-700 flex items-center justify-between gap-2">
                            <span className={`font-semibold truncate ${matchedEx.length > 0 ? "text-coral-dark" : ""}`}>
                              {matchedEx.length > 0 ? "• " : `${i + 1}. `}{ex.name}
                            </span>
                            <span className="text-slate-400 font-mono text-[11px] shrink-0">{ex.reps}</span>
                          </div>
                        ));
                      })()}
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

        {/* Related Modules matching search across other categories */}
        {relatedModules.length > 0 && (
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
                  Related Modules
                </h3>
                <p className="text-xs text-slate-500">
                  Other categories containing exercises matching &ldquo;{searchQuery.trim()}&rdquo;
                </p>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-500">
                {relatedModules.length} Related
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {relatedModules.map((m) => {
                const matchedEx = getMatchedExercises(m);
                const previewList = matchedEx.length > 0 ? matchedEx.slice(0, 2) : m.exercises.slice(0, 2);
                return (
                  <div
                    key={m.slug}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-sm hover:border-navy transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-coral/10 text-coral-dark text-[10px] font-bold uppercase tracking-wider">
                          {m.category}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {m.durationMins}m &bull; {m.calories} kcal
                        </span>
                      </div>
                      <h4 className="text-base font-black uppercase text-navy">{m.title}</h4>
                      <div className="space-y-1 pt-1">
                        {previewList.map((ex) => (
                          <div key={ex.id} className="text-xs text-slate-700 flex items-center justify-between gap-2">
                            <span className="font-semibold text-coral-dark truncate">&bull; {ex.name}</span>
                            <span className="text-slate-400 font-mono text-[11px] shrink-0">{ex.reps}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Link
                      href={`/modules/${m.slug}`}
                      className="block w-full py-2.5 text-center rounded-xl bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors"
                    >
                      Launch Routine
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
