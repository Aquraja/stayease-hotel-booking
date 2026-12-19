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
          goldDeep: "#7C6128",
          goldSoft: "#E7D9B6",
          cream: "#FBF7F0",
          ink: "#201C16",
          inkSoft: "#4A443A",
          canvas: "#FBF7F0",
          dark: "#201C16",
          border: "#E7DFD0",
          success: "#4B5A45",
          sage: "#4B5A45",
          sageSoft: "#DCE4D6",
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
        sans: ["Manrope", "Arial", "sans-serif"],
        serif: ["Fraunces", "Georgia", "serif"],
      },
      spacing: {
        gutter: "1rem",
        section: "2rem",
      },
      borderRadius: {
        card: "0.75rem",
        button: "0.5rem",
        pill: "9999px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
