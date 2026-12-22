import { format } from "date-fns";
import { Card, PriceDisplay } from "@/components/ui";
import { BookingOrderSnapshot, calculateBookingOrder } from "@/lib/booking-addons";
import Image from "next/image";

export interface BookingSummaryProps {
  roomName: string;
  checkInDate: Date;
  checkOutDate: Date;
  nights: number;
  pricePerNight: number;
  guests?: number;
  taxPercentage?: number;
  order?: BookingOrderSnapshot;
  image?: string;
}

export function BookingSummary({
  roomName,
  checkInDate,
  checkOutDate,
  nights,
  pricePerNight,
  guests,
  taxPercentage = 10,
  order,
  image,
}: BookingSummaryProps) {
  const calculatedOrder = calculateBookingOrder(pricePerNight, nights, []);
  const summary = order ?? calculatedOrder;

  return (
    <Card className="space-y-4 border-stayease-border bg-stayease-canvas p-6 hover:shadow-sm">
      <div className="relative -mx-2 -mt-2 h-40 overflow-hidden rounded-lg bg-stayease-border">
        <Image src={image || "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85"} alt={`${roomName} room`} fill sizes="(max-width: 1024px) 100vw, 30vw" className="object-cover" />
      </div>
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
          <PriceDisplay amount={summary.roomSubtotal} size="sm" />
        </div>
        {summary.selectedAddons.map((addon) => (
          <div key={addon.id} className="flex items-center justify-between gap-4 text-sm">
            <span className="text-gray-600">{addon.name}{addon.billing === "per-night" ? ` (${nights} ${nights === 1 ? "night" : "nights"})` : ""}</span>
            <PriceDisplay amount={addon.lineTotal} size="sm" />
          </div>
        ))}
        {summary.addonsSubtotal > 0 && <div className="flex items-center justify-between gap-4 border-t border-stayease-border pt-3 text-sm font-medium">
          <span className="text-stayease-ink">Add-ons</span>
          <PriceDisplay amount={summary.addonsSubtotal} size="sm" />
        </div>}
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-gray-600">Tax &amp; service ({taxPercentage}%)</span>
          <PriceDisplay amount={summary.tax} size="sm" />
        </div>
      </section>

      <div className="border-t border-stayease-border" />

      <div className="flex items-center justify-between gap-4">
        <span className="text-heading font-semibold text-stayease-primary">Total</span>
        <PriceDisplay amount={summary.total} size="lg" highlight />
      </div>
    </Card>
  );
}

export default BookingSummary;
