import { SiteLayout } from '@/components/common/SiteLayout';
import { GuestBookingsClient } from '@/components/guest/GuestBookings';

export default function GuestBookingsPage() {
  return (
    <SiteLayout>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Account</p>
          <h1 className="interactive-heading mt-2 text-3xl font-bold text-stayease-ink">My Bookings</h1>
          <p className="mt-2 text-slate-600">View and manage your reservations.</p>
        </div>
        <div className="mt-7">
          <GuestBookingsClient />
        </div>
      </main>
    </SiteLayout>
  );
}
