import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Strivexis handles local-first storage, AI camera pose estimation, and browser privacy.",
};

export default function PrivacyPage() {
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
            <span className="px-2.5 py-1 rounded-full bg-navy/5 text-navy text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-coral" />
              Legal &amp; Data Protection
            </span>
            <span className="text-[11px] font-mono text-slate-400">Updated Dec 2026</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-navy">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Strivexis is built with a local-first architecture. Your biometric metrics, meal logs, and camera pose frames stay on your device.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            1. Local-First Storage &amp; Personal Metrics
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            When you enter your athlete name, height, weight, age, sex, training goals, personal records (PRs), water intake, or meal logs in Strivexis, that information is stored locally inside your browser&apos;s <code className="px-1.5 py-0.5 rounded bg-slate-100 text-navy font-mono text-[11px]">localStorage</code>. We do not maintain user accounts, sell personal data, or transmit your profile to third-party ad networks.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            2. AI Camera &amp; Webcam Pose Processing
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            The <strong>AI Camera</strong> rep counter uses MediaPipe Pose Landmarker running 100% locally inside your browser. Live video frames from your camera are analyzed in-memory to compute joint angles and draw skeleton overlays—no video, images, or biometric facial/body landmarks are ever uploaded, recorded, or stored on external servers.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            3. Voice Guidance &amp; Microphone Commands
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Audio coaching cues and optional hands-free <strong>Voice Cmd</strong> controls rely on your browser&apos;s built-in Web Speech API (<code className="px-1.5 py-0.5 rounded bg-slate-100 text-navy font-mono text-[11px]">speechSynthesis</code> and <code className="px-1.5 py-0.5 rounded bg-slate-100 text-navy font-mono text-[11px]">SpeechRecognition</code>). Microphone access is only requested if you explicitly activate Voice Cmd and can be revoked at any time from your browser settings.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            4. Adaptive Coach &amp; Nutrition Endpoints
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Requests sent to our Adaptive Coach (<code className="px-1.5 py-0.5 rounded bg-slate-100 text-navy font-mono text-[11px]">/api/coach</code>) or Meal Scanner (<code className="px-1.5 py-0.5 rounded bg-slate-100 text-navy font-mono text-[11px]">/api/nutrition/scan</code>) are processed transiently to compute training splits or macronutrient estimates and are not persisted in any database.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            5. Your Controls &amp; Data Deletion
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            You have full control over your data. Clearing your browser&apos;s site data or local storage for Strivexis immediately and permanently deletes all stored schedules, workout history, PRs, and nutrition logs.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-bold uppercase tracking-wider">
          <Link href="/legal/terms" className="text-navy hover:text-coral transition-colors">
            Read Terms of Service &rarr;
          </Link>
          <Link href="/legal/medical" className="text-navy hover:text-coral transition-colors">
            Read Medical Disclaimer &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
