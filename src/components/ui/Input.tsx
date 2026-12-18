import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  labelClassName?: string;
};

export function Input({ label, error, id, className = "", labelClassName = "", ...props }: InputProps) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className={`block text-sm font-medium text-stayease-ink ${labelClassName}`}>{label}</label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error && inputId ? `${inputId}-error` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-stayease-ink shadow-sm transition placeholder:text-stayease-ink/45 focus:border-stayease-primary focus:outline-none focus:ring-2 focus:ring-stayease-primary/20 disabled:cursor-not-allowed disabled:bg-stayease-canvas disabled:text-stayease-ink/50 ${error ? "border-stayease-danger focus:border-stayease-danger focus:ring-stayease-danger/20" : "border-stayease-border"} ${className}`}
        {...props}
      />
      {error && <p id={inputId ? `${inputId}-error` : undefined} className="animate-shake text-sm text-stayease-danger">{error}</p>}
    </div>
  );
}
