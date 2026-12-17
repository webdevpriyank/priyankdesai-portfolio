import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#050508",
          900: "#0a0a12",
          800: "#12121d",
          700: "#1b1b29",
          600: "#26263a",
        },
        accent: {
          violet: "#8b5cf6",
          fuchsia: "#d946ef",
          cyan: "#22d3ee",
          emerald: "#34d399",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space)", "system-ui", "sans-serif"],
        creative: ["var(--font-unbounded)", "system-ui", "sans-serif"],
        signature: ["var(--font-caveat)", "cursive"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
        "radial-fade":
          "radial-gradient(circle at center, rgba(139,92,246,0.15), transparent 70%)",
      },
      backgroundSize: {
        grid: "40px 40px",
      },
      animation: {
        "spin-slow": "spin 14s linear infinite",
        "spin-slower": "spin 22s linear infinite reverse",
        float: "float 6s ease-in-out infinite",
        "float-delayed": "float 8s ease-in-out infinite 1.5s",
        blob: "blob 12s ease-in-out infinite",
        "fade-in-up": "fadeInUp 0.8s ease forwards",
        marquee: "marquee 30s linear infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "gradient-x": "gradientX 6s ease infinite",
        "pop-in": "popIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "code-drift": "codeDrift 18s ease-in-out infinite alternate",
        "code-drift-reverse": "codeDrift 24s ease-in-out infinite alternate-reverse",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-18px)" },
        },
        blob: {
          "0%, 100%": { transform: "translate(0,0) scale(1)" },
          "33%": { transform: "translate(30px,-40px) scale(1.1)" },
          "66%": { transform: "translate(-20px,20px) scale(0.95)" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        gradientX: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        popIn: {
          "0%": { opacity: "0", transform: "scale(0.6) rotate(-8deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(-6deg)" },
        },
        codeDrift: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-48px)" },
        },
      },
    },
  },
  plugins: [typography],
};

export default config;
