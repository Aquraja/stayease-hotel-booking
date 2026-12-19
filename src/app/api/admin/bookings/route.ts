import { BookingStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasPermission, isAppRole } from "@/lib/roles";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "bookings")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

export async function GET() {
  const denial = await requireAdmin();
  if (denial) return denial;

  try {
    const bookings = await db.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { room: { select: { id: true, roomNumber: true } } } },
        payment: { select: { status: true, amount: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Error loading bookings:", error);
    return NextResponse.json({ error: "Unable to load bookings" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const denial = await requireAdmin();
  if (denial) return denial;

  let input: { bookingId?: string; status?: string };
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!input.bookingId || !input.status) {
    return NextResponse.json({ error: "Missing bookingId or status" }, { status: 400 });
  }

  const validStatuses = Object.values(BookingStatus);
  if (!validStatuses.includes(input.status as BookingStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    const booking = await db.booking.update({
      where: { id: input.bookingId },
      data: { status: input.status as BookingStatus },
      include: { user: { select: { name: true } }, items: { include: { room: true } } },
    });
    return NextResponse.json({ booking });
  } catch (error) {
    if ((error as any).code === "P2025") {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    console.error("Error updating booking:", error);
    return NextResponse.json({ error: "Unable to update booking" }, { status: 500 });
  }
}
