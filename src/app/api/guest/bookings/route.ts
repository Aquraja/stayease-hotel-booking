import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return session;
}

export async function GET() {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const bookings = await db.booking.findMany({
      where: { userId: session.user.id },
      include: {
        items: { include: { room: true } },
        payment: { select: { amount: true, status: true, paymentMethod: true, paidAt: true, createdAt: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Error loading bookings:", error);
    return NextResponse.json({ error: "Unable to load bookings" }, { status: 500 });
  }
}
