/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0D2951",
          dark: "#071A34",
          light: "#1A3E72",
          subtle: "#F0F4F8",
        },
        coral: {
          DEFAULT: "#FE9C5F",
          dark: "#E27B3D",
          light: "#FFF3EB",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-space-grotesk)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        serif: [
          "var(--font-instrument-serif)",
          "Georgia",
          "serif",
        ],
      },
    },
  },
  plugins: [],
};
