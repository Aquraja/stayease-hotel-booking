import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { HotelSettingsForm } from "@/components/dashboard/HotelSettingsForm";
import { hasPermission, isAppRole } from "@/lib/roles";

type HotelSettingsRecord = {
  id: string;
  name: string;
  address: string;
  email: string;
  phone: string;
  description: string | null;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
};

export default async function DashboardSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "settings")) redirect("/admin");
  const hotels = await db.$queryRaw<HotelSettingsRecord[]>`
    SELECT "id", "name", "address", "email", "phone", "description",
      "checkInTime", "checkOutTime", "cancellationPolicy"
    FROM "hotels"
    ORDER BY "createdAt" ASC
    LIMIT 1
  `;
  const hotel = hotels[0] ?? null;

  return (
    <DashboardShell activeMenu="Settings" title="Hotel settings" description="Update property information and guest check-in policies." userName={session.user.name ?? "Administrator"} userEmail={session.user.email ?? undefined}>
      <HotelSettingsForm hotel={hotel} />
    </DashboardShell>
  );
}
