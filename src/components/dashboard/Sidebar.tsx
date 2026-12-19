"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { hasPermission, type AppPermission } from "@/lib/roles";

export type DashboardRole = "ADMIN" | "MANAGER" | "PETUGAS" | "GUEST";

type MenuItem = { label: string; href: string; permission?: AppPermission };

const menuByRole: Record<DashboardRole, MenuItem[]> = {
  ADMIN: [
    { label: "Overview", href: "/dashboard" },
    { label: "Room Management", href: "/dashboard/rooms", permission: "rooms" },
    { label: "Bookings", href: "/dashboard/bookings", permission: "bookings" },
    { label: "Payments", href: "/dashboard/payments", permission: "payments" },
    { label: "Customers", href: "/dashboard/customers", permission: "customers" },
    { label: "Team & Access", href: "/admin/staff", permission: "staff" },
    { label: "Reports", href: "/dashboard/reports", permission: "reports" },
    { label: "Settings", href: "/dashboard/settings", permission: "settings" },
    { label: "Profile", href: "/admin/profile" },
  ],
  MANAGER: [
    { label: "Overview", href: "/manager", permission: "overview" },
    { label: "Room Management", href: "/dashboard/rooms", permission: "rooms" },
    { label: "Bookings", href: "/dashboard/bookings", permission: "bookings" },
    { label: "Payments", href: "/dashboard/payments", permission: "payments" },
    { label: "Customers", href: "/dashboard/customers", permission: "customers" },
    { label: "Reports", href: "/dashboard/reports", permission: "reports" },
    { label: "Profile", href: "/manager/profile" },
  ],
  PETUGAS: [
    { label: "Overview", href: "/petugas", permission: "overview" },
    { label: "Bookings", href: "/admin/bookings", permission: "bookings" },
    { label: "Payments", href: "/admin/payments", permission: "payments" },
    { label: "Customers", href: "/dashboard/customers", permission: "customers" },
    { label: "Profile", href: "/petugas/profile" },
  ],
  GUEST: [
    { label: "Browse rooms", href: "/rooms" },
    { label: "My bookings", href: "/my-bookings" },
    { label: "Profile", href: "/profile" },
  ],
};

const homeByRole: Record<DashboardRole, string> = {
  ADMIN: "/dashboard",
  MANAGER: "/manager",
  PETUGAS: "/admin/bookings",
  GUEST: "/my-bookings",
};

const titleByRole: Record<DashboardRole, string> = {
  ADMIN: "HOTEL MANAGEMENT",
  MANAGER: "MANAGER",
  PETUGAS: "FRONT DESK",
  GUEST: "MY STAY",
};

type SidebarProps = {
  activeMenu: string;
  onMenuClick?: (menu: string) => void;
  userName?: string;
  userEmail?: string;
  role?: DashboardRole;
};

export function Sidebar({
  activeMenu,
  onMenuClick,
  userName = "StayEase user",
  userEmail,
  role = "ADMIN",
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuItems = menuByRole[role].filter((item) => !item.permission || hasPermission(role, item.permission));

  const selectMenu = (menu: string) => {
    onMenuClick?.(menu);
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        aria-label="Open dashboard menu"
        aria-expanded={isOpen}
        aria-controls="stayease-dashboard-sidebar"
        onClick={() => setIsOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg border border-stayease-border bg-white p-2 text-stayease-ink shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary md:hidden"
      >
        <Menu aria-hidden="true" size={22} />
      </button>
      {isOpen && (
        <button
          type="button"
          aria-label="Close dashboard menu"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-stayease-ink/45 md:hidden"
        />
      )}
      <aside
        id="stayease-dashboard-sidebar"
        aria-label="Dashboard navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(82vw,280px)] shrink-0 flex-col overflow-hidden bg-stayease-ink p-5 shadow-xl transition-transform duration-300 md:sticky md:top-0 md:h-screen md:w-[248px] md:translate-x-0 md:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-8 flex shrink-0 items-center justify-between">
          <Link href={homeByRole[role]} className="flex flex-col tracking-tight text-white">
            <span className="font-serif text-[28px] font-bold text-[#F7F1E6]">StayEase</span>
            <span className="mt-1 text-[10px] font-semibold tracking-[0.16em] text-white/60">{titleByRole[role]}</span>
          </Link>
          <button
            type="button"
            aria-label="Close dashboard menu"
            onClick={() => setIsOpen(false)}
            className="rounded-md p-2 text-white/75 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7BD84] md:hidden"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <nav aria-label="Dashboard sections" className="admin-sidebar-nav flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain pr-1">
          {menuItems.map(({ label, href }) => {
            const isActive = activeMenu === label;
            return (
              <Link
                key={label}
                href={href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => selectMenu(label)}
                className={`inline-flex min-h-11 items-center rounded-lg px-3 text-left text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7BD84] ${
                  isActive
                    ? "bg-stayease-primary text-white shadow-sm"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        {role === "ADMIN" && (
          <section className="mt-4 shrink-0 rounded-xl border border-white/10 bg-white/[0.06] p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D8C7A7]">Quick tip</p>
            <p className="mt-1.5 text-xs leading-5 text-white/75">Visit Reports to review booking and revenue summaries.</p>
            <Link href="/dashboard/reports" onClick={() => selectMenu("Reports")} className="mt-2 inline-flex min-h-8 items-center rounded-md text-xs font-semibold text-[#F0D8A5] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7BD84]">
              Open reports
            </Link>
          </section>
        )}
        <div className="mt-4 shrink-0 border-t border-white/15 pt-4">
          <p className="truncate text-sm font-semibold text-white">{userName}</p>
          {userEmail && <p className="mt-1 truncate text-xs text-white/65">{userEmail}</p>}
        </div>
      </aside>
    </>
  );
}
