import { DashboardFrame } from '@/components/dashboard/DashboardFrame';
import { PaymentTrackingAdmin } from '@/components/admin/PaymentTracking';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { hasPermission, isAppRole } from '@/lib/roles';

export default async function AdminPaymentsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, 'payments')) redirect('/admin');
  const role = session.user.role as 'ADMIN' | 'MANAGER' | 'PETUGAS';
  return (
    <DashboardFrame role={role} activeMenu="Payments" userName={session.user.name ?? 'Team member'} userEmail={session.user.email ?? undefined}>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">StayEase · Payments</p>
          <h1 className="interactive-heading mt-2 text-3xl font-bold text-stayease-ink">Payment Tracking</h1>
          <p className="mt-2 text-slate-600">Monitor revenue and transaction status.</p>
        </div>
        <div className="mt-7">
          <PaymentTrackingAdmin role={role} />
        </div>
      </main>
    </DashboardFrame>
  );
}
