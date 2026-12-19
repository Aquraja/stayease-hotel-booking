import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { hasPermission, isAppRole } from "@/lib/roles";

const currencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const compactCurrencyFormat = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  notation: "compact",
  maximumFractionDigits: 1,
});

function parseDate(value: string | undefined, fallback: Date) {
  if (!value) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? fallback : parsed;
  }
  const formatted = /^(\d{2}) ([A-Za-z]{3}) (\d{4})$/.exec(value);
  if (!formatted) return fallback;
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(formatted[2]);
  const parsed = new Date(Date.UTC(Number(formatted[3]), month, Number(formatted[1])));
  return month < 0 || parsed.getUTCDate() !== Number(formatted[1]) ? fallback : parsed;
}

function dateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function dateLabel(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

export default async function DashboardReportsPage({
  searchParams,
}: {
  searchParams?: { period?: string; from?: string; to?: string };
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "reports")) redirect("/admin");

  const today = new Date();
  const period = searchParams?.period === "last-month" || searchParams?.period === "custom"
    ? searchParams.period
    : "this-month";
  const currentMonthStart = new Date(Date.UTC(today.getFullYear(), today.getMonth(), 1));
  const currentMonthEnd = new Date(Date.UTC(today.getFullYear(), today.getMonth() + 1, 0));
  const previousMonthStart = new Date(Date.UTC(today.getFullYear(), today.getMonth() - 1, 1));
  const previousMonthEnd = new Date(Date.UTC(today.getFullYear(), today.getMonth(), 0));
  const from = period === "last-month"
    ? previousMonthStart
    : period === "custom"
      ? parseDate(searchParams?.from, currentMonthStart)
      : currentMonthStart;
  const to = period === "last-month"
    ? previousMonthEnd
    : period === "custom"
      ? parseDate(searchParams?.to, currentMonthEnd)
      : currentMonthEnd;
  const endExclusive = new Date(to.getTime() + 24 * 60 * 60 * 1000);
  const validRange = from <= to && to.getTime() - from.getTime() <= 366 * 24 * 60 * 60 * 1000;
  const [bookings, paidPayments] = validRange
    ? await Promise.all([
        db.booking.findMany({
          where: { createdAt: { gte: from, lt: endExclusive } },
          select: { createdAt: true },
        }),
        db.payment.findMany({
          where: { status: "PAID", paidAt: { gte: from, lt: endExclusive } },
          select: { amount: true, paidAt: true },
        }),
      ])
    : [[], []];

  const daily = new Map<string, { bookings: number; revenue: number }>();
  const addDay = (date: Date, field: "bookings" | "revenue", amount = 0) => {
    const key = date.toISOString().slice(0, 10);
    const current = daily.get(key) ?? { bookings: 0, revenue: 0 };
    current[field] += field === "bookings" ? 1 : amount;
    daily.set(key, current);
  };
  bookings.forEach((booking) => addDay(booking.createdAt, "bookings"));
  paidPayments.forEach((payment) => {
    if (payment.paidAt) addDay(payment.paidAt, "revenue", payment.amount);
  });
  const dayMilliseconds = 24 * 60 * 60 * 1000;
  const chartDayCount = validRange
    ? Math.floor((to.getTime() - from.getTime()) / dayMilliseconds) + 1
    : 0;
  const chartData = Array.from({ length: chartDayCount }, (_, index) => {
    const date = new Date(from.getTime() + index * dayMilliseconds).toISOString().slice(0, 10);
    const totals = daily.get(date) ?? { bookings: 0, revenue: 0 };
    return { date, ...totals };
  });
  const exportUrl = `/api/admin/reports?from=${encodeURIComponent(dateInputValue(from))}&to=${encodeURIComponent(dateInputValue(to))}`;
  const chartSeries = [
    {
      title: "Bookings by day",
      metric: "bookings" as const,
      emptyMessage: "No bookings in the selected period.",
      formatValue: (value: number) => `${value} ${value === 1 ? "booking" : "bookings"}`,
      formatTick: (value: number) => value.toLocaleString("id-ID"),
    },
    {
      title: "Revenue by day",
      metric: "revenue" as const,
      emptyMessage: "No paid revenue in the selected period.",
      formatValue: (value: number) => currencyFormat.format(value),
      formatTick: (value: number) => compactCurrencyFormat.format(value),
    },
  ];

  return (
    <DashboardShell activeMenu="Reports" title="Reports & analytics" description="Review reservation and revenue summaries for the selected period." userName={session.user.name ?? "Administrator"} userEmail={session.user.email ?? undefined} userRole={session.user.role as "ADMIN" | "MANAGER" | "PETUGAS" | "GUEST"}>
      {!validRange && <p role="alert" className="rounded-xl border border-[#E8D9B3] bg-[#FBF3DF] px-4 py-3 text-sm text-[#72571F]">Choose a valid date range of up to one year to generate a report.</p>}
      <form className="grid gap-x-5 gap-y-4 sm:grid-cols-2 sm:items-end lg:max-w-[900px] lg:grid-cols-[1.05fr_1fr_1fr_auto]">
        <label htmlFor="report-period" className="flex min-w-0 flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">
          Period
          <select id="report-period" name="period" defaultValue={period} className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal normal-case">
            <option value="this-month">This month</option>
            <option value="last-month">Last month</option>
            <option value="custom">Custom period</option>
          </select>
        </label>
        <label htmlFor="report-from" className="flex min-w-0 flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">
          From
          <input id="report-from" name="from" defaultValue={dateLabel(from)} placeholder="01 Dec 2026" className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal normal-case" />
        </label>
        <label htmlFor="report-to" className="flex min-w-0 flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">
          To
          <input id="report-to" name="to" defaultValue={dateLabel(to)} placeholder="31 Dec 2026" className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal normal-case" />
        </label>
        <button type="submit" className="h-11 w-full rounded-lg bg-[#8D6C2C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#72551F] sm:col-span-2 lg:col-span-1 lg:w-auto">Generate report</button>
      </form>
      <div className="grid gap-5 lg:grid-cols-2">
        {chartSeries.map((series) => (
          <section key={series.metric} className="admin-card-enter rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-[17px] font-bold text-[#302B25]">{series.title}</h2>
              <p className="text-xs text-[#8A8379]">{dateLabel(from)} – {dateLabel(to)}</p>
            </div>
            <TrendChart
              data={chartData.map((point) => ({ date: point.date, value: point[series.metric] }))}
              ariaLabel={`${series.title} for the selected period`}
              emptyMessage={series.emptyMessage}
              valueFormatter={series.formatValue}
              tickFormatter={series.formatTick}
            />
          </section>
        ))}
      </div>
      <section className="rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)]">
        <h2 className="text-[17px] font-bold text-[#302B25]">Download report summary</h2>
        <p className="mt-2 text-sm text-[#716B61]">Export booking details and payment amounts for this date range.</p>
        {validRange
          ? <a href={exportUrl} className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-[#E9DAB5] px-4 text-sm font-semibold text-[#7D622B] transition-colors hover:bg-[#DFCD9F]">Export CSV</a>
          : <button type="button" disabled className="mt-5 min-h-10 cursor-not-allowed rounded-lg bg-[#E9DAB5] px-4 text-sm font-semibold text-[#7D622B] opacity-50">Export CSV</button>}
      </section>
    </DashboardShell>
  );
}
