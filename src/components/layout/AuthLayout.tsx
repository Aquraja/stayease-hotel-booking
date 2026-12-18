import type { ReactNode } from "react";
import Link from "next/link";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-stayease-canvas">
      <header className="border-b border-stayease-border bg-white">
        <nav aria-label="Authentication navigation" className="mx-auto flex min-h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="font-serif text-2xl font-bold tracking-tight text-stayease-primary">StayEase</Link>
          <Link href="/" className="rounded-md px-3 py-2 text-sm font-medium text-stayease-ink/70 hover:bg-stayease-canvas hover:text-stayease-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary">Back to hotel</Link>
        </nav>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="w-full">{children}</div>
      </main>
      <footer className="border-t border-stayease-border px-4 py-4 text-center text-xs text-stayease-ink/55">
        StayEase Hotel Jakarta
      </footer>
    </div>
  );
}
