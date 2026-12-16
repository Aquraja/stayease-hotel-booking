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
      <label htmlFor={inputId} className={`block text-sm font-medium text-slate-700 ${labelClassName}`}>{label}</label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200 ${error ? "border-stayease-danger" : "border-slate-300"} ${className}`}
        {...props}
      />
      {error && <p id={`${inputId}-error`} className="text-sm text-stayease-danger">{error}</p>}
    </div>
  );
}
