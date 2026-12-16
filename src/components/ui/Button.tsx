import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "success" | "warning";

const variants: Record<ButtonVariant, string> = {
  // StayEase Brand Colors
  primary: "bg-stayease-primary text-white hover:bg-blue-600 active:bg-blue-700 disabled:bg-blue-300 disabled:text-white",
  secondary: "border border-stayease-border bg-white text-stayease-ink hover:bg-stayease-canvas active:bg-gray-100 disabled:text-gray-400",
  danger: "bg-stayease-danger text-white hover:bg-red-700 active:bg-red-800 disabled:bg-red-300 disabled:text-white",
  success: "bg-stayease-success text-white hover:bg-green-700 active:bg-green-800 disabled:bg-green-300 disabled:text-white",
  warning: "bg-stayease-warning text-white hover:bg-orange-600 active:bg-orange-700 disabled:bg-orange-300 disabled:text-white",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
