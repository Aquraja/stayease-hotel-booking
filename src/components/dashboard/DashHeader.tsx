"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { LogOut } from "lucide-react";

type DashHeaderProps = {
  userName: string;
  userRole: string;
};

const profilePath: Record<string, string> = {
  ADMIN: "/admin/profile",
  MANAGER: "/manager/profile",
  PETUGAS: "/petugas/profile",
  GUEST: "/profile",
};

const roleLabel: Record<string, string> = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  PETUGAS: "Petugas",
  GUEST: "Customer",
};

export function DashHeader({ userName, userRole }: DashHeaderProps) {
  const [now, setNow] = useState<Date | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => setNow(new Date());
    updateTime();
    const intervalId = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const dateTime = now
    ? new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(now)
    : "";

  return (
    <header className="relative z-30 flex min-h-[64px] items-center justify-between gap-4 border-b border-[#E8E1D5] bg-[#FAF7F0] px-4 py-3 pl-16 sm:px-7 sm:pl-20 md:pl-8 lg:px-8">
      <div>
        <p className="font-serif text-lg font-semibold text-stayease-ink sm:text-xl">
          Welcome, {userName || roleLabel[userRole] || "StayEase"}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <time
          dateTime={now?.toISOString()}
          className="hidden text-[13px] text-[#615B52] sm:block"
        >
          {dateTime}
        </time>
        <span aria-hidden="true" className="hidden text-[#A59A88] sm:inline">·</span>
        <div className="relative">
          <button
            type="button"
            aria-expanded={isProfileOpen}
            aria-haspopup="true"
            onClick={() => setIsProfileOpen((open) => !open)}
            className="inline-flex min-h-10 items-center rounded-md px-3 text-[13px] font-medium text-stayease-ink hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary"
          >
            {roleLabel[userRole] ?? userRole}
          </button>
          {isProfileOpen && (
            <div
              role="menu"
              className="absolute right-0 z-30 mt-2 w-52 animate-modal rounded-xl border border-[#E7E0D4] bg-white p-2 shadow-xl"
            >
              <p className="truncate px-3 py-2 text-sm font-semibold text-stayease-ink">
                {userName || "Admin"}
              </p>
              <p className="px-3 pb-2 text-xs text-stayease-ink/60">
                {roleLabel[userRole] ?? userRole}
              </p>
              <Link href={profilePath[userRole] ?? "/profile"} role="menuitem" onClick={() => setIsProfileOpen(false)} className="flex min-h-10 w-full items-center gap-2 rounded-md px-3 text-left text-sm text-stayease-ink hover:bg-stayease-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary">
                Profile settings
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex min-h-10 w-full items-center gap-2 rounded-md px-3 text-left text-sm text-stayease-ink hover:bg-stayease-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary"
              >
                <LogOut aria-hidden="true" size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
