"use client";

import type { ReactNode } from "react";
import { DashHeader } from "./DashHeader";
import { Sidebar, type DashboardRole } from "./Sidebar";

export function DashboardFrame({
  role,
  activeMenu,
  userName,
  userEmail,
  children,
}: {
  role: DashboardRole;
  activeMenu: string;
  userName: string;
  userEmail?: string;
  children: ReactNode;
}) {
  return (
    <div className="admin-shell flex min-h-screen bg-stayease-canvas">
      <Sidebar activeMenu={activeMenu} userName={userName} userEmail={userEmail} role={role} />
      <div className="min-w-0 flex-1">
        <DashHeader userName={userName} userRole={role} />
        <div className="admin-page-enter min-w-0">{children}</div>
      </div>
    </div>
  );
}
