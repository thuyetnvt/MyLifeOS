import type { Config } from "tailwindcss";

const withOpacity = (variableName: string) => `rgb(var(${variableName}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: withOpacity("--color-ink"),
        muted: withOpacity("--color-muted"),
        panel: withOpacity("--color-panel"),
        canvas: withOpacity("--color-canvas"),
        line: withOpacity("--color-line"),
        brand: "#2563EB",
        mint: "#10B981",
        amber: "#F59E0B",
        coral: "#F97316"
      },
      boxShadow: {
        soft: "0 16px 45px rgb(var(--shadow-soft) / 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
