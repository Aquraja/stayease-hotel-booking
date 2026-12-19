import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const booking = await db.booking.findFirst({
      where: { id: params.id, userId: session.user.id },
      include: {
        items: { include: { room: { include: { roomType: true } } } },
        payment: { select: { amount: true, status: true, paymentMethod: true, paidAt: true, createdAt: true } },
      },
    });
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Error loading booking:", error);
    return NextResponse.json({ error: "Unable to load booking" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN" && session.user.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let targetStatus: unknown;
  try {
    ({ status: targetStatus } = await request.json());
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  if (targetStatus !== "CONFIRMED" && targetStatus !== "CANCELLED") {
    return NextResponse.json({ error: "Status must be CONFIRMED or CANCELLED" }, { status: 400 });
  }

  try {
    const updated = await db.$transaction(async (transaction) => {
      const booking = await transaction.booking.findUnique({
        where: { id: params.id },
        include: { payment: true, items: { select: { roomId: true } } },
      });
      if (!booking) throw new Error("BOOKING_NOT_FOUND");
      if (booking.status !== "PENDING" && !(booking.status === "CONFIRMED" && targetStatus === "CANCELLED")) {
        throw new Error("BOOKING_STATUS_CONFLICT");
      }
      if (targetStatus === "CANCELLED" && (booking.payment?.status === "PAID" || booking.payment?.status === "PROCESSING")) {
        throw new Error("PAYMENT_REQUIRES_REFUND");
      }

      const result = await transaction.booking.updateMany({
        where: { id: booking.id, status: booking.status },
        data: { status: targetStatus },
      });
      if (result.count !== 1) throw new Error("BOOKING_STATUS_CONFLICT");

      if (targetStatus === "CANCELLED") {
        await transaction.room.updateMany({
          where: { id: { in: booking.items.map((item) => item.roomId) }, status: "RESERVED" },
          data: { status: "AVAILABLE" },
        });
        if (booking.payment?.status === "PENDING") {
          await transaction.payment.update({
            where: { bookingId: booking.id },
            data: { status: "EXPIRED" },
          });
        }
      }
      return { id: booking.id, status: targetStatus };
    });
    return NextResponse.json({ booking: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "BOOKING_NOT_FOUND") {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "PAYMENT_REQUIRES_REFUND") {
      return NextResponse.json({ error: "This booking has an active or completed payment and requires refund processing before cancellation." }, { status: 409 });
    }
    if (error instanceof Error && error.message === "BOOKING_STATUS_CONFLICT") {
      return NextResponse.json({ error: "Booking status has changed. Refresh and try again." }, { status: 409 });
    }
    console.error("Error updating booking status:", error);
    return NextResponse.json({ error: "Unable to update booking status" }, { status: 500 });
  }
}
