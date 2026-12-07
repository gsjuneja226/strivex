import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service governing use of Strivexis workout protocols, scheduler, and nutrition tools.",
};

export default function TermsPage() {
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
              <FileText size={12} className="text-coral" />
              Platform Usage Terms
            </span>
            <span className="text-[11px] font-mono text-slate-400">Updated Dec 2026</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-navy">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            By accessing or using Strivexis, you agree to the following terms governing our training modules, calculators, and nutrition tools.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            1. Informational &amp; Educational Purpose
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            All workout protocols, Yoga flows, breathwork timers, macronutrient calculations (Mifflin-St Jeor estimates), and cultural meal plans provided on Strivexis are for general fitness and educational purposes only. Nothing on this platform constitutes medical, clinical, or dietetic advice.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            2. Assumption of Physical Risk
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Physical exercise—including calisthenics, resistance training, plyometrics, and breathwork—carries inherent risks of musculoskeletal injury or cardiovascular strain. You are solely responsible for assessing your own physical readiness, selecting appropriate weights/modifications, and stopping immediately if you feel pain or dizziness.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            3. AI Camera &amp; Estimator Accuracy
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            The AI Camera rep counter, Pantry Meal macronutrient estimates, and Adaptive Mesocycle Coach outputs are algorithmic approximations. Lighting, camera angle, clothing, and regional food preparation methods affect accuracy. Always verify nutritional labels if you have severe food allergies or strict medical dietary needs.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            4. Acceptable Use &amp; Intellectual Property
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            You may use Strivexis for personal, non-commercial training and share Challenge links or Workout Flex Cards with friends. You agree not to scrape, reverse-engineer, abuse API endpoints, or redistribute the platform&apos;s interface or proprietary branding without permission.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-navy">
            5. Limitation of Liability
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Strivexis is provided &ldquo;as is&rdquo; without warranties of any kind. To the fullest extent permitted by law, Strivexis and its creators shall not be liable for any direct, indirect, or consequential injury, loss, or damage arising from your use of the site.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-bold uppercase tracking-wider">
          <Link href="/legal/privacy" className="text-navy hover:text-coral transition-colors">
            Read Privacy Policy &rarr;
          </Link>
          <Link href="/legal/medical" className="text-navy hover:text-coral transition-colors">
            Read Medical Disclaimer &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
