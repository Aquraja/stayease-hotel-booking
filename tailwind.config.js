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
        // StayEase Brand Colors dari Design System
        stayease: {
          primary: "#2563EB",      // Brand Blue - Interactive, Links, Buttons
          ink: "#0F172A",          // Dark Text
          canvas: "#F8FAFC",       // Light Background
          border: "#E2E8F0",       // Borders & Dividers
          success: "#16A34A",      // Green - Success/Confirmation
          warning: "#D97706",      // Orange - Alerts/Warnings
          danger: "#DC2626",       // Red - Errors
        },
      },
      fontSize: {
        // StayEase Typography System
        display: ["32px", { lineHeight: "40px", fontWeight: "700" }],
        heading: ["24px", { lineHeight: "32px", fontWeight: "600" }],
        body: ["14px", { lineHeight: "20px", fontWeight: "400" }],
        caption: ["12px", { lineHeight: "16px", fontWeight: "500" }],
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      spacing: {
        gutter: "1rem",
        section: "2rem",
      },
      borderRadius: {
        card: "0.5rem",
        button: "0.375rem",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
