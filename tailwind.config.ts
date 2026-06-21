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
        soft: "0 18px 55px rgb(var(--shadow-soft) / 0.09)",
        lift: "0 22px 70px rgb(var(--shadow-soft) / 0.14)"
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.2, 0.8, 0.2, 1)"
      },
      animation: {
        shimmer: "shimmer 1.8s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
