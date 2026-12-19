import { NextResponse } from "next/server";
import { POST as initializeBookingPayment } from "@/app/api/bookings/[id]/payment-init/route";

export async function POST(request: Request) {
  let bookingId: unknown;
  try {
    ({ bookingId } = await request.json());
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  if (typeof bookingId !== "string" || !bookingId.trim()) {
    return NextResponse.json({ error: "bookingId is required" }, { status: 400 });
  }

  const result = await initializeBookingPayment(request, { params: { id: bookingId.trim() } });
  return result;
}
