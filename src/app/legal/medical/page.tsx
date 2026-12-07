import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Medical Disclaimer",
  description: "Important health and safety disclaimer for Strivexis exercise and nutrition protocols.",
};

export default function MedicalPage() {
  return (
    <div className="pt-14 sm:pt-16 min-h-screen bg-slate-50 text-navy pb-24 md:pb-16">
      <div className="bg-white border-b border-slate-200 py-8 sm:py-12 px-4 sm:px-6 shadow-sm">
        <div className="max-w-4xl mx-auto space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-navy transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-coral/15 text-coral-dark text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle size={12} />
              Health &amp; Safety Notice
            </span>
            <span className="text-[11px] font-mono text-slate-400">Updated Dec 2026</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-navy">
            Medical Disclaimer
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Please read this safety notice carefully before beginning any training protocol, yoga sequence, breathwork session, or nutrition plan on Strivexis.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            1. Not Medical Advice
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            The workouts, cadence timers, AI form feedback, breathwork guides, and nutritional calculations on Strivexis are provided solely for informational and fitness education purposes. They do not constitute medical advice, diagnosis, physical therapy, or clinical treatment.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            2. Consult a Healthcare Professional
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Always consult a qualified physician before starting any new exercise or nutrition program—especially if you have a history of cardiovascular disease, hypertension, diabetes, joint or spinal injury, respiratory conditions, are pregnant, or are recovering from surgery.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            3. Warning Signs to Stop Immediately
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Stop exercising immediately and seek medical attention if you experience chest pain or pressure, sudden dizziness, faintness, irregular heartbeat, severe shortness of breath, numbness, or sharp joint/spinal pain. Never force range of motion or push through acute pain to hit a timer or rep target.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            4. Nutrition Safety &amp; Eating Disorder Support
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Strivexis enforces minimum daily caloric floors in its Adaptive Coach and provides an optional <strong>ED Safe Mode</strong> on the Nutrition page to blur calorie numbers. If you are experiencing disordered eating or distress around food or body image, please reach out to a healthcare provider or confidential support line (US: Call/Text 988; UK: Beat Eating Disorders 0808 801 0677).
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-bold uppercase tracking-wider">
          <Link href="/legal/privacy" className="text-navy hover:text-coral transition-colors">
            Read Privacy Policy &rarr;
          </Link>
          <Link href="/legal/terms" className="text-navy hover:text-coral transition-colors">
            Read Terms of Service &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
