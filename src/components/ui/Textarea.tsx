import type { TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export function Textarea({ label, error, id, name, className = "", ...props }: TextareaProps) {
  const textareaId = id ?? name;

  return (
    <div className="space-y-1.5">
      <label htmlFor={textareaId} className="block text-sm font-medium text-stayease-ink">{label}</label>
      <textarea
        id={textareaId}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error && textareaId ? `${textareaId}-error` : undefined}
        className={`min-h-24 w-full rounded-lg border bg-white px-3 py-2 text-sm text-stayease-ink shadow-sm transition placeholder:text-stayease-ink/45 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-stayease-canvas disabled:text-stayease-ink/50 ${error ? "border-stayease-danger focus:border-stayease-danger focus:ring-stayease-danger/20" : "border-stayease-border focus:border-stayease-primary focus:ring-stayease-primary/20"} ${className}`}
        {...props}
      />
      {error && <p id={textareaId ? `${textareaId}-error` : undefined} className="text-sm text-stayease-danger">{error}</p>}
    </div>
  );
}
