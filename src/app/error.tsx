"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Application error boundary reached.");
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-bold text-slate-900">StayEase</p>
        <p className="text-sm font-semibold uppercase tracking-widest text-rose-700">Terjadi kesalahan</p>
        <h1 className="mt-3 text-2xl font-bold">Halaman tidak dapat ditampilkan</h1>
        <p className="mt-2 text-slate-600">Coba muat ulang halaman. Jika masalah berlanjut, silakan kembali nanti.</p>
        <Button className="mt-6" onClick={reset}>Coba lagi</Button>
      </section>
    </main>
  );
}
