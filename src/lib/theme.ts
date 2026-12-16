/**
 * StayEase Brand Styling Constants
 * Design System dari StayEase Hotel Booking UI/UX
 */

// Color Palette
export const COLORS = {
  primary: "#2563EB",      // Brand Blue - Interactive, Links, Buttons
  ink: "#0F172A",          // Dark Text - Primary text color
  canvas: "#F8FAFC",       // Light Background - Page background
  border: "#E2E8F0",       // Borders & Dividers
  success: "#16A34A",      // Green - Success/Confirmation
  warning: "#D97706",      // Orange - Alerts/Warnings
  danger: "#DC2626",       // Red - Errors
  white: "#FFFFFF",
  gray: {
    50: "#F9FAFB",
    100: "#F3F4F6",
    200: "#E5E7EB",
    300: "#D1D5DB",
    400: "#9CA3AF",
    500: "#6B7280",
    600: "#4B5563",
    700: "#374151",
    800: "#1F2937",
    900: "#111827",
  },
} as const;

// Typography
export const TYPOGRAPHY = {
  display: "text-display font-bold",
  heading: "text-heading font-semibold",
  body: "text-body font-normal",
  caption: "text-caption font-medium",
} as const;

// Spacing
export const SPACING = {
  xs: "0.25rem",    // 4px
  sm: "0.5rem",     // 8px
  md: "1rem",       // 16px
  lg: "1.5rem",     // 24px
  xl: "2rem",       // 32px
  "2xl": "3rem",    // 48px
} as const;

// Border Radius
export const BORDER_RADIUS = {
  sm: "0.25rem",    // 4px
  md: "0.375rem",   // 6px
  lg: "0.5rem",     // 8px
  xl: "0.75rem",    // 12px
  full: "9999px",
} as const;

// Shadow
export const SHADOW = {
  none: "none",
  sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
  lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
} as const;

// Button Variants
export const BUTTON_VARIANTS = {
  primary: "bg-stayease-primary text-white hover:bg-blue-600 active:bg-blue-700",
  secondary: "border border-stayease-border bg-white text-stayease-ink hover:bg-stayease-canvas",
  danger: "bg-stayease-danger text-white hover:bg-red-700 active:bg-red-800",
  success: "bg-stayease-success text-white hover:bg-green-700 active:bg-green-800",
  warning: "bg-stayease-warning text-white hover:bg-orange-600 active:bg-orange-700",
} as const;

// Button Sizes
export const BUTTON_SIZES = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
} as const;

// Input Styling
export const INPUT_CLASS =
  "w-full px-4 py-2 rounded-lg border border-stayease-border bg-white text-stayease-ink placeholder-gray-400 transition focus:outline-none focus:ring-2 focus:ring-stayease-primary focus:ring-offset-2 disabled:bg-gray-50 disabled:text-gray-400";

// Card Styling
export const CARD_CLASS =
  "rounded-lg border border-stayease-border bg-white shadow-sm transition-shadow hover:shadow-md";

// Badge Styling
export const BADGE_VARIANTS = {
  default: "bg-stayease-canvas text-stayease-ink",
  primary: "bg-blue-100 text-stayease-primary",
  success: "bg-green-100 text-stayease-success",
  warning: "bg-orange-100 text-stayease-warning",
  danger: "bg-red-100 text-stayease-danger",
} as const;

// Transition
export const TRANSITION = {
  fast: "transition-all duration-150",
  normal: "transition-all duration-200",
  slow: "transition-all duration-300",
} as const;

// Z-index
export const Z_INDEX = {
  hide: -1,
  base: 0,
  overlay: 40,
  sticky: 50,
  fixed: 60,
  modal: 70,
  popover: 80,
  tooltip: 90,
  notification: 100,
} as const;

export default {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOW,
  BUTTON_VARIANTS,
  BUTTON_SIZES,
  INPUT_CLASS,
  CARD_CLASS,
  BADGE_VARIANTS,
  TRANSITION,
  Z_INDEX,
};
