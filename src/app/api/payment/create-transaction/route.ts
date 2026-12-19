import { NextResponse } from "next/server";
import { POST as initializeBookingPayment } from "@/app/api/bookings/[id]/payment-init/route";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || typeof (body as Record<string, unknown>).bookingId !== "string") {
    return NextResponse.json({ error: "bookingId is required" }, { status: 400 });
  }
  const bookingId = ((body as { bookingId: string }).bookingId).trim();
  if (!bookingId) return NextResponse.json({ error: "bookingId is required" }, { status: 400 });
  const result = await initializeBookingPayment(request, { params: { id: bookingId } });
  const payload = await result.json();
  return NextResponse.json({ ...payload, redirect_url: payload.redirectUrl }, { status: result.status });
}
