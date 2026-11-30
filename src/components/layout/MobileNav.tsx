"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Dumbbell, Plus, Calendar, Activity } from "lucide-react";

export function MobileNav() {
  const pathname = usePathname();

  const tabs = [
    { label: "Home", href: "/", icon: Home },
    { label: "Train", href: "/modules", icon: Dumbbell },
    { label: "Plan", href: "/scheduler", isCenter: true, icon: Plus },
    { label: "Stats", href: "/dashboard", icon: Activity },
    { label: "Schedule", href: "/scheduler", icon: Calendar },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 border-t border-slate-200 backdrop-blur-md px-4 py-2 flex items-center justify-around shadow-lg">
      <Link
        href="/"
        className={`flex flex-col items-center gap-1 py-1 px-3 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/" ? "text-navy font-black" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Home size={19} className={pathname === "/" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Home</span>
      </Link>

      <Link
        href="/modules"
        className={`flex flex-col items-center gap-1 py-1 px-3 text-[10px] font-bold uppercase tracking-wider ${
          pathname.startsWith("/modules") ? "text-navy font-black" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Dumbbell size={19} className={pathname.startsWith("/modules") ? "stroke-[2.5]" : "stroke-2"} />
        <span>Train</span>
      </Link>

      {/* Center Action Button (Matching Image 1 & 3) */}
      <Link
        href="/modules"
        className="w-12 h-12 -mt-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform hover:bg-emerald-600"
        aria-label="Start workout"
      >
        <Plus size={22} className="stroke-[3]" />
      </Link>

      <Link
        href="/dashboard"
        className={`flex flex-col items-center gap-1 py-1 px-3 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/dashboard" ? "text-navy font-black" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Activity size={19} className={pathname === "/dashboard" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Stats</span>
      </Link>

      <Link
        href="/scheduler"
        className={`flex flex-col items-center gap-1 py-1 px-3 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/scheduler" ? "text-navy font-black" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Calendar size={19} className={pathname === "/scheduler" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Plan</span>
      </Link>
    </nav>
  );
}
