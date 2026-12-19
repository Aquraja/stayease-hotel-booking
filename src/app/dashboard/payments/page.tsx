import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { hasPermission, isAppRole } from "@/lib/roles";

export default async function DashboardPaymentsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "payments")) redirect("/admin");
  const [paid, pending, failed, total, payments] = await Promise.all([
    db.payment.count({ where: { status: "PAID" } }),
    db.payment.count({ where: { status: "PENDING" } }),
    db.payment.count({ where: { status: "FAILED" } }),
    db.payment.aggregate({ _sum: { amount: true } }),
    db.payment.findMany({ include: { booking: { select: { bookingCode: true } } }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);

  const cards = [
    ["Paid", paid, "Successful simulations"],
    ["Pending", pending, "Awaiting payment"],
    ["Failed", failed, "Retry required"],
    ["Total simulated", formatPrice(total._sum.amount ?? 0), "Demo value only"],
  ];

  return (
    <DashboardShell activeMenu="Payments" title="Payment management" description="Track payments and reconcile booking status." userName={session.user.name ?? "Administrator"} userEmail={session.user.email ?? undefined} userRole={session.user.role as "ADMIN" | "MANAGER" | "PETUGAS" | "GUEST"}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, description]) => (
        <section key={String(label)} className="admin-card-enter min-h-[132px] rounded-2xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)]"><p className="text-[13px] text-[#716B61]">{label}</p><p className="mt-3 text-[28px] font-bold text-[#29251F]">{value}</p><p className="mt-2 text-[11px] text-[#777168]">{description}</p></section>
      ))}</div>
      <section className="admin-card-enter overflow-x-auto rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)]">
        <h2 className="mb-4 text-[17px] font-bold text-[#302B25]">Payment records</h2>
        <table className="w-full min-w-[700px] text-left"><thead className="bg-[#FAF6EE] text-[12px] uppercase tracking-wide text-[#645D53]"><tr><th className="px-5 py-3">Payment ID</th><th className="px-5 py-3">Booking ID</th><th className="px-5 py-3">Method</th><th className="px-5 py-3">Status</th></tr></thead><tbody>
          {payments.map((payment) => (
            <tr key={payment.id} className="border-b border-[#EEE8DE] text-[13px] transition-colors hover:bg-[#FAF7F0]"><td className="px-5 py-4 font-semibold">{payment.id}</td><td className="px-5 py-4">{payment.booking.bookingCode}</td><td className="px-5 py-4">{payment.paymentMethod || "Card demo"}</td><td className={`px-5 py-4 font-medium ${payment.status === "PAID" ? "text-[#59714F]" : payment.status === "FAILED" ? "text-[#B54B43]" : "text-[#9A762D]"}`}>{payment.status}</td></tr>
          ))}
          {payments.length === 0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-[#716B61]">No payment transactions found.</td></tr>}
        </tbody></table>
      </section>
    </DashboardShell>
  );
}
