import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "bcryptjs";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const StaffUpdateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().trim().min(1).max(20).optional().nullable(),
  role: z.enum(["ADMIN", "MANAGER", "PETUGAS"]).optional(),
  shift: z.enum(["Morning", "Afternoon", "Night"]).nullable().optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(6).max(100).optional(),
}).strict();

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const denial = await requireAdmin();
  if (denial) return denial;

  try {
    const staff = await db.user.findUnique({
      where: { id: params.id },
      select: { id: true, email: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
    });
    if (!staff) {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }
    return NextResponse.json({ staff });
  } catch (error) {
    console.error("Error loading staff:", error);
    return NextResponse.json({ error: "Unable to load staff" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const denial = await requireAdmin();
  if (denial) return denial;

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const parsed = StaffUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid staff details" }, { status: 400 });
  }

  try {
    const updateData: Prisma.UserUpdateInput = { ...parsed.data };
    delete (updateData as Prisma.UserUpdateInput & { shift?: unknown }).shift;
    if (parsed.data.password) {
      updateData.password = await hash(parsed.data.password, 10);
    }

    const staff = await db.$transaction(async (transaction) => {
      const member = await transaction.user.update({
        where: { id: params.id },
        data: updateData,
        select: { id: true, email: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
      });
      const effectiveRole = parsed.data.role ?? member.role;
      if (effectiveRole === "PETUGAS" && parsed.data.shift) {
        await transaction.systemSettings.upsert({
          where: { key: `staff-shift:${member.id}` },
          create: { key: `staff-shift:${member.id}`, value: parsed.data.shift, description: "Staff shift" },
          update: { value: parsed.data.shift },
        });
      } else if (effectiveRole !== "PETUGAS") {
        await transaction.systemSettings.deleteMany({ where: { key: `staff-shift:${member.id}` } });
      }
      const shiftSetting = await transaction.systemSettings.findUnique({ where: { key: `staff-shift:${member.id}` }, select: { value: true } });
      return { ...member, shift: shiftSetting?.value ?? null };
    });
    return NextResponse.json({ staff });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }
    console.error("Error updating staff:", error);
    return NextResponse.json({ error: "Unable to update staff" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const denial = await requireAdmin();
  if (denial) return denial;

  try {
    // Keep historical booking and account records by deactivating rather than deleting.
    const session = await auth();
    if (session?.user?.id === params.id) {
      return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 });
    }

    await db.user.update({ where: { id: params.id }, data: { isActive: false } });
    return NextResponse.json({ success: true, isActive: false });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }
    console.error("Error deleting staff:", error);
    return NextResponse.json({ error: "Unable to delete staff" }, { status: 500 });
  }
}
