import Link from "next/link";
import { Card } from "@/components/ui/Card";

export interface RoomCardProps {
  id: string;
  name: string;
  rating: number | null;
  bedType?: string;
  guests: number;
  size?: number;
  price: number;
  image?: string;
  features: string[];
  className?: string;
}

export function RoomCard({
  id,
  name,
  rating,
  bedType,
  guests,
  size,
  price,
  image,
  features,
  className = "",
}: RoomCardProps) {
  const formattedPrice = new Intl.NumberFormat("id-ID").format(price);
  const roomPhoto = image || `https://images.unsplash.com/photo-${["1631049307264-da0ec9d70304", "1590490359683-658d3d23f972", "1611892440504-42a792e24d32", "1566665797739-1674de7a421a"][Math.abs(id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)) % 4]}?auto=format&fit=crop&w=1000&q=85`;
  const roomDetails = [
    bedType,
    `${guests} ${guests === 1 ? "guest" : "guests"}`,
    size ? `${size} m²` : undefined,
  ].filter(Boolean);
  const bookingParams = new URLSearchParams({ roomId: id });

  return (
    <Card className={`room-card group h-full overflow-hidden rounded-xl border-stayease-border p-0 transition duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl ${className}`}>
      <div className="relative h-[220px] overflow-hidden bg-stayease-border">
        {(
          // eslint-disable-next-line @next/next/no-img-element
          <img src={roomPhoto} alt={name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        )}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl font-bold leading-6 text-stayease-ink">{name}</h3>
        </div>
        <p className="mt-2 text-caption text-slate-600">{roomDetails.join(" · ")}</p>
        {features.length > 0 && (
          <ul className="mt-3 flex min-h-7 flex-wrap gap-2">
            {features.slice(0, 3).map((feature) => (
              <li key={feature} className="rounded-full bg-stayease-canvas px-2.5 py-1 text-xs text-slate-600">{feature}</li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xl font-bold text-stayease-primary">
          Rp {formattedPrice} <span className="text-sm font-normal text-gray-600">/ night</span>
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href={`/rooms/${encodeURIComponent(id)}`} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-stayease-border bg-white px-3 text-center text-sm font-semibold text-stayease-ink transition-colors hover:bg-stayease-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary">
            View room
          </Link>
          <Link href={`/booking?${bookingParams.toString()}`} className="animate-bounce-soft inline-flex min-h-11 items-center justify-center rounded-lg bg-stayease-primary px-3 text-center text-sm font-semibold text-white transition-colors hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2">
            Book Now
          </Link>
        </div>
      </div>
    </Card>
  );
}
