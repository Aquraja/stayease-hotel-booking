import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const params = new URL(req.url).searchParams;
    const where: Prisma.RoomWhereInput = { status: "AVAILABLE" };
    const roomTypeId = params.get("roomTypeId");
    if (roomTypeId) where.roomTypeId = roomTypeId;
    const guests = params.get("guests");
    if (guests) {
      const minimumGuests = Number(guests);
      if (!Number.isInteger(minimumGuests) || minimumGuests < 1) {
        return NextResponse.json({ error: "Guest count must be a positive whole number" }, { status: 400 });
      }
      where.maxGuests = { gte: minimumGuests };
    }
    const minPrice = params.get("minPrice");
    const maxPrice = params.get("maxPrice");
    if (minPrice || maxPrice) {
      if ((minPrice && !Number.isFinite(Number(minPrice))) || (maxPrice && !Number.isFinite(Number(maxPrice)))) {
        return NextResponse.json({ error: "Invalid price filter" }, { status: 400 });
      }
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }
    const sort = params.get("sort") === "price_desc" ? "desc" : "asc";
    const checkInDate = params.get("checkInDate");
    const checkOutDate = params.get("checkOutDate");
    if (checkInDate || checkOutDate) {
      const checkIn = checkInDate ? new Date(checkInDate) : null;
      const checkOut = checkOutDate ? new Date(checkOutDate) : null;
      if (!checkIn || !checkOut || Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkIn >= checkOut) {
        return NextResponse.json({ error: "Provide a valid check-in and check-out date" }, { status: 400 });
      }
      where.bookingItems = {
        none: {
          booking: {
            status: { not: "CANCELLED" },
            checkInDate: { lt: checkOut },
            checkOutDate: { gt: checkIn }
          }
        }
      };
    }

    const page = Math.max(1, Number(params.get("page")) || 1);
    const pageSize = Math.min(24, Math.max(1, Number(params.get("pageSize")) || 9));
    const [rooms, total, roomTypes] = await Promise.all([
      db.room.findMany({
      where,
        include: { roomType: true, amenities: { include: { amenity: true } }, reviews: { select: { rating: true } } },
        orderBy: { price: sort },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      db.room.count({ where }),
      db.roomType.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
    ]);
    return NextResponse.json({
      rooms,
      roomTypes,
      pagination: { page, pageSize, total, pages: Math.max(1, Math.ceil(total / pageSize)) }
    });
  } catch (error) {
    console.error("Error fetching rooms:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
