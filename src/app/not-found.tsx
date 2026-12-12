import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass, Dumbbell, Calendar, Activity } from "lucide-react";

export default function NotFound() {
  return (
    <div className="pt-20 sm:pt-24 pb-24 px-4 sm:px-6 min-h-[75vh] flex items-center justify-center bg-slate-50">
      <div className="max-w-xl w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 text-center shadow-sm space-y-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-navy/5 text-coral mx-auto">
          <Compass size={28} />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-black uppercase tracking-widest text-coral">
            404 &bull; Page Not Found
          </div>
          <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-navy">
            Route Off The Track
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            The training module or page you requested doesn&apos;t exist or may have moved. Jump back into your workout or explore all protocols below.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/modules"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-slate-200 bg-white text-navy text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors"
          >
            <Dumbbell size={14} />
            <span>Browse Modules</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-slate-100 text-left">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <Activity size={16} className="text-navy shrink-0" />
            <div>
              <div className="text-[11px] font-black uppercase text-navy">Dashboard</div>
              <div className="text-[10px] text-slate-500">Vitals &amp; progress</div>
            </div>
          </Link>
          <Link
            href="/nutrition"
            className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <Calendar size={16} className="text-coral shrink-0" />
            <div>
              <div className="text-[11px] font-black uppercase text-navy">Food &amp; Fridge</div>
              <div className="text-[10px] text-slate-500">Calories &amp; meals</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
