import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yoga & Mobility",
  description: "Guided yoga flows, spine decompression, hip mobility routines, and Pranayama breathwork sanctuary.",
};

export default function YogaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
