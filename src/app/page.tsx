"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Flame } from "lucide-react";
import { MODULES } from "@/lib/modules";
import { AnatomyMap } from "@/components/AnatomyMap";
import { AnimatedHomeExperience } from "@/components/AnimatedHomeExperience";

// Curated 3 featured protocols across categories for the homepage preview
const FEATURED_MODULE_SLUGS = [
  "chest-bodyweight-sculpt",
  "biceps-peak-hypertrophy",
  "back-lat-width-pulldown",
];

const PRINCIPLES = [
  {
    num: "01",
    title: "Timed Cadence",
    desc: "Every drill incorporates exact work & rest timers calibrated for optimal muscular mechanical tension.",
    accent: "bg-navy",
  },
  {
    num: "02",
    title: "Voice Guidance",
    desc: "Hands-free voice coaching via Web Speech API delivers real-time set cues and rest intervals directly to you.",
    accent: "bg-coral",
  },
  {
    num: "03",
    title: "Zero Barrier",
    desc: "Bodyweight calisthenics protocols require zero gym equipment, while weighted modules utilize simple dumbbells.",
    accent: "bg-navy",
  },
  {
    num: "04",
    title: "Physiological Science",
    desc: "Custom periodization splits and macronutrient distribution dynamically calibrated to Mifflin-St Jeor metrics.",
    accent: "bg-coral",
  },
];

export default function HomePage() {
  const featuredModules = MODULES.filter((m) =>
    FEATURED_MODULE_SLUGS.includes(m.slug)
  );
  const displayModules = (
    featuredModules.length >= 3 ? featuredModules : MODULES
  ).slice(0, 3);

  return (
    <div className="pt-14 sm:pt-16 bg-white text-navy min-h-screen pb-8 sm:pb-16">
      {/* =====================================================
          1. FULL-SCREEN 182-FRAME ANIMATED SCROLL STORY HERO
         ===================================================== */}
      <AnimatedHomeExperience />

      {/* =====================================================
          2. FEATURED TRAINING PROTOCOLS (SCROLL-ANIMATED)
         ===================================================== */}
      <section className="py-12 sm:py-16 lg:py-20 bg-slate-50 border-b border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  Curated Disciplines
                </span>
                <span className="px-2 py-0.5 rounded-full bg-navy/5 text-navy text-[10px] font-mono font-bold">
                  {MODULES.length} Modules Available
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-navy">
                <span className="font-serif italic font-normal text-coral-dark lowercase mr-2">
                  Structured
                </span>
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
          </motion.div>

          {/* Featured Protocols Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayModules.map((mod, idx) => (
              <motion.div
                key={mod.slug}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6 }}
                className="h-full"
              >
                <Link
                  href={`/modules/${mod.slug}`}
                  className="group bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-navy hover:shadow-xl transition-all duration-200 flex flex-col shadow-sm h-full"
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
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          3. INTERACTIVE ANATOMICAL MUSCLE EXPLORER
         ===================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-navy">
                <span className="font-serif italic font-normal text-coral-dark lowercase mr-2">
                  Target
                </span>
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
      </motion.section>

      {/* =====================================================
          4. FOUR FOUNDATIONAL PILLARS (SCROLL-ANIMATED)
         ===================================================== */}
      <section className="py-16 sm:py-20 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto space-y-2"
          >
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              The Architecture
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-navy">
              Four Principles of Strivexis
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRINCIPLES.map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -5 }}
                className="p-6 rounded-3xl border border-slate-200 bg-slate-50/50 hover:shadow-lg transition-shadow space-y-3"
              >
                <div
                  className={`w-10 h-10 rounded-2xl ${item.accent} text-white flex items-center justify-center font-black text-sm`}
                >
                  {item.num}
                </div>
                <h3 className="text-sm font-black uppercase text-navy">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
