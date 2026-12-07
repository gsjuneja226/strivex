import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Plan & Scheduler",
  description: "Build a customized weekly training split tailored to your body metrics, fitness goal, equipment, and schedule.",
};

export default function SchedulerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
