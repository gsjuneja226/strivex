import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";

export const metadata: Metadata = {
  title: "Strivexis | Performance Training & Workout Modules",
  description:
    "Structured workout modules with live movement cadence, interval timers, hands-free voice guidance, and weekly schedule planner.",
  keywords: ["fitness", "workout", "strength", "mobility", "nutrition", "training modules"],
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
    <html lang="en">
      <body className="min-h-screen flex flex-col justify-between">
        <Navbar />
        <main className="flex-1 pb-16 md:pb-0">{children}</main>
        <Footer />
        <MobileNav />
      </body>
    </html>
  );
}
