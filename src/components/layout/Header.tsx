"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface HeaderProps {
  logoText?: string;
  className?: string;
}

const menuItems = [
  { label: "Home", href: "/" },
  { label: "Rooms", href: "/browse" },
  { label: "Facilities", href: "/hotel" },
  { label: "About", href: "/hotel" },
  { label: "My Booking", href: "/guest/booking" },
];

export function Header({ logoText = "StayEase", className = "" }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className={`border-b border-stayease-border bg-white px-6 py-4 text-stayease-ink ${className}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between" aria-label="Main navigation">
        <Link href="/" className="text-xl font-bold text-stayease-ink hover:text-stayease-primary">
          {logoText}
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {menuItems.map((item) => (
            <Link key={item.label} href={item.href} className="text-sm font-medium hover:text-stayease-primary">
              {item.label}
            </Link>
          ))}
          <Link href="/login">
            <Button>Sign In</Button>
          </Link>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-stayease-ink hover:bg-stayease-canvas md:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {isOpen && (
        <div className="mx-auto mt-4 flex max-w-7xl flex-col gap-2 md:hidden">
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
          <Link href="/login" onClick={() => setIsOpen(false)}>
            <Button className="w-full">Sign In</Button>
          </Link>
        </div>
      )}
    </header>
  );
}
