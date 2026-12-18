/**
 * StayEase Brand Styling Constants
 * StayEase brand tokens used by shared UI components.
 */

// Color Palette
export const COLORS = {
  primary: "#A6833D",
  ink: "#201C16",
  canvas: "#FBF7F0",
  surface: "#FFFFFF",
  border: "#E7DFD0",
  success: "#4B5A45",
  warning: "#A6833D",
  danger: "#A3433A",
  white: "#FFFFFF",
  gray: {
    50: "#FBF7F0",
    100: "#F4EFE4",
    200: "#E7DFD0",
    300: "#D9C8BB",
    400: "#CAB5A0",
    500: "#BDA288",
    600: "#A5816B",
    700: "#856155",
    800: "#5E4642",
    900: "#3A3030",
  },
} as const;

// Typography
export const TYPOGRAPHY = {
  display: "text-display font-bold",
  heading: "text-heading font-serif font-semibold",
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
  md: "0.5rem",     // 8px
  lg: "0.75rem",    // 12px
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
  primary: "bg-stayease-primary text-white hover:brightness-90 active:brightness-75",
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
  primary: "bg-stayease-primary/10 text-stayease-primary",
  success: "bg-stayease-success/10 text-stayease-success",
  warning: "bg-stayease-warning/15 text-stayease-ink",
  danger: "bg-stayease-danger/10 text-stayease-danger",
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

const theme = {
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
  // New design system tokens based on StayEase brand specification
  BRAND: {
    primary: "#A6833D",
    ink: "#201C16",
    canvas: "#FBF7F0",
    surface: "#FFFFFF",
    border: "#E7DFD0",
    success: "#4B5A45",
    warning: "#A6833D",
    danger: "#A3433A",
  },
  TYPOGRAPHY_UPDATED: {
    display: "text-display font-bold",
    heading: "text-heading font-serif font-semibold",
    body: "text-body font-normal",
    caption: "text-caption font-medium",
  },
};

export default theme;
