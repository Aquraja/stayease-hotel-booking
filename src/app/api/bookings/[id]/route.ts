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
        payment: true
      }
    });
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Error loading booking:", error);
    return NextResponse.json({ error: "Unable to load booking" }, { status: 500 });
  }
}
