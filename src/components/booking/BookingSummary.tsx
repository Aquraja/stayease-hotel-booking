import { format } from "date-fns";
import { Card, PriceDisplay } from "@/components/ui";

export interface BookingSummaryProps {
  roomName: string;
  checkInDate: Date;
  checkOutDate: Date;
  nights: number;
  pricePerNight: number;
  guests?: number;
  taxPercentage?: number;
}

export function BookingSummary({
  roomName,
  checkInDate,
  checkOutDate,
  nights,
  pricePerNight,
  guests,
  taxPercentage = 10,
}: BookingSummaryProps) {
  const roomTotal = pricePerNight * nights;
  const tax = Math.round(roomTotal * (taxPercentage / 100));
  const total = roomTotal + tax;

  return (
    <Card className="space-y-4 border-stayease-border bg-stayease-canvas p-6 hover:shadow-sm">
      <section aria-labelledby="booking-summary-room">
        <h2 id="booking-summary-room" className="text-heading font-semibold text-stayease-ink">
          {roomName}
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          {format(checkInDate, "dd MMM")} - {format(checkOutDate, "dd MMM yyyy")} &bull;{" "}
          {nights} {nights === 1 ? "night" : "nights"}
          {guests ? ` · ${guests} ${guests === 1 ? "guest" : "guests"}` : ""}
        </p>
      </section>

      <div className="border-t border-stayease-border" />

      <section aria-label="Price breakdown" className="space-y-3">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-gray-600">
            Room price ({nights} {nights === 1 ? "night" : "nights"})
          </span>
          <PriceDisplay amount={roomTotal} size="sm" />
        </div>
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-gray-600">Tax &amp; service ({taxPercentage}%)</span>
          <PriceDisplay amount={tax} size="sm" />
        </div>
      </section>

      <div className="border-t border-stayease-border" />

      <div className="flex items-center justify-between gap-4">
        <span className="text-heading font-semibold text-stayease-primary">Total</span>
        <PriceDisplay amount={total} size="lg" highlight />
      </div>
    </Card>
  );
}

export default BookingSummary;
