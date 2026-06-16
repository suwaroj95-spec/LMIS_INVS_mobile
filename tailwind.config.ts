import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: "#071a3a",
        "navy-soft": "#102a56",
        "air-force": "#2d6fa3",
        "sky-cyan": "#5bd4de"
      },
      boxShadow: {
        glow: "0 16px 38px rgba(15, 42, 86, 0.14)"
      },
      keyframes: {
        "slide-up": {
          "0%": { transform: "translateY(18px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-480px 0" },
          "100%": { backgroundPosition: "480px 0" }
        }
      },
      animation: {
        "slide-up": "slide-up 360ms ease-out both",
        shimmer: "shimmer 1.35s linear infinite"
      }
    }
  },
  plugins: []
};

export default config;
