import { DashboardFrame } from '@/components/dashboard/DashboardFrame';
import { BookingManagementAdmin } from '@/components/admin/BookingManagementAdmin';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function AdminBookingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');
  const role = session.user.role === 'PETUGAS' ? 'PETUGAS' : 'ADMIN';
  return (
    <DashboardFrame role={role} activeMenu="Bookings" userName={session.user.name ?? 'Team member'} userEmail={session.user.email ?? undefined}>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Admin · Bookings</p>
          <h1 className="interactive-heading mt-2 text-3xl font-bold text-stayease-ink">Booking Management</h1>
          <p className="mt-2 text-slate-600">View and manage all guest bookings.</p>
        </div>
        <div className="mt-7">
          <BookingManagementAdmin />
        </div>
      </main>
    </DashboardFrame>
  );
}
