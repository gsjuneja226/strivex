"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Wind, Dumbbell, Apple, Camera } from "lucide-react";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-center justify-around">
      <Link
        href="/dashboard"
        data-tour="/dashboard"
        className={`flex flex-col items-center gap-0.5 py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/dashboard" ? "text-navy font-black" : "text-slate-500 hover:text-navy"
        }`}
      >
        <Activity size={18} className={pathname === "/dashboard" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Stats</span>
      </Link>

      <Link
        href="/yoga"
        data-tour="/yoga"
        className={`flex flex-col items-center gap-0.5 py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/yoga" ? "text-navy font-black" : "text-slate-500 hover:text-navy"
        }`}
      >
        <Wind size={18} className={pathname === "/yoga" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Yoga</span>
      </Link>

      {/* Center Action Button (Brand Coral -> All Workouts) */}
      <Link
        href="/modules"
        data-tour="/modules"
        className="w-11 h-11 -mt-4 rounded-full bg-coral-dark text-white flex items-center justify-center border-2 border-white active:scale-95 transition-transform hover:bg-navy"
        aria-label="Workouts"
      >
        <Dumbbell size={19} className="stroke-[2.5]" />
      </Link>

      <Link
        href="/nutrition"
        data-tour="/nutrition"
        className={`flex flex-col items-center gap-0.5 py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/nutrition" ? "text-navy font-black" : "text-slate-500 hover:text-navy"
        }`}
      >
        <Apple size={18} className={pathname === "/nutrition" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Food</span>
      </Link>

      <Link
        href="/lab"
        data-tour="/lab"
        className={`flex flex-col items-center gap-0.5 py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/lab" ? "text-navy font-black" : "text-slate-500 hover:text-navy"
        }`}
      >
        <Camera size={18} className={pathname === "/lab" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Lab</span>
      </Link>
    </nav>
  );
}
