"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import type { ReactNode } from "react";

export function SiteHeader() {
  const { data: session, status } = useSession();
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="StayEase - beranda" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-800 text-sm text-white">SE</span>
          <span>Stay<span className="text-teal-700">Ease</span></span>
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/browse" className="font-medium text-slate-600 hover:text-slate-950">Cari kamar</Link>
          <Link href="/hotel" className="hidden font-medium text-slate-600 hover:text-slate-950 sm:block">Tentang hotel</Link>
          {status === "loading" ? <span className="text-slate-400">...</span> : session?.user ? (
            <>
              <Link href="/dashboard" className="hidden font-medium text-slate-600 hover:text-slate-950 sm:block">Dashboard</Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="rounded-lg border border-slate-300 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="font-semibold text-slate-700 hover:text-slate-950">Masuk</Link>
              <Link href="/register" className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white hover:bg-slate-700">Daftar</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-7 text-sm text-slate-500 sm:px-6">
        <Link href="/" className="font-semibold text-slate-800">StayEase</Link>
        <p>Your Perfect Stay Awaits</p>
        <Link href="/hotel" className="w-fit hover:text-slate-800">Informasi & kontak hotel</Link>
        <p>© {new Date().getFullYear()} StayEase. Pesan dengan nyaman.</p>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}
