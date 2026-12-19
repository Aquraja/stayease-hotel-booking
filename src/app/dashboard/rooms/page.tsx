import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { RoomTypeActions } from "@/components/dashboard/RoomTypeActions";
import { RoomManagement } from "@/components/dashboard/RoomManagement";
import { hasPermission, isAppRole } from "@/lib/roles";

export default async function DashboardRoomsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "rooms")) redirect("/admin");

  const roomTypes = await db.roomType.findMany({
    include: { rooms: { select: { status: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <DashboardShell activeMenu="Room Management" title="Room management" description="Manage room types, pricing, and room availability." userName={session.user.name ?? "Administrator"} userEmail={session.user.email ?? undefined} userRole={session.user.role as "ADMIN" | "MANAGER" | "PETUGAS" | "GUEST"}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#716B61]">
            {roomTypes.length} room types · {roomTypes.reduce((sum, type) => sum + type.rooms.length, 0)} rooms total
        </p>
        <RoomTypeActions />
      </div>
      <section className="admin-card-enter overflow-hidden rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)] sm:p-5">
        <h2 className="mb-4 text-[17px] font-bold text-[#302B25]">Room inventory</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-[#FAF6EE] text-[12px] uppercase tracking-wide text-[#645D53]"><tr><th className="px-5 py-3">Room type</th><th className="px-5 py-3">Room count</th><th className="px-5 py-3">Price / night</th><th className="px-5 py-3">Availability</th></tr></thead>
            <tbody>
              {roomTypes.map((type) => {
                const available = type.rooms.filter((room) => room.status === "AVAILABLE").length;
                return (
                  <tr key={type.id} className="border-b border-[#EEE8DE] bg-white text-[13px] transition-colors hover:bg-[#FAF7F0]">
                    <td className="px-5 py-4 font-semibold">{type.name}</td>
                    <td className="px-5 py-4">{type.rooms.length}</td>
                    <td className="px-5 py-4">{formatPrice(type.basePrice)}</td>
                    <td className={`px-5 py-4 font-medium ${available ? "text-[#59714F]" : "text-[#9A762D]"}`}>{available ? "Available" : "Limited"}</td>
                  </tr>
                );
              })}
              {roomTypes.length === 0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-[#716B61]">No room types have been configured yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      <RoomManagement />
    </DashboardShell>
  );
}
