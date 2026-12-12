"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Sparkles } from "lucide-react";
import { SiteTourModal } from "@/components/SiteTourModal";

const NAV = [
  { label: "Workouts", href: "/modules" },
  { label: "Yoga", href: "/yoga" },
  { label: "Form Lab", href: "/lab" },
  { label: "Progress", href: "/dashboard" },
  { label: "Food", href: "/nutrition" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
          scrolled
            ? "bg-white/95 border-b border-slate-200 backdrop-blur-sm"
            : "bg-white border-b border-slate-100"
        }`}
      >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        {/* Logo and Brand Title with Enlarged Cropped Symbol */}
        <Link
          href="/"
          className="flex items-center gap-2.5 sm:gap-3 no-underline group py-1"
        >
          <div className="relative flex items-center justify-center flex-shrink-0">
            <Image
              src="/logo-symbol.png"
              alt="Strivexis Symbol"
              width={48}
              height={40}
              priority
              className="h-8 sm:h-10 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </div>
          <span className="text-navy font-black text-lg sm:text-xl tracking-tight uppercase">
            Strivexis
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV.map((n) => {
            const active = pathname === n.href || (n.href !== "/" && pathname.startsWith(n.href + "/"));
            return (
              <Link
                key={n.href}
                href={n.href}
                data-tour={n.href}
                className={`text-xs font-bold uppercase tracking-wider transition-colors ${
                  active ? "text-navy border-b-2 border-coral pb-0.5" : "text-slate-600 hover:text-navy"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="px-3.5 py-2 rounded-full bg-coral/15 border border-coral/40 text-navy text-xs font-bold uppercase tracking-wider hover:bg-coral hover:text-white transition-colors inline-flex items-center gap-1.5"
          >
            <Sparkles size={12} className="text-coral-dark" />
            <span>Demo Tour</span>
          </button>
          <Link
            href="/modules"
            className="px-5 py-2.5 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-light transition-colors"
          >
            Start Workout
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg text-navy hover:bg-slate-100 transition-colors"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden bg-white border-b border-slate-200 px-5 py-4 space-y-2 shadow-lg">
          {NAV.map((n) => {
            const active = pathname === n.href || (n.href !== "/" && pathname.startsWith(n.href + "/"));
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={`block py-2.5 px-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-colors ${
                  active ? "bg-navy/5 text-navy" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setTourOpen(true);
            }}
            className="w-full py-2.5 rounded-full bg-coral/15 border border-coral/40 text-navy text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
          >
            <Sparkles size={13} className="text-coral-dark" />
            <span>Site Demo Tour</span>
          </button>
          <Link
            href="/modules"
            onClick={() => setOpen(false)}
            className="block text-center mt-2 py-3 rounded-full bg-navy text-white text-xs font-bold uppercase tracking-wider"
          >
            Start Workout
          </Link>
        </div>
      )}
      </header>
      <SiteTourModal open={tourOpen} onClose={() => setTourOpen(false)} />
    </>
  );
}
