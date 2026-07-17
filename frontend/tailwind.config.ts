import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: "#0F1522",
          raised: "#161D2E",
          line: "#293349",
        },
        paper: {
          DEFAULT: "#F4F5F7",
          raised: "#FFFFFF",
          line: "#DCE0E8",
        },
        ink: {
          DEFAULT: "#E9ECF4",
          dim: "#8B93A7",
          strong: "#FFFFFF",
        },
        signal: {
          gold: "#F2A93B",
          teal: "#3FCFA6",
          rust: "#E1613D",
          violet: "#8B7CF6",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        scanlines:
          "repeating-linear-gradient(180deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 3px)",
      },
      keyframes: {
        sweep: {
          "0%": { transform: "rotate(-90deg)" },
          "100%": { transform: "rotate(var(--needle-angle))" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        sweep: "sweep 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        rise: "rise 0.5s ease-out forwards",
        pulseDot: "pulseDot 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
