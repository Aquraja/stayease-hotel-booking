import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { createMidtransTransaction } from "@/lib/midtrans";
import { readBookingOrderSnapshot } from "@/lib/booking-addons";

function isPlaceholder(value: string | undefined) {
  return !value || /your-|placeholder|change.?me|example/i.test(value);
}

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (isPlaceholder(process.env.MIDTRANS_SERVER_KEY) || isPlaceholder(process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY)) {
    return NextResponse.json({ error: "Midtrans sandbox keys are not configured" }, { status: 503 });
  }

  try {
    const booking = await db.booking.findFirst({
      where: { id: params.id, userId: session.user.id },
      include: { user: true, items: { include: { room: { include: { roomType: true } } } }, payment: true }
    });
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    if (booking.status !== "PENDING" || !booking.payment) {
      return NextResponse.json({ error: "Booking is not eligible for payment" }, { status: 409 });
    }

    let existingMetadata: Record<string, unknown> = {};
    try { existingMetadata = booking.payment.metadata ? JSON.parse(booking.payment.metadata) as Record<string, unknown> : {}; } catch { /* legacy metadata */ }
    const existingOrderId = typeof existingMetadata.midtransOrderId === "string"
      ? existingMetadata.midtransOrderId
      : booking.bookingCode;
    const existingTokenExpires = booking.payment.expiryTime ?? new Date(booking.payment.updatedAt.getTime() + 24 * 60 * 60 * 1000);
    if (
      booking.payment.invoice
      && (existingMetadata.origin === "MIDTRANS" || booking.payment.transactionId === booking.bookingCode)
      && existingTokenExpires.getTime() > Date.now()
    ) {
      await db.payment.update({
        where: { bookingId: booking.id },
        data: {
          transactionId: null,
          expiryTime: existingTokenExpires,
          metadata: JSON.stringify({
            ...existingMetadata,
            origin: "MIDTRANS",
            midtransOrderId: existingOrderId,
            midtransOrderIds: Array.from(new Set([
              ...(Array.isArray(existingMetadata.midtransOrderIds) ? existingMetadata.midtransOrderIds.filter((id): id is string => typeof id === "string") : []),
              existingOrderId,
            ])),
          }),
        },
      });
      return NextResponse.json({ token: booking.payment.invoice });
    }

    const order = readBookingOrderSnapshot(booking.payment.metadata);
    const midtransOrderId = existingMetadata.midtransOrderId || existingMetadata.origin === "MIDTRANS"
      ? `${booking.bookingCode}-${randomUUID().replace(/-/g, "")}`
      : booking.bookingCode;
    const grossAmount = Math.round(booking.totalPrice);
    const itemDetails = [
      ...booking.items.map((item) => ({
        id: item.roomId,
        price: Math.round(item.price * item.nights),
        quantity: 1,
        name: `${item.room.roomType.name} - Kamar ${item.room.roomNumber}`
      })),
      ...(order?.selectedAddons.map((addon) => ({ id: addon.id, price: addon.lineTotal, quantity: 1, name: addon.name })) ?? [])
    ];
    let taxLine = grossAmount - itemDetails.reduce((sum, item) => sum + item.price, 0);
    for (let index = itemDetails.length - 1; taxLine < 0 && index >= 0; index -= 1) {
      const reduction = Math.min(itemDetails[index].price, -taxLine);
      itemDetails[index].price -= reduction;
      taxLine += reduction;
    }
    if (taxLine > 0) itemDetails.push({ id: "service-tax", price: taxLine, quantity: 1, name: "Tax & service" });
    const payableItems = itemDetails.filter((item) => item.price > 0);
    const transaction = await createMidtransTransaction({
      transaction_details: { order_id: midtransOrderId, gross_amount: grossAmount },
      ...(process.env.NEXTAUTH_URL ? {
        callbacks: {
          finish: `${process.env.NEXTAUTH_URL.replace(/\/$/, "")}/booking/success?bookingCode=${encodeURIComponent(booking.bookingCode)}`
        }
      } : {}),
      customer_details: {
        first_name: booking.user.name,
        email: booking.user.email,
        phone: booking.user.phone ?? ""
      },
      item_details: payableItems
    });

    await db.payment.update({
      where: { bookingId: booking.id },
      data: {
        status: "PROCESSING",
        transactionId: null,
        invoice: transaction.token,
        expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        metadata: JSON.stringify({
          ...existingMetadata,
          ...(order ? { order } : {}),
          origin: "MIDTRANS",
          midtransOrderId,
          midtransOrderIds: Array.from(new Set([
            ...(Array.isArray(existingMetadata.midtransOrderIds) ? existingMetadata.midtransOrderIds.filter((id): id is string => typeof id === "string") : []),
            midtransOrderId,
          ])),
        })
      }
    });
    return NextResponse.json({ token: transaction.token, redirectUrl: transaction.redirect_url });
  } catch (error) {
    console.error("Error initializing Midtrans payment:", error);
    return NextResponse.json({ error: "Unable to initialize payment" }, { status: 502 });
  }
}
