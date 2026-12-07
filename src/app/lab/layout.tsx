import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Training Lab & Telemetry",
  description: "Test live AI camera rep counting, biomechanics form tracking, and movement cadence diagnostics.",
};

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return children;
}
