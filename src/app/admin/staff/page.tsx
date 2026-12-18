import { DashboardFrame } from '@/components/dashboard/DashboardFrame';
import { StaffManagementClient } from '@/components/admin/StaffManagement';

export default function AdminStaffPage() {
  return (
    <DashboardFrame role="ADMIN" activeMenu="Staff Management" userName="Administrator">
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Admin · Staff</p>
          <h1 className="interactive-heading mt-2 text-3xl font-bold text-stayease-ink">Staff Management</h1>
          <p className="mt-2 text-slate-600">Manage admin, manager, and petugas accounts.</p>
        </div>
        <div className="mt-7">
          <StaffManagementClient />
        </div>
      </main>
    </DashboardFrame>
  );
}
