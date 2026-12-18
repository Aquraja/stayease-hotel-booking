import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import bcrypt from "bcryptjs";

const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  phone: z.string().trim().max(30).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  currentPassword: z.string().optional().default(""),
  newPassword: z.string().optional().default(""),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, name: true, phone: true, address: true, role: true }
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Error loading user profile:", error);
    return NextResponse.json({ error: "Unable to load profile" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = profileSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid profile details" }, { status: 400 });
    }

    const { name, phone, address, currentPassword, newPassword } = parsed.data;
    if (Boolean(currentPassword) !== Boolean(newPassword)) {
      return NextResponse.json({ error: "Enter both current and new passwords to change your password" }, { status: 400 });
    }
    if (newPassword && newPassword.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters" }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { id: session.user.id }, select: { password: true } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (newPassword && !(await bcrypt.compare(currentPassword, user.password))) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }

    await db.user.update({
      where: { id: session.user.id },
      data: {
        name,
        phone: phone || null,
        address: address || null,
        ...(newPassword ? { password: await bcrypt.hash(newPassword, 12) } : {}),
      },
    });
    return NextResponse.json({ message: "Profile updated" });
  } catch (error) {
    console.error("Error updating user profile:", error);
    return NextResponse.json({ error: "Unable to update profile" }, { status: 500 });
  }
}
