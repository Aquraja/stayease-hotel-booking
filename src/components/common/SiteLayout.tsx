"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import type { ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Footer } from "@/components/layout/Footer";
import { ScrollReveal } from "@/components/common/ScrollReveal";

export function SiteHeader() {
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<"en" | "id">("en");
  useEffect(() => { const saved = window.localStorage.getItem("stayease-language"); if (saved === "id") setLanguage("id"); }, []);
  function toggleLanguage() { const next = language === "en" ? "id" : "en"; setLanguage(next); window.localStorage.setItem("stayease-language", next); document.documentElement.lang = next; window.dispatchEvent(new Event("stayease-language-change")); }
  return (
    <header className="sticky top-0 z-50 border-b border-[#E7E3DA] bg-white/95 backdrop-blur">
      <nav aria-label="Main navigation" className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="StayEase - home" className="text-xl font-bold tracking-tight text-stayease-gold">
          StayEase
        </Link>
        <div className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/" className="nav-link font-medium text-stayease-ink hover:text-stayease-primary">{language === "en" ? "Home" : "Beranda"}</Link>
          <Link href="/#about" className="nav-link font-medium text-stayease-ink hover:text-stayease-primary">About hotel</Link>
          <Link href="/#rooms" className="nav-link font-medium text-stayease-ink hover:text-stayease-primary">{language === "en" ? "Rooms" : "Kamar"}</Link>
          <Link href="/#facilities" className="nav-link font-medium text-stayease-ink hover:text-stayease-primary">Facilities</Link>
          <Link href="/#reviews" className="nav-link font-medium text-stayease-ink hover:text-stayease-primary">Reviews</Link>
          <Link href="/hotel" className="nav-link font-medium text-stayease-ink hover:text-stayease-primary">Contact</Link>
          <button type="button" onClick={toggleLanguage} aria-label="Change language" className="rounded-lg border border-stayease-border px-3 py-2 text-xs font-bold text-stayease-ink">{language.toUpperCase()}</button>
          <Link href="/rooms" className="rounded-lg bg-stayease-primary px-4 py-2.5 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">{language === "en" ? "Book now" : "Pesan"}</Link>
          {status === "loading" ? <span className="text-slate-400">...</span> : session?.user ? (
            <>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="rounded-lg border border-stayease-border px-3 py-2 font-semibold text-stayease-ink hover:bg-stayease-canvas"
              >
                {language === "en" ? "Sign out" : "Keluar"}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg bg-stayease-primary px-5 py-2.5 font-semibold text-white hover:brightness-90">{language === "en" ? "Sign in" : "Masuk"}</Link>
            </>
          )}
        </div>
        <button type="button" className="rounded-md p-2 text-stayease-ink hover:bg-stayease-canvas md:hidden" aria-label={isOpen ? "Close menu" : "Open menu"} aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)}>
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {isOpen && (
        <div className="flex flex-col gap-1 border-t border-stayease-border bg-white px-4 py-3 md:hidden">
          {[
            ["Home", "/"],
            ["About hotel", "/#about"],
            ["Rooms", "/#rooms"],
            ["Facilities", "/#facilities"],
            ["Reviews", "/#reviews"],
            ["Contact", "/hotel"],
          ].map(([label, href]) => <Link key={label} href={href} onClick={() => setIsOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-stayease-canvas">{label}</Link>)}
          {session?.user ? (
            <Link href="/profile" onClick={() => setIsOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-stayease-canvas">Profile</Link>
          ) : (
            <>
              <Link href="/rooms" onClick={() => setIsOpen(false)} className="mt-1 rounded-lg bg-stayease-primary px-4 py-2.5 text-center text-sm font-semibold text-white">Book now</Link>
              <Link href="/login" onClick={() => setIsOpen(false)} className="mt-1 rounded-lg border border-stayease-border px-4 py-2.5 text-center text-sm font-semibold">Sign in</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export { Footer as SiteFooter };

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex-1"><ScrollReveal>{children}</ScrollReveal></div>
      <Footer />
    </div>
  );
}

export const PublicLayout = SiteLayout;
