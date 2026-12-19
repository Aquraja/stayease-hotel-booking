import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { BookingSchema } from "@/lib/schemas";
import { calculateNights, generateBookingCode } from "@/lib/utils";
import { calculateBookingOrder } from "@/lib/booking-addons";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = BookingSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid booking details" }, { status: 400 });
    }
    const validated = parsed.data;
    const checkInDate = new Date(validated.checkInDate);
    const checkOutDate = new Date(validated.checkOutDate);
    if (checkInDate >= checkOutDate) {
      return NextResponse.json({ error: "Check-out date must be after check-in date" }, { status: 400 });
    }

    const nights = calculateNights(checkInDate, checkOutDate);
    if (nights < 1) return NextResponse.json({ error: "Booking must include at least one night" }, { status: 400 });

    const booking = await db.$transaction(async (transaction) => {
      const rooms = await transaction.room.findMany({
        where: { id: { in: validated.roomIds }, status: "AVAILABLE" }
      });
      if (rooms.length !== validated.roomIds.length) throw new Error("Some rooms are not available");
      if (validated.totalGuests > rooms.reduce((capacity, room) => capacity + room.maxGuests, 0)) {
        throw new Error("Guest count exceeds room capacity");
      }

      const reservation = await transaction.room.updateMany({
        where: { id: { in: validated.roomIds }, status: "AVAILABLE" },
        data: { status: "RESERVED" }
      });
      if (reservation.count !== validated.roomIds.length) throw new Error("Some rooms are not available");

      const bookingItems = rooms.map((room) => ({
        roomId: room.id,
        price: room.price,
        nights
      }));
      const roomRate = bookingItems.reduce((sum, item) => sum + item.price, 0);
      const order = calculateBookingOrder(roomRate, nights, validated.addOnIds);
      const totalPrice = order.total;
      return transaction.booking.create({
        data: {
          bookingCode: generateBookingCode(),
          userId: session.user.id,
          checkInDate,
          checkOutDate,
          totalGuests: validated.totalGuests,
          totalPrice,
          status: "PENDING",
          specialRequests: validated.specialRequests,
          items: { create: bookingItems },
          payment: { create: { amount: totalPrice, status: "PENDING", metadata: JSON.stringify({ version: 1, order }) } }
        },
      include: { items: true, payment: { select: { id: true, amount: true, status: true, metadata: true } } }
      });
    });
    let order = null;
    try { order = booking.payment?.metadata ? JSON.parse(booking.payment.metadata).order ?? null : null; } catch { order = null; }
    return NextResponse.json({ booking: { ...booking, payment: booking.payment ? { id: booking.payment.id, amount: booking.payment.amount, status: booking.payment.status } : null }, order }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error.message === "Some rooms are not available" || error.message === "Guest count exceeds room capacity")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Error creating booking:", error);
    return NextResponse.json({ error: "Unable to create booking" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const bookings = await db.booking.findMany({
      where: { userId: session.user.id },
      include: { items: { include: { room: true } }, payment: { select: { amount: true, status: true, paymentMethod: true, paidAt: true, createdAt: true } } },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Error listing bookings:", error);
    return NextResponse.json({ error: "Unable to load bookings" }, { status: 500 });
  }
}
