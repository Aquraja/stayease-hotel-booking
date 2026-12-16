import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export interface RoomCardProps {
  id: string;
  name: string;
  rating: number;
  bedType: string;
  guests: number;
  size: number;
  price: number;
  image: string;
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

  return (
    <Card className={`h-full overflow-hidden p-4 ${className}`}>
      <div className="h-[200px] overflow-hidden rounded-md bg-stayease-canvas">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={name} className="h-full w-full object-cover" />
      </div>
      <div className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-heading text-stayease-ink">{name}</h3>
          <p className="shrink-0 text-sm font-semibold text-stayease-primary">★ {rating.toFixed(1)}</p>
        </div>
        <p className="mt-2 text-caption text-gray-600">{bedType} • {guests} guests • {size} m²</p>
        <p className="mt-2 text-sm text-gray-700">{features.join(" • ")}</p>
        <p className="mt-4 text-heading text-stayease-primary">Rp {formattedPrice} <span className="text-sm font-normal text-gray-600">/ night</span></p>
        <div className="mt-4 flex w-full flex-col gap-2">
          <Link href={`/rooms/${id}`} className="w-full">
            <Button variant="secondary" className="w-full">View Details</Button>
          </Link>
          <Link href={`/guest/booking?roomId=${id}`} className="w-full">
            <Button className="w-full">Book Now</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
