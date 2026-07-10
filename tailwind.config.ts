import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        blush: "#b94f6f",
        wine: "#5c1832",
        petal: "#fff6f4",
        rosegold: "#c79b68",
        ink: "#311724"
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "Inter", "sans-serif"]
      },
      boxShadow: {
        glow: "0 24px 80px rgba(185, 79, 111, 0.22)"
      }
    }
  },
  plugins: []
};

export default config;
