import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getMidtransTransactionStatus } from "@/lib/midtrans";

export const dynamic = "force-dynamic";

type MidtransStatus = {
  order_id: string;
  transaction_status: string;
  gross_amount: string;
  transaction_id?: string;
  transaction_time?: string;
  fraud_status?: string;
};

function isMidtransStatus(value: unknown): value is MidtransStatus {
  if (!value || typeof value !== "object") return false;
  const status = value as Record<string, unknown>;
  return typeof status.order_id === "string"
    && typeof status.transaction_status === "string"
    && typeof status.gross_amount === "string"
    && Number.isFinite(Number(status.gross_amount));
}

function paymentStatus(status: MidtransStatus): "PAID" | "PROCESSING" | "FAILED" | "EXPIRED" | "REFUNDED" | null {
  if (status.transaction_status === "settlement") return "PAID";
  if (status.transaction_status === "capture") {
    return status.fraud_status === "deny" ? "FAILED" : status.fraud_status === "challenge" ? "PROCESSING" : "PAID";
  }
  if (status.transaction_status === "pending" || status.transaction_status === "authorize") return "PROCESSING";
  if (status.transaction_status === "expire") return "EXPIRED";
  if (status.transaction_status === "cancel" || status.transaction_status === "deny") return "FAILED";
  if (status.transaction_status === "refund" || status.transaction_status === "partial_refund") return "REFUNDED";
  return null;
}

export async function POST(request: Request) {
  let notification: unknown;
  try {
    notification = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  if (!notification || typeof notification !== "object" || typeof (notification as Record<string, unknown>).order_id !== "string") {
    return NextResponse.json({ error: "Midtrans order_id is required" }, { status: 400 });
  }
  const orderId = (notification as { order_id: string }).order_id;
  if (!/^BK\d{6}[A-Z0-9]{6}$/.test(orderId)) {
    return NextResponse.json({ error: "Invalid Midtrans order_id" }, { status: 400 });
  }

  try {
    const status = await getMidtransTransactionStatus(orderId);
    if (!isMidtransStatus(status)) {
      return NextResponse.json({ error: "Midtrans returned an invalid transaction status" }, { status: 502 });
    }

    const nextStatus = paymentStatus(status);
    if (!nextStatus) return NextResponse.json({ error: "Unsupported Midtrans transaction status" }, { status: 400 });
    const payment = await db.payment.findFirst({
      where: { booking: { is: { bookingCode: status.order_id } } },
      select: { id: true, amount: true, bookingId: true },
    });
    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    if (Math.round(payment.amount) !== Math.round(Number(status.gross_amount))) {
      return NextResponse.json({ error: "Transaction amount does not match the booking" }, { status: 409 });
    }

    await db.$transaction(async (transaction) => {
      await transaction.payment.update({
        where: { id: payment.id },
        data: {
          status: nextStatus,
          transactionId: status.transaction_id,
          ...(nextStatus === "PAID"
            ? { paidAt: status.transaction_time ? new Date(status.transaction_time) : new Date() }
            : {}),
        },
      });
      if (nextStatus === "PAID") {
        await transaction.booking.updateMany({
          where: { id: payment.bookingId, status: "PENDING" },
          data: { status: "CONFIRMED" },
        });
      }
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing Midtrans notification:", error);
    return NextResponse.json({ error: "Unable to process payment notification" }, { status: 502 });
  }
}
