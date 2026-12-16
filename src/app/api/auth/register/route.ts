import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { db } from "@/lib/db";
import { RegisterSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  try {
    const parsed = RegisterSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid registration details" }, { status: 400 });
    }
    const validated = parsed.data;
    if (await db.user.findUnique({ where: { email: validated.email } })) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }
    const user = await db.user.create({
      data: {
        email: validated.email,
        name: validated.name,
        password: await hash(validated.password, 10),
        phone: validated.phone,
        address: validated.address,
        role: "GUEST"
      },
      select: { id: true, email: true, name: true, role: true }
    });
    return NextResponse.json({ message: "User created successfully", user }, { status: 201 });
  } catch (error) {
    console.error("Error registering user:", error);
    return NextResponse.json({ error: "Unable to register user" }, { status: 500 });
  }
}
