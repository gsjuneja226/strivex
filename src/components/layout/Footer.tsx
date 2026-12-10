import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, Phone } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-dark text-slate-400 py-10 sm:py-14 px-4 sm:px-6 pb-24 md:pb-14 border-t border-navy">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 mb-8 sm:mb-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group no-underline">
              <Image
                src="/logo-symbol.png"
                alt="Strivexis Logo"
                width={40}
                height={32}
                className="w-auto h-9 object-contain brightness-150 transition-transform group-hover:scale-105"
              />
              <span className="text-white font-black text-xl tracking-tight uppercase">
                Strivexis
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Evidence-based workout protocols, live cadence pacing, and automated weekly schedule calibration.
            </p>
            <div className="space-y-1.5 pt-1 text-xs">
              <a
                href="mailto:support@strivexis.com"
                className="flex items-center gap-2 text-slate-300 hover:text-coral transition-colors"
              >
                <Mail size={13} className="text-coral shrink-0" />
                <span>support@strivexis.com</span>
              </a>
              <a
                href="tel:+18005550199"
                className="flex items-center gap-2 text-slate-300 hover:text-coral transition-colors"
              >
                <Phone size={13} className="text-coral shrink-0" />
                <span>+1 (800) 555-0199</span>
              </a>
            </div>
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
              <li><Link href="/dashboard" className="hover:text-white transition-colors">My Progress</Link></li>
              <li><Link href="/scheduler" className="hover:text-white transition-colors">Weekly Plan</Link></li>
              <li><Link href="/nutrition" className="hover:text-white transition-colors">Food &amp; Calories</Link></li>
              <li><Link href="/lab" className="hover:text-white transition-colors">AI Camera Lab</Link></li>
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

        <div className="pt-8 border-t border-navy/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 text-center sm:text-left">
          <p>&copy; {year} Strivexis. All rights reserved.</p>
          <p>Informational physical conditioning protocols. Consult a physician before beginning any exercise regimen.</p>
        </div>
      </div>
    </footer>
  );
}
