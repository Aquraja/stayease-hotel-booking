import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const HotelSettingsSchema = z.discriminatedUnion("section", [
  z.object({
    section: z.literal("hotel"),
    hotelId: z.string().min(1),
    name: z.string().trim().min(2).max(120),
    address: z.string().trim().min(3).max(240),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().min(5).max(30),
    description: z.string().trim().max(2000),
  }).strict(),
  z.object({
    section: z.literal("policies"),
    hotelId: z.string().min(1),
    checkInTime: z.string().regex(/^\d{2}:\d{2}$/),
    checkOutTime: z.string().regex(/^\d{2}:\d{2}$/),
    cancellationPolicy: z.string().trim().min(5).max(1000),
  }).strict(),
]);

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  const parsed = HotelSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid hotel settings" }, { status: 400 });
  }
  try {
    if (parsed.data.section === "hotel") {
      await db.hotel.update({
        where: { id: parsed.data.hotelId },
        data: {
          name: parsed.data.name,
          address: parsed.data.address,
          email: parsed.data.email,
          phone: parsed.data.phone,
          description: parsed.data.description,
        },
      });
    } else {
      await db.hotel.update({
        where: { id: parsed.data.hotelId },
        data: {
          checkInTime: parsed.data.checkInTime,
          checkOutTime: parsed.data.checkOutTime,
          cancellationPolicy: parsed.data.cancellationPolicy,
        },
      });
    }
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Error updating admin hotel settings:", error);
    return NextResponse.json({ error: "Unable to save hotel settings" }, { status: 500 });
  }
}
