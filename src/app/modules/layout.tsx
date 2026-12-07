import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Workout Modules",
  description: "Browse 39+ guided strength, hypertrophy, conditioning, and mobility workout modules with live timers and voice coaching.",
};

export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
