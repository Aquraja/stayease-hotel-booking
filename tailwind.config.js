/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        stayease: {
          primary: "#A6833D",
          gold: "#A6833D",
          cream: "#FBF7F0",
          ink: "#201C16",
          canvas: "#FBF7F0",
          dark: "#201C16",
          border: "#E7DFD0",
          success: "#4B5A45",
          warning: "#A6833D",
          danger: "#A3433A",
        },
      },
      fontSize: {
        display: ["32px", { lineHeight: "1.1", fontWeight: "700" }],
        heading: ["24px", { lineHeight: "1.2", fontWeight: "600" }],
        body: ["14px", { lineHeight: "1.5", fontWeight: "400" }],
        caption: ["12px", { lineHeight: "1.4", fontWeight: "500" }],
      },
      fontFamily: {
        sans: ["Segoe UI", "Roboto", "system-ui", "sans-serif"],
        serif: ["Georgia", "Cambria", "serif"],
      },
      spacing: {
        gutter: "1rem",
        section: "2rem",
      },
      borderRadius: {
        card: "0.75rem",
        button: "0.5rem",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
