"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, ArrowLeft } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Strivexis boundary error:", error);
  }, [error]);

  return (
    <div className="pt-20 sm:pt-24 pb-24 px-4 sm:px-6 min-h-[75vh] flex items-center justify-center bg-slate-50">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 text-center shadow-sm space-y-5">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-coral/10 text-coral-dark mx-auto">
          <AlertTriangle size={28} />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-black uppercase tracking-widest text-coral-dark">
            Something Went Wrong
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-navy">
            Unexpected Page Error
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Don&apos;t worry—your saved workouts, profile, and progress are safe in your browser. Try reloading this view or return home.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors"
          >
            <RotateCcw size={14} />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-slate-200 bg-white text-navy text-xs font-bold uppercase tracking-wider hover:border-navy transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
