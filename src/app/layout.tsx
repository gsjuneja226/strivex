import type { Metadata } from "next";
import { Space_Grotesk, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "Strivexis | Performance Training & Workout Modules",
    template: "%s | Strivexis",
  },
  description:
    "Structured workout modules with live movement cadence, interval timers, hands-free voice guidance, and weekly schedule planner.",
  keywords: ["fitness", "workout", "strength", "mobility", "nutrition", "training modules"],
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "Strivexis | Performance Training & Workout Modules",
    description: "Structured workout modules with live movement cadence and interval timers.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${instrumentSerif.variable} overflow-x-hidden`}>
      <body className="min-h-screen flex flex-col justify-between font-sans bg-grain overflow-x-hidden">
        <Navbar />
        <main className="flex-1 pb-16 md:pb-0 overflow-x-hidden">{children}</main>
        <Footer />
        <MobileNav />
      </body>
    </html>
  );
}
