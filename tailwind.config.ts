import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#0a0e1a",
          surface: "#111827",
          accent: "#f97316",
          text: "#e5e7eb",
          muted: "#9ca3af",
        },
      },
    },
  },
  plugins: [],
};

export default config;
