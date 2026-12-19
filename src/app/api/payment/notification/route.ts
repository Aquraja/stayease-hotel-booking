import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isMidtransNotification, mapMidtransPaymentStatus, verifyMidtransNotificationSignature } from "@/lib/midtrans";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let notification: unknown;
  try {
    notification = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  if (!isMidtransNotification(notification)) return NextResponse.json({ error: "Invalid Midtrans notification" }, { status: 400 });
  const orderId = notification.order_id;
  if (!/^BK\d{6}[A-Z0-9]{6}(?:-[a-f0-9]{32})?$/.test(orderId)) {
    return NextResponse.json({ error: "Invalid Midtrans order_id" }, { status: 400 });
  }

  const signatureSecret = process.env.MIDTRANS_SIGNATURE_SECRET_KEY || process.env.MIDTRANS_SERVER_KEY;
  if (!signatureSecret) return NextResponse.json({ error: "Payment notification is not configured" }, { status: 503 });
  if (!verifyMidtransNotificationSignature(notification, signatureSecret)) {
    return NextResponse.json({ error: "Invalid Midtrans signature" }, { status: 403 });
  }

  try {
    const status = notification;
    const nextStatus = mapMidtransPaymentStatus(status);
    if (!nextStatus) return NextResponse.json({ error: "Unsupported Midtrans transaction status" }, { status: 400 });
    const payment = await db.payment.findFirst({
      where: {
        OR: [
          { transactionId: status.order_id },
          { metadata: { contains: status.order_id } },
          { booking: { is: { bookingCode: status.order_id } } },
        ],
      },
      select: { id: true, amount: true, bookingId: true },
    });
    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    if (Math.round(payment.amount) !== Math.round(Number(status.gross_amount))) {
      return NextResponse.json({ error: "Transaction amount does not match the booking" }, { status: 409 });
    }

    await db.$transaction(async (transaction) => {
      const currentPayment = await transaction.payment.findUnique({ where: { id: payment.id }, select: { status: true } });
      if (!currentPayment) return;
      if (currentPayment.status === "PAID" && nextStatus !== "PAID" && nextStatus !== "REFUNDED") return;
      if (currentPayment.status === "REFUNDED" && nextStatus !== "REFUNDED") return;
      await transaction.payment.update({
        where: { id: payment.id },
        data: {
          status: nextStatus,
          transactionId: status.transaction_id,
          paymentMethod: status.payment_type,
          transactionTime: status.transaction_time ? new Date(status.transaction_time) : undefined,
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
      } else if (nextStatus === "FAILED" || nextStatus === "EXPIRED") {
        const booking = await transaction.booking.findUnique({ where: { id: payment.bookingId }, select: { status: true, items: { select: { roomId: true } } } });
        if (booking?.status === "PENDING") {
          await transaction.booking.update({ where: { id: payment.bookingId }, data: { status: "CANCELLED" } });
          await transaction.room.updateMany({ where: { id: { in: booking.items.map((item) => item.roomId) }, status: "RESERVED" }, data: { status: "AVAILABLE" } });
        }
      }
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing Midtrans notification:", error);
    return NextResponse.json({ error: "Unable to process payment notification" }, { status: 502 });
  }
}
