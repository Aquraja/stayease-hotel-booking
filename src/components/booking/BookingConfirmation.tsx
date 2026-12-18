import Link from "next/link";
import { format } from "date-fns";
import { Button, Card, PriceDisplay, StatusBadge } from "@/components/ui";

export interface BookingConfirmationProps {
  bookingId: string;
  roomName: string;
  guestName: string;
  guests?: number;
  checkInDate: Date;
  checkOutDate: Date;
  nights: number;
  totalAmount: number;
  paymentStatus: "paid" | "pending";
}

export function BookingConfirmation({
  bookingId,
  roomName,
  guestName,
  guests,
  checkInDate,
  checkOutDate,
  nights,
  totalAmount,
  paymentStatus,
}: BookingConfirmationProps) {
  return (
    <Card className="mx-auto max-w-[600px] space-y-6 border-2 border-stayease-success p-8 hover:shadow-sm">
      <section className="text-center">
        <span
          aria-hidden="true"
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-2xl font-bold text-stayease-success"
        >
          ✓
        </span>
        <h1 className="mt-4 text-display text-stayease-success">BOOKING CONFIRMED</h1>
        <p className="mt-2 text-body text-gray-600">Your stay is booked!</p>
      </section>

      <section aria-label="Booking details" className="space-y-3 text-body">
        <p>
          <span className="font-semibold">Booking ID:</span> {bookingId}
        </p>
        <p>
          {roomName} &bull; StayEase Hotel
          {guests ? ` · ${guests} ${guests === 1 ? "guest" : "guests"}` : ""}
        </p>
        <p>
          {format(checkInDate, "dd MMM yyyy")} &ndash; {format(checkOutDate, "dd MMM yyyy")}{" "}
          &bull; {nights} {nights === 1 ? "night" : "nights"}
        </p>
        <p>
          <span className="font-semibold">Guest:</span> {guestName}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Payment:</span>
          <StatusBadge status={paymentStatus} />
          <PriceDisplay amount={totalAmount} size="sm" />
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-stayease-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2"
        >
          View My Booking
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-stayease-border bg-white px-5 py-2.5 text-sm font-semibold text-stayease-ink transition-colors hover:bg-stayease-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2"
        >
          Back to Homepage
        </Link>
      </div>
    </Card>
  );
}

export default BookingConfirmation;
