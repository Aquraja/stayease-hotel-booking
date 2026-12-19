import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "success" | "warning";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-gradient-to-br from-stayease-gold to-stayease-goldDeep text-white shadow-[0_8px_18px_rgba(124,97,40,0.2)] hover:brightness-105 active:brightness-95 disabled:opacity-50",
  secondary: "border border-stayease-border bg-white text-stayease-ink hover:bg-stayease-canvas active:bg-stayease-border/50 disabled:text-stayease-ink/40",
  danger: "bg-stayease-danger text-white hover:brightness-95 active:brightness-90 disabled:opacity-50",
  success: "bg-stayease-success text-white hover:brightness-95 active:brightness-90 disabled:opacity-50",
  warning: "bg-stayease-warning text-white hover:brightness-95 active:brightness-90 disabled:opacity-50",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center rounded-pill px-5 py-2.5 text-sm font-semibold transition duration-150 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2 active:translate-y-px ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
