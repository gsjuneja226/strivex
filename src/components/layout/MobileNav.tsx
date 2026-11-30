"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Wind, Dumbbell, Apple, Calendar } from "lucide-react";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 border-t border-slate-200 backdrop-blur-md px-2 py-1.5 flex items-center justify-around shadow-lg">
      <Link
        href="/"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/" ? "text-navy font-black" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Home size={18} className={pathname === "/" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Home</span>
      </Link>

      <Link
        href="/yoga"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/yoga" ? "text-navy font-black" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Wind size={18} className={pathname === "/yoga" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Yoga</span>
      </Link>

      {/* Center Action Button (Brand Coral -> All Modules) */}
      <Link
        href="/modules"
        className="w-11 h-11 -mt-4 rounded-full bg-coral text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform hover:bg-coral-dark"
        aria-label="Training modules"
      >
        <Dumbbell size={19} className="stroke-[2.5]" />
      </Link>

      <Link
        href="/nutrition"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/nutrition" ? "text-navy font-black" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Apple size={18} className={pathname === "/nutrition" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Fuel</span>
      </Link>

      <Link
        href="/scheduler"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold uppercase tracking-wider ${
          pathname === "/scheduler" ? "text-navy font-black" : "text-slate-400 hover:text-navy"
        }`}
      >
        <Calendar size={18} className={pathname === "/scheduler" ? "stroke-[2.5]" : "stroke-2"} />
        <span>Plan</span>
      </Link>
    </nav>
  );
}
