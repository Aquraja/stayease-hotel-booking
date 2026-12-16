import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/utils";
import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";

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
      <SiteLayout>
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-800">StayEase</p>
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
              <Link href="/browse" className="mt-4 inline-block font-semibold text-teal-800 hover:underline">Jelajahi kamar</Link>
            </Card>
          )}
        </main>
      </SiteLayout>
    );
  }

  if (role === "ADMIN") {
    const [guestCount, bookingCount, roomCount] = await Promise.all([
      db.user.count({ where: { role: "GUEST" } }),
      db.booking.count(),
      db.room.count()
    ]);

    return (
      <SiteLayout>
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-800">StayEase · Admin</p>
          <h1 className="mt-2 text-3xl font-bold">Ringkasan hotel</h1>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {[["Tamu terdaftar", guestCount], ["Total pemesanan", bookingCount], ["Total kamar", roomCount]].map(([label, count]) => (
              <Card key={label} className="p-5"><p className="text-sm text-slate-600">{label}</p><p className="mt-2 text-3xl font-bold">{count}</p></Card>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/admin" className="rounded-lg bg-slate-900 px-4 py-2.5 font-semibold text-white">Area admin</Link>
            <Link href="/browse" className="rounded-lg border border-slate-300 px-4 py-2.5 font-semibold">Lihat kamar</Link>
          </div>
        </main>
      </SiteLayout>
    );
  }

  const [rooms, occupiedRooms, revenue, paidBookings] = await Promise.all([
    db.room.count(),
    db.room.count({ where: { status: "OCCUPIED" } }),
    db.booking.aggregate({ where: { payment: { is: { status: "PAID" } } }, _sum: { totalPrice: true } }),
    db.booking.count({ where: { payment: { is: { status: "PAID" } } } })
  ]);
  const occupancy = rooms ? Math.round((occupiedRooms / rooms) * 100) : 0;

  return (
    <SiteLayout>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-800">StayEase · Manager</p>
        <h1 className="mt-2 text-3xl font-bold">Ringkasan operasional</h1>
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <Card className="p-5"><p className="text-sm text-slate-600">Pendapatan terbayar</p><p className="mt-2 text-2xl font-bold">{formatPrice(revenue._sum.totalPrice ?? 0)}</p></Card>
          <Card className="p-5"><p className="text-sm text-slate-600">Okupansi saat ini</p><p className="mt-2 text-3xl font-bold">{occupancy}%</p><p className="text-xs text-slate-500">{occupiedRooms} dari {rooms} kamar</p></Card>
          <Card className="p-5"><p className="text-sm text-slate-600">Pemesanan lunas</p><p className="mt-2 text-3xl font-bold">{paidBookings}</p></Card>
        </div>
        <Link href="/manager" className="mt-7 inline-block rounded-lg bg-slate-900 px-4 py-2.5 font-semibold text-white">Area manager</Link>
      </main>
    </SiteLayout>
  );
}
