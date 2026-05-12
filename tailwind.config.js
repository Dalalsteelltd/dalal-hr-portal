/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#E8EDF5",
          100: "#C5D0E6",
          200: "#9FB3D4",
          300: "#7895C2",
          400: "#5278B0",
          500: "#1A3F7A",
          600: "#0D2D5E",
          700: "#0A2349",
          800: "#071934",
          900: "#040F1F",
        },
        dsi: {
          red: "#CC0000",
          gold: "#B8860B",
        },
      },
      fontFamily: {
        sans: ["Segoe UI", "Tahoma", "Geneva", "Verdana", "sans-serif"],
      },
    },
  },
  plugins: [],
};
