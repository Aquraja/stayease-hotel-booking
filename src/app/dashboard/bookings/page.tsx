import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { BookingStatusActions } from "@/components/dashboard/BookingStatusActions";
import { hasPermission, isAppRole } from "@/lib/roles";

const BOOKING_STATUSES = ["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "COMPLETED", "CANCELLED"] as const;

export default async function DashboardBookingsPage({
  searchParams,
}: {
  searchParams?: { search?: string; status?: string; date?: string };
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "bookings")) redirect("/admin");
  const search = searchParams?.search?.trim();
  const status = BOOKING_STATUSES.find((candidate) => candidate === searchParams?.status);
  const date = searchParams?.date ? new Date(`${searchParams.date}T00:00:00.000Z`) : null;
  const validDate = date && !Number.isNaN(date.getTime()) ? date : null;
  const bookings = await db.booking.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search ? { OR: [{ bookingCode: { contains: search, mode: "insensitive" } }, { user: { name: { contains: search, mode: "insensitive" } } }] } : {}),
      ...(validDate ? { checkInDate: { gte: validDate, lt: new Date(validDate.getTime() + 24 * 60 * 60 * 1000) } } : {}),
    },
    include: {
      user: { select: { name: true } },
      payment: { select: { status: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <DashboardShell activeMenu="Bookings" title="Booking management" description="Review, confirm, and manage guest reservations." userName={session.user.name ?? "Administrator"} userEmail={session.user.email ?? undefined} userRole={session.user.role as "ADMIN" | "MANAGER" | "PETUGAS" | "GUEST"}>
      <form className="grid gap-x-5 gap-y-4 sm:grid-cols-2 sm:items-end lg:max-w-[900px] lg:grid-cols-[1.4fr_1fr_1fr_auto]">
        <label className="flex min-w-0 flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">Search<input name="search" defaultValue={search} placeholder="Booking ID / guest" className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal normal-case outline-none focus:border-[#9B792F] focus:ring-2 focus:ring-[#9B792F]/15" /></label>
        <label className="flex min-w-0 flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">Status<select name="status" defaultValue={status ?? ""} className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal normal-case"><option value="">All statuses</option>{BOOKING_STATUSES.map((value) => <option key={value} value={value}>{value.replace(/_/g, " ")}</option>)}</select></label>
        <label className="flex min-w-0 flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">Date<input name="date" type="date" defaultValue={searchParams?.date} className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal normal-case" /></label>
        <button type="submit" className="h-11 w-full rounded-lg bg-[#8D6C2C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#72551F] sm:col-span-2 lg:col-span-1 lg:w-auto">Apply filters</button>
      </form>
      <section className="overflow-x-auto rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)]">
        <h2 className="mb-4 text-[17px] font-bold text-[#302B25]">All bookings</h2>
        <p className="mb-4 text-xs text-[#716B61]">{bookings.length} reservation{bookings.length === 1 ? "" : "s"} found</p>
        <table className="w-full min-w-[880px] text-left">
          <thead className="bg-[#FAF6EE] text-[12px] uppercase tracking-wide text-[#645D53]"><tr><th className="px-5 py-3">Booking ID</th><th className="px-5 py-3">Guest</th><th className="px-5 py-3">Stay dates</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th></tr></thead>
          <tbody>{bookings.map((booking) => (
            <tr key={booking.id} className="border-b border-[#EEE8DE] text-[13px] transition-colors hover:bg-[#FAF7F0]">
              <td className="px-5 py-4 font-semibold">{booking.bookingCode}</td><td className="px-5 py-4">{booking.user.name}</td><td className="px-5 py-4">{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}</td>
              <td className={`px-5 py-4 text-sm font-medium ${booking.status === "CONFIRMED" || booking.status === "COMPLETED" ? "text-[#59714F]" : booking.status === "CANCELLED" ? "text-[#B54B43]" : "text-[#9A762D]"}`}>{booking.status.replace(/_/g, " ")}</td>
              <td className="px-5 py-4"><BookingStatusActions bookingId={booking.id} status={booking.status} paymentStatus={booking.payment?.status ?? null} /></td>
            </tr>
          ))}{bookings.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-[#716B61]">No bookings match these filters.</td></tr>}</tbody>
        </table>
      </section>
    </DashboardShell>
  );
}
