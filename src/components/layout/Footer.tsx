import React from "react";
import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="bg-navy-dark text-slate-400 py-10 sm:py-14 px-4 sm:px-6 pb-24 md:pb-14 border-t border-navy">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 mb-8 sm:mb-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Image
                src="/logo-symbol.png"
                alt="Strivexis Logo"
                width={40}
                height={32}
                className="w-auto h-9 object-contain brightness-150"
              />
              <span className="text-white font-black text-xl tracking-tight uppercase">
                Strivexis
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Evidence-based workout protocols, live cadence pacing, and automated weekly schedule calibration.
            </p>
          </div>

          {/* Training */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Training</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/modules" className="hover:text-white transition-colors">All Modules</Link></li>
              <li><Link href="/yoga" className="hover:text-white transition-colors">Yoga &amp; Mobility</Link></li>
              <li><Link href="/modules/chest-bodyweight-sculpt" className="hover:text-white transition-colors">Chest Protocol</Link></li>
              <li><Link href="/modules/biceps-peak-hypertrophy" className="hover:text-white transition-colors">Biceps Protocol</Link></li>
              <li><Link href="/modules/full-body-metabolic-ignition" className="hover:text-white transition-colors">Conditioning Intervals</Link></li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Telemetry Dashboard</Link></li>
              <li><Link href="/scheduler" className="hover:text-white transition-colors">Periodization Scheduler</Link></li>
              <li><Link href="/nutrition" className="hover:text-white transition-colors">Macronutrient Tracker</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Legal</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/legal/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/legal/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/legal/medical" className="hover:text-white transition-colors">Medical Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-navy/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; 2026 Strivexis. All rights reserved.</p>
          <p>Informational physical conditioning protocols. Consult a physician before beginning any exercise regimen.</p>
        </div>
      </div>
    </footer>
  );
}
