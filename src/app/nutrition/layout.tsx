import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nutrition & Pantry Meal Generator",
  description: "Generate high-protein meals from ingredients in your fridge, track macros, scan meals, and plan your daily nutrition.",
};

export default function NutritionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
