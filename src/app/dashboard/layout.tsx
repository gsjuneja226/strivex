import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Performance Dashboard",
  description: "Track your daily workout checklist, body weight progress, personal bests, muscle recovery heatmap, and nutrition.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
