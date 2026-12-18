"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export interface HeaderProps {
  logoText?: string;
  className?: string;
}

const menuItems = [
  { label: "Home", href: "/" },
  { label: "Rooms", href: "/rooms" },
  { label: "Facilities", href: "/hotel" },
  { label: "About", href: "/hotel" },
  { label: "My Booking", href: "/my-bookings" },
];

export function Header({ logoText = "StayEase", className = "" }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className={`sticky top-0 z-50 border-b border-[#E7E3DA] bg-white/95 px-6 text-stayease-ink backdrop-blur ${className}`}>
      <nav className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between" aria-label="Main navigation">
        <Link href="/" className="flex items-center gap-2 text-stayease-ink hover:text-stayease-primary">
          <span aria-hidden="true" className="font-serif text-[28px] font-bold tracking-tight text-stayease-gold">StayEase</span>
          <span className="flex flex-col">
            {logoText !== "StayEase" && <span className="text-base font-bold sm:text-xl">{logoText}</span>}
          </span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          {menuItems.map((item) => (
            <Link key={item.label} href={item.href} className="text-[16px] font-normal text-stayease-ink hover:text-stayease-primary hover:underline">
              {item.label}
            </Link>
          ))}
          <Link href="/login" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-stayease-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2">
            Sign In
          </Link>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-stayease-ink hover:bg-stayease-canvas lg:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {isOpen && (
        <div className="mx-auto mt-4 flex max-w-7xl flex-col gap-2 lg:hidden">
          {menuItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-stayease-canvas hover:text-stayease-primary"
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/login" onClick={() => setIsOpen(false)} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-stayease-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2">
            Sign In
          </Link>
        </div>
      )}
    </header>
  );
}
