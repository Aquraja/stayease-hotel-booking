import type { ReactNode } from "react";

export function LoadingSpinner({ label = "Memuat..." }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-12 text-sm text-slate-600">
      <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-stayease-border border-t-stayease-primary" />
      {label}
    </div>
  );
}

export function Alert({ children, kind = "error" }: { children: ReactNode; kind?: "error" | "success" | "info" | "warning" }) {
  const colors = {
    error: "border-stayease-danger/30 bg-stayease-danger/5 text-stayease-danger",
    success: "border-stayease-success/30 bg-stayease-success/5 text-stayease-success",
    info: "border-stayease-border bg-stayease-canvas text-stayease-ink",
    warning: "border-stayease-warning/30 bg-stayease-warning/5 text-stayease-ink"
  };
  return <div role="alert" className={`rounded-lg border px-4 py-3 text-sm ${colors[kind]}`}>{children}</div>;
}
