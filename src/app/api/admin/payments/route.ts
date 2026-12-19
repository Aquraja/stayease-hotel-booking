import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasPermission, isAppRole } from "@/lib/roles";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "payments")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

export async function GET() {
  const denial = await requireAdmin();
  if (denial) return denial;

  try {
    const [payments, stats] = await Promise.all([
      db.payment.findMany({
        include: {
          booking: {
            select: {
              id: true,
              bookingCode: true,
              checkInDate: true,
              checkOutDate: true,
              user: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      db.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { status: "PAID" },
      }),
    ]);

    return NextResponse.json({ payments, stats });
  } catch (error) {
    console.error("Error loading payments:", error);
    return NextResponse.json({ error: "Unable to load payments" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "payments")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid payment review" }, { status: 400 });
  const input = body as Record<string, unknown>;
  if (typeof input.paymentId !== "string" || (input.status !== "PAID" && input.status !== "FAILED")) {
    return NextResponse.json({ error: "Provide a payment and review status" }, { status: 400 });
  }
  if (input.status === "FAILED" && session.user.role === "PETUGAS") return NextResponse.json({ error: "Staff can verify a payment but cannot reject it" }, { status: 403 });

  try {
    const result = await db.$transaction(async (transaction) => {
      const payment = await transaction.payment.findUnique({ where: { id: input.paymentId as string }, include: { booking: { select: { id: true, status: true } } } });
      if (!payment) throw new Error("PAYMENT_NOT_FOUND");
      let metadata: Record<string, unknown> = {};
      try { metadata = payment.metadata ? JSON.parse(payment.metadata) as Record<string, unknown> : {}; } catch { /* legacy metadata can be empty */ }
      if (metadata.origin === "MIDTRANS" || payment.transactionId) throw new Error("MIDTRANS_READ_ONLY");
      if (payment.status !== "PENDING" && payment.status !== "PROCESSING") throw new Error("PAYMENT_STATUS_CONFLICT");

      const updated = await transaction.payment.update({
        where: { id: payment.id },
        data: { status: input.status as "PAID" | "FAILED", ...(input.status === "PAID" ? { paidAt: new Date() } : {}) },
        select: { id: true, status: true, paidAt: true },
      });
      if (input.status === "PAID" && payment.booking.status === "PENDING") {
        await transaction.booking.update({ where: { id: payment.booking.id }, data: { status: "CONFIRMED" } });
      }
      return updated;
    });
    return NextResponse.json({ payment: result });
  } catch (error) {
    if (error instanceof Error && error.message === "PAYMENT_NOT_FOUND") return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    if (error instanceof Error && error.message === "MIDTRANS_READ_ONLY") return NextResponse.json({ error: "Midtrans payments are updated only by the verified webhook" }, { status: 409 });
    if (error instanceof Error && error.message === "PAYMENT_STATUS_CONFLICT") return NextResponse.json({ error: "Payment has already been reviewed" }, { status: 409 });
    console.error("Error reviewing payment:", error);
    return NextResponse.json({ error: "Unable to review payment" }, { status: 500 });
  }
}
