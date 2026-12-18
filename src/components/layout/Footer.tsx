"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

const linkGroups = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", href: "/" },
      { label: "Explore rooms", href: "/rooms" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    title: "Guest Services",
    links: [
      { label: "My booking", href: "/dashboard" },
      { label: "Help & information", href: "/hotel" },
      { label: "Guest dashboard", href: "/dashboard" },
    ],
  },
];

export function Footer() {
  const [newsletterMessage, setNewsletterMessage] = useState("");

  function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNewsletterMessage("Newsletter signup is not connected in this demo yet.");
  }

  return (
    <footer className="bg-[#3A2A20] text-white">
      <div className="mx-auto max-w-[1200px] px-6 py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="text-2xl font-bold tracking-tight">
              Stay<span className="text-stayease-gold">Ease</span> Hotel Jakarta
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-300">
              STAY BETTER, LIVE EASIER. Thoughtful hospitality and effortless comfort in Jakarta.
            </p>
            <p className="mt-5 text-sm text-slate-300">
              <Link href="/hotel" className="font-semibold text-white underline underline-offset-4 hover:text-stayease-gold">
                Learn more about StayEase Hotel Jakarta
              </Link>
            </p>
          </div>

          {linkGroups.map((group) => (
            <div key={group.title}>
              <h2 className="text-sm font-semibold uppercase tracking-wide">{group.title}</h2>
              <ul className="mt-4 space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-slate-300 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide">Contact</h2>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Questions about a room or reservation? Our hotel team is ready to help.
            </p>
            <Link href="/hotel" className="mt-3 inline-block text-sm font-semibold text-white underline underline-offset-4 hover:text-stayease-gold">
              Contact the hotel
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-8 border-t border-white/15 pt-8 md:grid-cols-2 md:items-end">
          <form onSubmit={handleNewsletterSubmit} className="max-w-lg">
            <label htmlFor="newsletter-email" className="text-sm font-semibold">
              Get StayEase updates
            </label>
            <p className="mt-1 text-sm text-slate-300">Occasional travel inspiration and special offers.</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder="Your email address"
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-white/20 bg-white px-4 py-2 text-sm text-stayease-ink outline-none focus:border-stayease-gold focus:ring-2 focus:ring-stayease-gold"
              />
              <button
                type="submit"
                className="min-h-11 rounded-lg bg-stayease-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-gold focus-visible:ring-offset-2 focus-visible:ring-offset-stayease-ink"
              >
                Subscribe
              </button>
            </div>
            {newsletterMessage && <p role="status" className="mt-3 text-sm text-amber-200">{newsletterMessage}</p>}
          </form>

          <div className="md:justify-self-end">
            <p className="text-sm font-semibold">Follow us</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {[
                { label: "Instagram", href: "https://www.instagram.com/" },
                { label: "Facebook", href: "https://www.facebook.com/" },
                { label: "X", href: "https://x.com/" },
                { label: "YouTube", href: "https://www.youtube.com/" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-white/20 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white hover:text-white"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} StayEase. All rights reserved.</p>
          <p>Made for a more comfortable stay.</p>
        </div>
      </div>
    </footer>
  );
}
