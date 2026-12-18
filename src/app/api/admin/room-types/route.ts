import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const RoomTypeSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(1000).optional(),
  maxGuests: z.number().int().min(1).max(50),
  basePrice: z.number().finite().positive(),
}).strict();

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const parsed = RoomTypeSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid room type details" }, { status: 400 });
  }

  try {
    const roomType = await db.roomType.create({ data: parsed.data });
    return NextResponse.json({ roomType }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "A room type with this name already exists" }, { status: 409 });
    }
    console.error("Error creating admin room type:", error);
    return NextResponse.json({ error: "Unable to create room type" }, { status: 500 });
  }
}
