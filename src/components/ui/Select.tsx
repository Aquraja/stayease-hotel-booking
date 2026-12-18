import type { ReactNode, SelectHTMLAttributes } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

export function Select({ label, error, hint, id, name, className = "", children, ...props }: SelectProps) {
  const selectId = id ?? name;
  const descriptionId = error && selectId ? `${selectId}-error` : hint && selectId ? `${selectId}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={selectId} className="block text-sm font-medium text-stayease-ink">{label}</label>
      <select
        id={selectId}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={descriptionId}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-stayease-ink shadow-sm transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-stayease-canvas disabled:text-stayease-ink/50 ${error ? "border-stayease-danger focus:border-stayease-danger focus:ring-stayease-danger/20" : "border-stayease-border focus:border-stayease-primary focus:ring-stayease-primary/20"} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? <p id={selectId ? `${selectId}-error` : undefined} className="text-sm text-stayease-danger">{error}</p> : hint ? <p id={selectId ? `${selectId}-hint` : undefined} className="text-xs text-stayease-ink/60">{hint}</p> : null}
    </div>
  );
}
