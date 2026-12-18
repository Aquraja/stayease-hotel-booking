import { DashboardFrame } from '@/components/dashboard/DashboardFrame';
import { BookingManagementAdmin } from '@/components/admin/BookingManagementAdmin';

export default function AdminBookingsPage() {
  return (
    <DashboardFrame role="ADMIN" activeMenu="Bookings" userName="Administrator">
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
