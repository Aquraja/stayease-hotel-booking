import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { hasPermission, isAppRole } from "@/lib/roles";

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "reports")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const params = new URL(request.url).searchParams;
  const fromValue = params.get("from") ?? "";
  const toValue = params.get("to") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromValue) || !/^\d{4}-\d{2}-\d{2}$/.test(toValue)) {
    return NextResponse.json({ error: "Provide valid from and to dates" }, { status: 400 });
  }
  const from = new Date(`${fromValue}T00:00:00.000Z`);
  const to = new Date(`${toValue}T00:00:00.000Z`);
  if (
    Number.isNaN(from.getTime())
    || Number.isNaN(to.getTime())
    || from.toISOString().slice(0, 10) !== fromValue
    || to.toISOString().slice(0, 10) !== toValue
    || from > to
    || to.getTime() - from.getTime() > 366 * 24 * 60 * 60 * 1000
  ) {
    return NextResponse.json({ error: "Date range must be valid and no longer than one year" }, { status: 400 });
  }

  try {
    const bookings = await db.booking.findMany({
      where: { createdAt: { gte: from, lt: new Date(to.getTime() + 24 * 60 * 60 * 1000) } },
      include: { user: { select: { name: true, email: true } }, payment: { select: { amount: true, status: true } } },
      orderBy: { createdAt: "asc" },
    });
    const rows = [
      ["Booking ID", "Guest", "Email", "Created", "Check-in", "Check-out", "Status", "Payment status", "Payment amount"],
      ...bookings.map((booking) => [
        booking.bookingCode,
        booking.user.name ?? "",
        booking.user.email,
        booking.createdAt.toISOString(),
        booking.checkInDate.toISOString(),
        booking.checkOutDate.toISOString(),
        booking.status,
        booking.payment?.status ?? "UNPAID",
        booking.payment?.amount ?? 0,
      ]),
    ];
    const body = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    return new Response(`\uFEFF${body}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="stayease-report-${fromValue}-${toValue}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Error exporting admin report:", error);
    return NextResponse.json({ error: "Unable to export report" }, { status: 500 });
  }
}
