import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const room = await db.room.findUnique({
      where: { id: params.id },
      include: {
        roomType: true,
        hotel: { select: { name: true, city: true, address: true } },
        amenities: { include: { amenity: { select: { id: true, name: true } } } },
        reviews: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "desc" }
        }
      }
    });
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    return NextResponse.json({ room });
  } catch (error) {
    console.error("Error fetching room details:", error);
    return NextResponse.json({ error: "Unable to load room details" }, { status: 500 });
  }
}
