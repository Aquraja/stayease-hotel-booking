import { Prisma, RoomStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { hasPermission, isAppRole } from "@/lib/roles";
import { db } from "@/lib/db";

const RoomUpdateSchema = z.object({
  roomNumber: z.string().trim().min(1).max(20),
  hotelId: z.string().min(1),
  roomTypeId: z.string().min(1),
  floor: z.number().int().min(0).max(100),
  status: z.nativeEnum(RoomStatus),
  description: z.string().trim().max(2000).nullable().optional(),
  price: z.number().finite().positive(),
  maxGuests: z.number().int().min(1).max(50),
  images: z.array(z.string().trim().min(1).max(2048)).max(20),
}).strict();

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAppRole(session.user.role) || !hasPermission(session.user.role, "rooms")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const denial = await requireAdmin();
  if (denial) return denial;

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  const parsed = RoomUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid room details" }, { status: 400 });
  }

  try {
    const room = await db.room.update({ where: { id: params.id }, data: parsed.data });
    return NextResponse.json({ room });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That room number already exists at this hotel" }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json({ error: "Select an existing hotel and room type" }, { status: 400 });
    }
    console.error("Error updating room:", error);
    return NextResponse.json({ error: "Unable to update room" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const denial = await requireAdmin();
  if (denial) return denial;

  try {
    const room = await db.room.findUnique({
      where: { id: params.id },
      select: { id: true, _count: { select: { bookingItems: true } } },
    });
    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    if (room._count.bookingItems > 0) {
      return NextResponse.json({ error: "Rooms with booking history cannot be deleted; change their status instead" }, { status: 409 });
    }
    await db.room.delete({ where: { id: room.id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json({ error: "This room has related records and cannot be deleted" }, { status: 409 });
    }
    console.error("Error deleting room:", error);
    return NextResponse.json({ error: "Unable to delete room" }, { status: 500 });
  }
}
