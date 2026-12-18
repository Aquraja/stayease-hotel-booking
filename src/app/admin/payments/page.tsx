import { DashboardFrame } from '@/components/dashboard/DashboardFrame';
import { PaymentTrackingAdmin } from '@/components/admin/PaymentTracking';

export default function AdminPaymentsPage() {
  return (
    <DashboardFrame role="ADMIN" activeMenu="Payments" userName="Administrator">
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Admin · Payments</p>
          <h1 className="interactive-heading mt-2 text-3xl font-bold text-stayease-ink">Payment Tracking</h1>
          <p className="mt-2 text-slate-600">Monitor revenue and transaction status.</p>
        </div>
        <div className="mt-7">
          <PaymentTrackingAdmin />
        </div>
      </main>
    </DashboardFrame>
  );
}
