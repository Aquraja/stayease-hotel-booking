import { Prisma, RoomStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { hasPermission, isAppRole } from "@/lib/roles";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const RoomInputSchema = z.object({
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

export async function GET() {
  const denial = await requireAdmin();
  if (denial) return denial;

  try {
    const [rooms, hotels, roomTypes] = await Promise.all([
      db.room.findMany({
        include: { hotel: { select: { name: true } }, roomType: { select: { name: true } } },
        orderBy: [{ hotel: { name: "asc" } }, { roomNumber: "asc" }],
      }),
      db.hotel.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
      db.roomType.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    ]);
    return NextResponse.json({ rooms, hotels, roomTypes });
  } catch (error) {
    console.error("Error loading admin room data:", error);
    return NextResponse.json({ error: "Unable to load room management data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const denial = await requireAdmin();
  if (denial) return denial;

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  const parsed = RoomInputSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid room details" }, { status: 400 });
  }

  try {
    const room = await db.room.create({ data: parsed.data });
    return NextResponse.json({ room }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That room number already exists at this hotel" }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json({ error: "Select an existing hotel and room type" }, { status: 400 });
    }
    console.error("Error creating room:", error);
    return NextResponse.json({ error: "Unable to create room" }, { status: 500 });
  }
}
