import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#121417",
        muted: "#6B7280",
        panel: "#FFFFFF",
        canvas: "#F5F7FA",
        line: "#E5E7EB",
        brand: "#2563EB",
        mint: "#10B981",
        amber: "#F59E0B",
        coral: "#F97316"
      },
      boxShadow: {
        soft: "0 16px 45px rgba(18, 20, 23, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
