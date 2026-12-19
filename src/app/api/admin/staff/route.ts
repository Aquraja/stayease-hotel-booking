import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "bcryptjs";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const StaffInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().trim().min(1).max(20).optional().nullable(),
  role: z.enum(["ADMIN", "MANAGER", "PETUGAS"]),
  shift: z.enum(["Morning", "Afternoon", "Night"]).optional(),
  isActive: z.boolean().default(true),
}).strict();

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
    const staff = await db.user.findMany({
      where: { role: { in: ["ADMIN", "MANAGER", "PETUGAS"] } },
      select: { id: true, email: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    const shiftSettings = await db.systemSettings.findMany({ where: { key: { startsWith: "staff-shift:" } } });
    const shifts = new Map(shiftSettings.map((setting) => [setting.key.slice("staff-shift:".length), setting.value]));
    return NextResponse.json({ staff: staff.map((member) => ({ ...member, shift: shifts.get(member.id) ?? null })) });
  } catch (error) {
    console.error("Error loading staff:", error);
    return NextResponse.json({ error: "Unable to load staff list" }, { status: 500 });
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

  const parsed = StaffInputSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid staff details" }, { status: 400 });
  }

  try {
    const hashedPassword = await hash(parsed.data.password, 10);
    const staff = await db.$transaction(async (transaction) => {
      const member = await transaction.user.create({
        data: {
          email: parsed.data.email,
          name: parsed.data.name,
          password: hashedPassword,
          phone: parsed.data.phone,
          role: parsed.data.role,
          isActive: parsed.data.isActive,
        },
        select: { id: true, email: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
      });
      if (parsed.data.shift && parsed.data.role === "PETUGAS") {
        await transaction.systemSettings.upsert({
          where: { key: `staff-shift:${member.id}` },
          create: { key: `staff-shift:${member.id}`, value: parsed.data.shift, description: "Staff shift" },
          update: { value: parsed.data.shift },
        });
      }
      return member;
    });
    return NextResponse.json({ staff: { ...staff, shift: parsed.data.role === "PETUGAS" ? parsed.data.shift ?? null : null } }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }
    console.error("Error creating staff:", error);
    return NextResponse.json({ error: "Unable to create staff account" }, { status: 500 });
  }
}
