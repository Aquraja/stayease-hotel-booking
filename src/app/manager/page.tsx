import { DashboardFrame } from '@/components/dashboard/DashboardFrame';
import { Card } from '@/components/ui/Card';
import { db } from '@/lib/db';
import { formatDate, formatPrice } from '@/lib/utils';

export default async function ManagerPage() {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const [bookings, occupancyData, revenue, checkIns, checkOuts] = await Promise.all([
    db.booking.count(),
    db.room.aggregate({ _count: true, where: { status: 'OCCUPIED' } }),
    db.payment.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
    db.booking.findMany({
      where: { checkInDate: { gte: start, lt: end }, status: 'CONFIRMED' },
      include: { user: { select: { name: true } }, items: { include: { room: { select: { roomNumber: true } } } } },
      take: 8,
    }),
    db.booking.findMany({
      where: { checkOutDate: { gte: start, lt: end }, status: 'CHECKED_IN' },
      include: { user: { select: { name: true } }, items: { include: { room: { select: { roomNumber: true } } } } },
      take: 8,
    }),
  ]);

  const totalRooms = await db.room.count();
  const occupancyRate = totalRooms ? Math.round((occupancyData._count / totalRooms) * 100) : 0;

  return (
    <DashboardFrame role="MANAGER" activeMenu="Overview" userName="Manager">
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Manager</p>
          <h1 className="interactive-heading mt-2 text-3xl font-bold text-stayease-ink">Dashboard Manager</h1>
          <p className="mt-2 text-slate-600">Pantau operasional hotel dan kinerja booking.</p>
        </div>

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <p className="text-sm text-slate-600">Total Bookings</p>
            <p className="mt-2 text-2xl font-bold">{bookings}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-slate-600">Occupancy Rate</p>
            <p className="mt-2 text-2xl font-bold">{occupancyRate}%</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-slate-600">Total Revenue</p>
            <p className="mt-2 text-2xl font-bold">{formatPrice(revenue._sum.amount ?? 0)}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-slate-600">Today&apos;s Check-ins</p>
            <p className="mt-2 text-2xl font-bold">{checkIns.length}</p>
          </Card>
        </section>

        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          <Card className="overflow-hidden">
            <h2 className="border-b border-stayease-border px-5 py-4 font-semibold">Today&apos;s Check-ins</h2>
            <ul className="divide-y divide-stayease-border">
              {checkIns.length ? (
                checkIns.map((booking) => (
                  <li key={booking.id} className="flex flex-wrap justify-between gap-2 px-5 py-4 text-sm">
                    <span className="font-medium">{booking.user.name} · Room {booking.items.map((item) => item.room.roomNumber).join(', ')}</span>
                    <span className="text-slate-500">{formatDate(booking.checkInDate)}</span>
                  </li>
                ))
              ) : (
                <p className="px-5 py-6 text-sm text-slate-500">No check-ins scheduled today.</p>
              )}
            </ul>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="border-b border-stayease-border px-5 py-4 font-semibold">Today&apos;s Check-outs</h2>
            <ul className="divide-y divide-stayease-border">
              {checkOuts.length ? (
                checkOuts.map((booking) => (
                  <li key={booking.id} className="flex flex-wrap justify-between gap-2 px-5 py-4 text-sm">
                    <span className="font-medium">{booking.user.name} · Room {booking.items.map((item) => item.room.roomNumber).join(', ')}</span>
                    <span className="text-slate-500">{formatDate(booking.checkOutDate)}</span>
                  </li>
                ))
              ) : (
                <p className="px-5 py-6 text-sm text-slate-500">No check-outs scheduled today.</p>
              )}
            </ul>
          </Card>
        </div>
      </main>
    </DashboardFrame>
  );
}
