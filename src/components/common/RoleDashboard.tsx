import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/utils";
import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";
import type { AppRole } from "@/lib/roles";
import { BookingManagement } from "@/components/dashboard/BookingManagement";
import { PetugasTaskList } from "@/components/dashboard/PetugasTaskList";
import { RoomManagement } from "@/components/dashboard/RoomManagement";

type Props = {
  role: Exclude<AppRole, "GUEST">;
  title: string;
  description: string;
};

function Metric({ label, value }: { label: string; value: string | number }) {
  return <Card className="animate-fade-in p-5"><p className="text-sm text-slate-600">{label}</p><p className="mt-2 text-2xl font-bold text-stayease-ink">{value}</p></Card>;
}

export async function RoleDashboard({ role, title, description }: Props) {
  const session = await auth();
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const [bookings, rooms, occupiedRooms, payments, staffCount, checkIns, checkOuts, maintenance, managedBookings] = await Promise.all([
    db.booking.count(),
    db.room.count(),
    db.room.count({ where: { status: "OCCUPIED" } }),
    db.payment.aggregate({ where: { status: "PAID" }, _sum: { amount: true } }),
    db.user.count({ where: { role: { in: ["ADMIN", "MANAGER", "PETUGAS"] } } }),
    db.booking.findMany({
      where: { checkInDate: { gte: start, lt: end }, status: "CONFIRMED" },
      include: { user: { select: { name: true } }, items: { include: { room: { select: { roomNumber: true } } } } },
      orderBy: { checkInDate: "asc" },
      take: 8,
    }),
    db.booking.findMany({
      where: { checkOutDate: { gte: start, lt: end }, status: "CHECKED_IN" },
      include: { user: { select: { name: true } }, items: { include: { room: { select: { roomNumber: true } } } } },
      orderBy: { checkOutDate: "asc" },
      take: 8,
    }),
    db.room.count({ where: { status: "MAINTENANCE" } }),
    role === "PETUGAS" ? Promise.resolve([]) : db.booking.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED"] } },
      include: { user: { select: { name: true } }, items: { include: { room: { select: { roomNumber: true } } } }, payment: { select: { status: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);
  const profileHref = role === "ADMIN" ? "/admin/profile" : role === "MANAGER" ? "/manager/profile" : "/petugas/profile";
  const metrics = role === "ADMIN"
    ? [["All bookings", bookings], ["Total rooms", rooms], ["Staff accounts", staffCount], ["Paid revenue", formatPrice(payments._sum.amount ?? 0)]]
    : role === "MANAGER"
      ? [["Bookings", bookings], ["Occupancy", `${rooms ? Math.round((occupiedRooms / rooms) * 100) : 0}%`], ["Paid revenue", formatPrice(payments._sum.amount ?? 0)], ["Staff accounts", staffCount]]
      : [["Today's check-ins", checkIns.length], ["Today's check-outs", checkOuts.length], ["Rooms in maintenance", maintenance], ["Occupied rooms", `${occupiedRooms} / ${rooms}`]];

  return (
    <SiteLayout>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">StayEase Hotel Jakarta · {role}</p>
            <h1 className="interactive-heading mt-2 text-3xl font-bold text-stayease-ink">{title}</h1>
            <p className="mt-2 text-slate-600">{description}</p>
          </div>
          <Link href={profileHref} className="rounded-lg border border-stayease-border bg-white px-4 py-2 text-sm font-semibold text-stayease-primary hover:bg-stayease-cream">My profile</Link>
        </div>
        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Dashboard metrics">
          {metrics.map(([label, value]) => <Metric key={label} label={label as string} value={value as string | number} />)}
        </section>
        {role === "ADMIN" && (
          <div className="mt-7 space-y-5">
            <div className="flex gap-3 flex-wrap">
              <Link href="/admin/staff" className="rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white hover:bg-stayease-primary/90">
                Manage Staff
              </Link>
              <Link href="/admin/bookings" className="rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white hover:bg-stayease-primary/90">
                Manage Bookings
              </Link>
              <Link href="/admin/payments" className="rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white hover:bg-stayease-primary/90">
                Payment Tracking
              </Link>
            </div>
            <div id="room-management"><RoomManagement /></div>
          </div>
        )}
        {role !== "PETUGAS" && <BookingManagement bookings={managedBookings} />}
        {role === "PETUGAS" ? (
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            <PetugasTaskList title="Today's check-ins" entries={checkIns} action="CHECK_IN" />
            <PetugasTaskList title="Today's check-outs" entries={checkOuts} action="CHECK_OUT" />
            <Card className="p-5 lg:col-span-2"><h2 className="font-semibold">Service requests and staff shifts</h2><p className="mt-2 text-sm text-slate-600">Shift schedules and service requests are not yet tracked in this system.</p></Card>
          </div>
        ) : (
          <div className="mt-7 grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
            <Card className="overflow-hidden">
              <h2 className="border-b border-stayease-border px-5 py-4 font-semibold">Today&apos;s arrivals</h2>
              <BookingListContent entries={checkIns} />
            </Card>
            <Card className="p-5">
              <h2 className="font-semibold">Operations</h2>
              <p className="mt-2 text-sm text-slate-600">{occupiedRooms} of {rooms} rooms are occupied. {maintenance} rooms currently need maintenance.</p>
              <p className="mt-3 text-sm text-slate-600">Staff schedule data is not configured.</p>
              <p className="mt-5 text-xs text-slate-500">Signed in as {session?.user?.name ?? "team member"}</p>
            </Card>
          </div>
        )}
      </main>
    </SiteLayout>
  );
}

type BookingEntry = {
  id: string;
  status: string;
  user: { name: string };
  checkInDate: Date;
  checkOutDate: Date;
  items: { room: { roomNumber: string } }[];
};

function BookingListContent({ entries }: { entries: BookingEntry[] }) {
  return entries.length ? (
    <ul className="divide-y divide-stayease-border">
      {entries.map((entry) => (
        <li key={entry.id} className="flex flex-wrap justify-between gap-2 px-5 py-4 text-sm">
          <span className="font-medium">{entry.user.name} · Room {entry.items.map((item) => item.room.roomNumber).join(", ")}</span>
          <span className="text-slate-500">{formatDate(entry.checkInDate)} – {formatDate(entry.checkOutDate)}</span>
        </li>
      ))}
    </ul>
  ) : <p className="px-5 py-6 text-sm text-slate-500">No arrivals scheduled today.</p>;
}
