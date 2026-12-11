const colors = require("./src/theme/colors.json");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ...colors,
        "primary-dark": colors.primaryDark,
        "primary-soft": colors.primarySoft,
        "accent-soft": colors.accentSoft,
        "surface-soft": colors.surfaceSoft,
        "surface-muted": colors.surfaceMuted,
        "text-strong": colors.textStrong,
        "text-secondary": colors.textSecondary,
        "error-soft": colors.errorSoft,
      },
      fontFamily: { editorial: ["Georgia"] },
      boxShadow: { panel: "0px 12px 32px rgba(35,50,45,0.07)" },
      borderRadius: { card: "18px" },
    },
  },
  plugins: [],
};
