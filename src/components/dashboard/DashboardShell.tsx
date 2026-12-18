"use client";

import type { ReactNode } from "react";
import type { DashboardRole } from "./Sidebar";
import { DashboardFrame } from "./DashboardFrame";

type DashboardShellProps = {
  activeMenu: string;
  title: string;
  description: string;
  userName: string;
  userEmail?: string;
  userRole?: DashboardRole;
  children: ReactNode;
};

export function DashboardShell({
  activeMenu,
  title,
  description,
  userName,
  userEmail,
  userRole = "ADMIN",
  children,
}: DashboardShellProps) {
  return (
    <DashboardFrame role={userRole} activeMenu={activeMenu} userName={userName} userEmail={userEmail}>
      <main className="min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-5">
        <div className="mx-auto max-w-[1480px]">
          <header className="mb-7">
            <h1 className="font-serif text-[30px] font-bold leading-tight tracking-[-0.02em] text-stayease-ink sm:text-[32px]">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-stayease-ink/65 sm:text-[15px]">{description}</p>
          </header>
          <div className="space-y-5">{children}</div>
        </div>
      </main>
    </DashboardFrame>
  );
}
