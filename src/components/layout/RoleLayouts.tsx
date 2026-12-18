import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AuthLayout } from "./AuthLayout";
import { PublicLayout } from "@/components/common/SiteLayout";

export { AuthLayout, PublicLayout };

type DashboardLayoutProps = {
  title: string;
  description: string;
  userName: string;
  userEmail?: string;
  activeMenu?: string;
  children: ReactNode;
};

export function AdminDashboardLayout({ activeMenu = "Overview", ...props }: DashboardLayoutProps) {
  return <DashboardShell {...props} activeMenu={activeMenu} userRole="ADMIN" />;
}

export function ManagerDashboardLayout({ activeMenu = "Overview", ...props }: DashboardLayoutProps) {
  return <DashboardShell {...props} activeMenu={activeMenu} userRole="MANAGER" />;
}

export function StaffDashboardLayout({ activeMenu = "Front desk", ...props }: DashboardLayoutProps) {
  return <DashboardShell {...props} activeMenu={activeMenu} userRole="PETUGAS" />;
}

export function CustomerDashboardLayout({ activeMenu = "My bookings", ...props }: DashboardLayoutProps) {
  return <DashboardShell {...props} activeMenu={activeMenu} userRole="GUEST" />;
}
