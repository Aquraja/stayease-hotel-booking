import { DashboardFrame } from '@/components/dashboard/DashboardFrame';
import { Card } from '@/components/ui/Card';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/utils';

export default async function PetugasPage() {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const [checkIns, checkOuts, maintenance, occupied] = await Promise.all([
    db.booking.findMany({
      where: { checkInDate: { gte: start, lt: end }, status: 'CONFIRMED' },
      include: { user: { select: { name: true } }, items: { include: { room: { select: { roomNumber: true } } } } },
    }),
    db.booking.findMany({
      where: { checkOutDate: { gte: start, lt: end }, status: 'CHECKED_IN' },
      include: { user: { select: { name: true } }, items: { include: { room: { select: { roomNumber: true } } } } },
    }),
    db.room.count({ where: { status: 'MAINTENANCE' } }),
    db.room.count({ where: { status: 'OCCUPIED' } }),
  ]);

  const totalRooms = await db.room.count();

  return (
    <DashboardFrame role="PETUGAS" activeMenu="Front desk" userName="Petugas">
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Petugas</p>
          <h1 className="interactive-heading mt-2 text-3xl font-bold text-stayease-ink">Dashboard Petugas</h1>
          <p className="mt-2 text-slate-600">Kelola check-in/out dan status kamar.</p>
        </div>

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <p className="text-sm text-slate-600">Todays Check-ins</p>
            <p className="mt-2 text-2xl font-bold">{checkIns.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-slate-600">Todays Check-outs</p>
            <p className="mt-2 text-2xl font-bold">{checkOuts.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-slate-600">Rooms in Maintenance</p>
            <p className="mt-2 text-2xl font-bold">{maintenance}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-slate-600">Occupied Rooms</p>
            <p className="mt-2 text-2xl font-bold">{occupied}/{totalRooms}</p>
          </Card>
        </section>

        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          <Card className="overflow-hidden">
            <h2 className="border-b border-stayease-border px-5 py-4 font-semibold">Todays Check-ins</h2>
            <ul className="divide-y divide-stayease-border">
              {checkIns.length ? (
                checkIns.map((booking) => (
                  <li key={booking.id} className="px-5 py-4 text-sm border-b border-stayease-border last:border-0">
                    <p className="font-medium">{booking.user.name}</p>
                    <p className="text-slate-600 text-xs mt-1">Room: {booking.items.map((item) => item.room.roomNumber).join(', ')}</p>
                    <p className="text-slate-500 text-xs mt-1">Check-in: {formatDate(booking.checkInDate)}</p>
                  </li>
                ))
              ) : (
                <p className="px-5 py-6 text-sm text-slate-500">No check-ins scheduled today.</p>
              )}
            </ul>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="border-b border-stayease-border px-5 py-4 font-semibold">Todays Check-outs</h2>
            <ul className="divide-y divide-stayease-border">
              {checkOuts.length ? (
                checkOuts.map((booking) => (
                  <li key={booking.id} className="px-5 py-4 text-sm border-b border-stayease-border last:border-0">
                    <p className="font-medium">{booking.user.name}</p>
                    <p className="text-slate-600 text-xs mt-1">Room: {booking.items.map((item) => item.room.roomNumber).join(', ')}</p>
                    <p className="text-slate-500 text-xs mt-1">Check-out: {formatDate(booking.checkOutDate)}</p>
                  </li>
                ))
              ) : (
                <p className="px-5 py-6 text-sm text-slate-500">No check-outs scheduled today.</p>
              )}
            </ul>
          </Card>
        </div>

        <Card className="mt-7 p-5">
          <h2 className="font-semibold">Important Notes</h2>
          <ul className="mt-3 list-disc list-inside space-y-2 text-sm text-slate-600">
            <li>Mark guests as checked-in when they arrive</li>
            <li>Mark rooms for cleaning after checkout</li>
            <li>Report maintenance issues immediately</li>
            <li>Update room status as needed</li>
          </ul>
        </Card>
      </main>
    </DashboardFrame>
  );
}
