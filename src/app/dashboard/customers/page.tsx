import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CustomerEditAction } from "@/components/dashboard/CustomerEditAction";
import { hasPermission, isAppRole } from "@/lib/roles";

export default async function DashboardCustomersPage({ searchParams }: { searchParams?: { search?: string } }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "customers")) redirect("/admin");
  const search = searchParams?.search?.trim();
  const customers = await db.user.findMany({
    where: { role: "GUEST", ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }] } : {}) },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      address: true,
      createdAt: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <DashboardShell activeMenu="Customers" title="Customer management" description="View registered guests and their booking activity." userName={session.user.name ?? "Administrator"} userEmail={session.user.email ?? undefined} userRole={session.user.role as "ADMIN" | "MANAGER" | "PETUGAS" | "GUEST"}>
      <form className="flex max-w-[500px] flex-col gap-5 sm:flex-row sm:items-end">
        <label className="flex w-full flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#514B42] sm:max-w-[320px]">
          Search customer
          <input name="search" defaultValue={search} placeholder="Name or email" className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal normal-case outline-none focus:border-[#9B792F] focus:ring-2 focus:ring-[#9B792F]/15" />
        </label>
        <button type="submit" className="h-11 rounded-lg bg-[#8D6C2C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#72551F]">Search</button>
      </form>
      <section className="overflow-hidden rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)]">
        <h2 className="mb-4 text-[17px] font-bold text-[#302B25]">Registered customers</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead className="bg-[#FAF6EE] text-[12px] uppercase tracking-wide text-[#645D53]">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Total bookings</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} className="border-b border-[#EEE8DE] text-[13px] transition-colors hover:bg-[#FAF7F0]">
                  <td className="px-5 py-4 font-semibold">{customer.name}</td>
                  <td className="px-5 py-4">{customer.email}</td>
                  <td className="px-5 py-4">{customer._count.bookings}</td>
                  <td className="px-5 py-4">{formatDate(customer.createdAt)}</td>
                  <td className="px-5 py-4">
                    <CustomerEditAction customer={{
                      id: customer.id,
                      name: customer.name,
                      email: customer.email,
                      phone: customer.phone,
                      address: customer.address,
                    }} />
                  </td>
                </tr>
              ))}
              {customers.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-[#716B61]">No customers match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
}
