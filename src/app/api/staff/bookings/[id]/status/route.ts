import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!["ADMIN", "MANAGER", "PETUGAS"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let action: unknown;
  try {
    ({ action } = await request.json());
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  if (action !== "CHECK_IN" && action !== "CHECK_OUT") {
    return NextResponse.json({ error: "Action must be CHECK_IN or CHECK_OUT" }, { status: 400 });
  }

  try {
    const updatedStatus = await db.$transaction(async (transaction) => {
      const booking = await transaction.booking.findUnique({
        where: { id: params.id },
        include: { items: { select: { roomId: true } } },
      });
      if (!booking) throw new Error("BOOKING_NOT_FOUND");
      const expectedStatus = action === "CHECK_IN" ? "CONFIRMED" : "CHECKED_IN";
      const nextStatus = action === "CHECK_IN" ? "CHECKED_IN" : "CHECKED_OUT";
      if (booking.status !== expectedStatus) throw new Error("BOOKING_STATUS_CONFLICT");

      const result = await transaction.booking.updateMany({
        where: { id: booking.id, status: expectedStatus },
        data: { status: nextStatus },
      });
      if (result.count !== 1) throw new Error("BOOKING_STATUS_CONFLICT");

      if (action === "CHECK_IN") {
        await transaction.checkInLog.upsert({
          where: { bookingId: booking.id },
          create: { bookingId: booking.id },
          update: { checkInAt: new Date() },
        });
        await transaction.room.updateMany({
          where: { id: { in: booking.items.map((item) => item.roomId) }, status: "RESERVED" },
          data: { status: "OCCUPIED" },
        });
      } else {
        await transaction.checkOutLog.upsert({
          where: { bookingId: booking.id },
          create: { bookingId: booking.id },
          update: { checkOutAt: new Date() },
        });
        await transaction.room.updateMany({
          where: { id: { in: booking.items.map((item) => item.roomId) }, status: "OCCUPIED" },
          data: { status: "CLEANING" },
        });
      }
      return nextStatus;
    });
    return NextResponse.json({ status: updatedStatus });
  } catch (error) {
    if (error instanceof Error && error.message === "BOOKING_NOT_FOUND") {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "BOOKING_STATUS_CONFLICT") {
      return NextResponse.json({ error: "Booking is not in a state for this action. Refresh and try again." }, { status: 409 });
    }
    console.error("Error processing staff booking action:", error);
    return NextResponse.json({ error: "Unable to update booking" }, { status: 500 });
  }
}
