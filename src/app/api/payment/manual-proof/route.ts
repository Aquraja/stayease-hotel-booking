import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const MAX_PROOF_BYTES = 1_500_000;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Upload must be a multipart form" }, { status: 400 }); }
  const bookingId = form.get("bookingId");
  const file = form.get("proof");
  if (typeof bookingId !== "string" || !bookingId || !(file instanceof File)) return NextResponse.json({ error: "Booking and proof image are required" }, { status: 400 });
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return NextResponse.json({ error: "Upload a JPG, PNG, or WebP image" }, { status: 400 });
  if (file.size < 1 || file.size > MAX_PROOF_BYTES) return NextResponse.json({ error: "Proof image must be no larger than 1.5 MB" }, { status: 400 });

  try {
    const payment = await db.payment.findFirst({
      where: { bookingId, booking: { is: { userId: session.user.id, status: "PENDING" } } },
    });
    if (!payment) return NextResponse.json({ error: "Pending booking payment not found" }, { status: 404 });
    if (payment.transactionId) return NextResponse.json({ error: "A Midtrans transaction already exists for this booking" }, { status: 409 });

    let metadata: Record<string, unknown> = {};
    try { metadata = payment.metadata ? JSON.parse(payment.metadata) as Record<string, unknown> : {}; } catch { /* legacy empty metadata */ }
    if (metadata.origin === "MIDTRANS") return NextResponse.json({ error: "A Midtrans transaction already exists for this booking" }, { status: 409 });
    const bytes = Buffer.from(await file.arrayBuffer());
    const proofDataUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
    await db.payment.update({
      where: { id: payment.id },
      data: { status: "PENDING", metadata: JSON.stringify({ ...metadata, origin: "MANUAL", proofDataUrl }) },
    });
    return NextResponse.json({ received: true }, { status: 201 });
  } catch (error) {
    console.error("Error saving manual payment proof:", error);
    return NextResponse.json({ error: "Unable to save payment proof" }, { status: 500 });
  }
}
