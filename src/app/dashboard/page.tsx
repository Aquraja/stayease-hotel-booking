import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/utils";
import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { DashboardFrame } from "@/components/dashboard/DashboardFrame";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const role = session.user.role;
  if (role === "PETUGAS") redirect("/petugas");

  if (role === "GUEST") {
    const bookings = await db.booking.findMany({
      where: { userId: session.user.id },
      include: { items: { include: { room: { select: { roomNumber: true } } } }, payment: true },
      orderBy: { createdAt: "desc" },
      take: 10
    });

    return (
      <DashboardFrame role="GUEST" activeMenu="My bookings" userName={session.user.name ?? "Customer"} userEmail={session.user.email ?? undefined}>
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">StayEase</p>
          <h1 className="mt-2 text-3xl font-bold">Pemesanan saya</h1>
          {bookings.length ? (
            <div className="mt-7 grid gap-4">
              {bookings.map((booking) => (
                <Card key={booking.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-bold">{booking.bookingCode}</p>
                    <p className="mt-1 text-sm text-slate-600">{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)} · Kamar {booking.items.map((item) => item.room.roomNumber).join(", ")}</p>
                    <p className="mt-1 text-sm text-slate-600">Status: {booking.status} · Pembayaran: {booking.payment?.status ?? "Belum tersedia"}</p>
                  </div>
                  <p className="font-bold">{formatPrice(booking.totalPrice)}</p>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="mt-7 p-8 text-center">
              <p className="font-semibold">Belum ada pemesanan.</p>
              <Link href="/rooms" className="mt-4 inline-block font-semibold text-stayease-primary hover:underline">Jelajahi kamar</Link>
            </Card>
          )}
        </main>
      </DashboardFrame>
    );
  }

  if (role === "ADMIN") {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const activityStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13));
    const activityEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
    const [bookingCount, roomCount, occupiedRooms, previousTotalBookings, currentMonthRevenue, previousMonthRevenue, pendingPayments, recentBookings, activityBookings] = await Promise.all([
      db.booking.count(),
      db.room.count(),
      db.room.count({ where: { status: "OCCUPIED" } }),
      db.booking.count({ where: { createdAt: { lt: monthStart } } }),
      db.payment.aggregate({
        where: { status: "PAID", paidAt: { gte: monthStart, lt: nextMonthStart } },
        _sum: { amount: true }
      }),
      db.payment.aggregate({
        where: { status: "PAID", paidAt: { gte: previousMonthStart, lt: monthStart } },
        _sum: { amount: true }
      }),
      db.payment.count({ where: { status: "PENDING" } }),
      db.booking.findMany({
        include: {
          user: { select: { name: true } },
          items: { include: { room: { select: { roomNumber: true } } } }
        },
        orderBy: { createdAt: "desc" },
        take: 3
      }),
      db.booking.findMany({
        where: { createdAt: { gte: activityStart, lt: activityEnd } },
        select: { createdAt: true }
      })
    ]);
    const activityCounts = new Map<string, number>();
    activityBookings.forEach(({ createdAt }) => {
      const date = createdAt.toISOString().slice(0, 10);
      activityCounts.set(date, (activityCounts.get(date) ?? 0) + 1);
    });
    const bookingActivity = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(activityStart.getTime() + index * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      return { date, value: activityCounts.get(date) ?? 0 };
    });

    const getTrend = (current: number, previous: number) => {
      if (previous === 0) return {};
      const difference = current - previous;
      return {
        change: Math.abs((difference / previous) * 100),
        changeType: difference >= 0 ? "increase" as const : "decrease" as const
      };
    };

    return (
      <DashboardOverview
        userName={session.user.name ?? "Admin"}
        userEmail={session.user.email ?? undefined}
        userRole={role}
        bookingCount={bookingCount}
        bookingTrend={getTrend(bookingCount, previousTotalBookings)}
        occupancyRate={roomCount ? Math.round((occupiedRooms / roomCount) * 100) : 0}
        occupiedRooms={occupiedRooms}
        roomCount={roomCount}
        monthlyRevenue={currentMonthRevenue._sum.amount ?? 0}
        revenueTrend={getTrend(
          currentMonthRevenue._sum.amount ?? 0,
          previousMonthRevenue._sum.amount ?? 0
        )}
        pendingPayments={pendingPayments}
        recentBookings={recentBookings.map((booking) => ({
          id: booking.bookingCode,
          guest: booking.user.name,
          room: booking.items.map((item) => item.room.roomNumber).join(", ") || "—",
          status: booking.status,
          date: formatDate(booking.createdAt)
        }))}
        bookingActivity={bookingActivity}
      />
    );
  }

  const [bookings, rooms, occupiedRooms, revenue, paidBookings] = await Promise.all([
    db.booking.count(),
    db.room.count(),
    db.room.count({ where: { status: "OCCUPIED" } }),
    db.booking.aggregate({ where: { payment: { is: { status: "PAID" } } }, _sum: { totalPrice: true } }),
    db.booking.count({ where: { payment: { is: { status: "PAID" } } } })
  ]);
  const occupancy = rooms ? Math.round((occupiedRooms / rooms) * 100) : 0;

  return (
    <SiteLayout>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">StayEase · Manager</p>
        <h1 className="mt-2 text-3xl font-bold">Ringkasan operasional</h1>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5"><p className="text-sm text-slate-600">Total bookings</p><p className="mt-2 text-2xl font-bold">{bookings}</p></Card>
          <Card className="p-5"><p className="text-sm text-slate-600">Pendapatan terbayar</p><p className="mt-2 text-2xl font-bold">{formatPrice(revenue._sum.totalPrice ?? 0)}</p></Card>
          <Card className="p-5"><p className="text-sm text-slate-600">Okupansi saat ini</p><p className="mt-2 text-3xl font-bold">{occupancy}%</p><p className="text-xs text-slate-500">{occupiedRooms} dari {rooms} kamar</p></Card>
          <Card className="p-5"><p className="text-sm text-slate-600">Pemesanan lunas</p><p className="mt-2 text-3xl font-bold">{paidBookings}</p></Card>
        </div>
        <Link href="/manager" className="mt-7 inline-block rounded-lg bg-slate-900 px-4 py-2.5 font-semibold text-white">Area manager</Link>
      </main>
    </SiteLayout>
  );
}
