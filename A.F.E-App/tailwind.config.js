/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        "poppins-regular": ["Poppins-Regular"],
        "poppins-medium": ["Poppins-Medium"],
        "poppins-semibold": ["Poppins-SemiBold"],
        "poppins-bold": ["Poppins-Bold"],
        "poppins-extrabold": ["Poppins-ExtraBold"],
      },
      colors: {
        // 60% Neutral Canvas
        canvas: "#F1F5F9",
        surface: "#FFFFFF",
        "surface-muted": "#F8FAFC",
        border: "#E2E8F0",
        "border-strong": "#CBD5E1",

        // 30% Slate Typography & Indigo Soft Surfaces (AA+ contrast)
        ink: "#0F172A",
        "ink-secondary": "#334155",
        "ink-muted": "#475569",
        "ink-subtle": "#64748B",
        "indigo-soft": "#EEF2FF",
        "indigo-border": "#C7D2FE",

        // 10% Brand Indigo Accent (unified with afe-admin)
        primary: {
          DEFAULT: "#4338CA",
          hover: "#3730A3",
          light: "#6366F1",
          soft: "#EEF2FF",
        },

        // Semantic Status Colors (never violet)
        success: {
          DEFAULT: "#059669",
          soft: "#ECFDF5",
          border: "#A7F3D0",
          ink: "#065F46",
        },
        warning: {
          DEFAULT: "#D97706",
          soft: "#FFFBEB",
          border: "#FDE68A",
          ink: "#92400E",
        },
        danger: {
          DEFAULT: "#DC2626",
          soft: "#FEF2F2",
          border: "#FECACA",
          ink: "#991B1B",
        },
        info: {
          DEFAULT: "#0284C7",
          soft: "#F0F9FF",
          border: "#BAE6FD",
          ink: "#075985",
        },
      },
    },
  },
  plugins: [],
};
