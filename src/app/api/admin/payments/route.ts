import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

export async function GET() {
  const denial = await requireAdmin();
  if (denial) return denial;

  try {
    const [payments, stats] = await Promise.all([
      db.payment.findMany({
        include: {
          booking: {
            select: {
              id: true,
              bookingCode: true,
              checkInDate: true,
              checkOutDate: true,
              user: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      db.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { status: "PAID" },
      }),
    ]);

    return NextResponse.json({ payments, stats });
  } catch (error) {
    console.error("Error loading payments:", error);
    return NextResponse.json({ error: "Unable to load payments" }, { status: 500 });
  }
}
