import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { createMidtransTransaction } from "@/lib/midtrans";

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

    const roomSubtotal = booking.items.reduce((sum, item) => sum + item.price * item.nights, 0);
    const serviceFee = Math.max(0, Math.round(booking.totalPrice - roomSubtotal));
    const transaction = await createMidtransTransaction({
      transaction_details: { order_id: booking.bookingCode, gross_amount: Math.round(booking.totalPrice) },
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
      item_details: [
        ...booking.items.map((item) => ({
          id: item.roomId,
          price: Math.round(item.price * item.nights),
          quantity: 1,
          name: `${item.room.roomType.name} - Kamar ${item.room.roomNumber}`
        })),
        ...(serviceFee > 0 ? [{ id: "service-tax", price: serviceFee, quantity: 1, name: "Tax & service" }] : [])
      ]
    });

    await db.payment.update({
      where: { bookingId: booking.id },
      data: {
        status: "PROCESSING",
        transactionId: booking.bookingCode,
        invoice: transaction.token
      }
    });
    return NextResponse.json({ token: transaction.token, redirectUrl: transaction.redirect_url });
  } catch (error) {
    console.error("Error initializing Midtrans payment:", error);
    return NextResponse.json({ error: "Unable to initialize payment" }, { status: 502 });
  }
}
