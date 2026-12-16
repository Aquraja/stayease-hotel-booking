import type { ReactNode } from "react";

export function LoadingSpinner({ label = "Memuat..." }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-12 text-sm text-slate-600">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      {label}
    </div>
  );
}

export function Alert({ children, kind = "error" }: { children: ReactNode; kind?: "error" | "success" | "info" }) {
  const colors = {
    error: "border-rose-200 bg-rose-50 text-rose-800",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    info: "border-sky-200 bg-sky-50 text-sky-800"
  };
  return <div role="alert" className={`rounded-lg border px-4 py-3 text-sm ${colors[kind]}`}>{children}</div>;
}
