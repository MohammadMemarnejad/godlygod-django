import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "../backend/templates/**/*.html",
    "./src/**/*.ts",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#061325",
          900: "#0a1d37",
          850: "#0f274a",
          800: "#15325b",
          700: "#1e40af",
          600: "#2563eb",
          500: "#3b82f6",
          DEFAULT: "#0f2b48",
          accent: "#1e3a8a",
        },
        charcoal: {
          950: "#0f172a",
          900: "#1e293b",
          850: "#273449",
          800: "#334155",
          700: "#475569",
          600: "#64748b",
        },
        cream: {
          50: "#fdfcf9",
          100: "#faf8f2",
          200: "#f4f0e6",
          300: "#ede7db",
          400: "#e3dbcb",
          500: "#d5cbb8",
          bg: "#f7f4ec",
        },
        ivory: "#fffff5",
        "warm-white": "#fdfbf7",
      },
      fontFamily: {
        sans: [
          "Vazirmatn",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      boxShadow: {
        glass: "0 16px 36px -10px rgba(10, 29, 55, 0.08)",
        "glass-hover": "0 24px 48px -12px rgba(10, 29, 55, 0.14)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-very-slow": "spin 40s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
