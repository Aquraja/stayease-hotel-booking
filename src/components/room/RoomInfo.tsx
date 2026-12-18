'use client';

import { Card, PriceDisplay } from '@/components/ui';

interface RoomInfoProps {
  name: string;
  rating: number | null;
  bedType: string;
  guests: number;
  size?: number;
  price: number;
  amenities: string[];
  description: string;
}

export default function RoomInfo({
  name,
  rating,
  bedType,
  guests,
  size,
  price,
  amenities,
  description,
}: RoomInfoProps) {
  return (
    <Card className="border border-slate-200 rounded-lg p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
        <p className="font-semibold text-stayease-primary">{rating === null ? "New room" : `★ ${rating.toFixed(1)} / 5`}</p>
      </div>

      <div className="border-t border-slate-200" />

      {/* Specs */}
      <div>
        <p className="text-slate-700">
          {bedType} • {guests} {guests === 1 ? 'guest' : 'guests'}{size ? ` • ${size} m²` : ""}
        </p>
      </div>

      <div className="border-t border-slate-200" />

      {/* Description */}
      <div>
        <p className="text-slate-900">{description}</p>
      </div>

      <div className="border-t border-slate-200" />

      {/* Amenities */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-3">Amenities</h2>
        <p className="text-slate-700">{amenities.join(' • ')}</p>
      </div>

      <div className="border-t border-slate-200" />

      {/* Price */}
      <div className="space-y-1">
        <div className="flex flex-wrap items-baseline gap-1">
          <PriceDisplay amount={price} size="lg" highlight />
          <span className="text-sm text-slate-600">per night</span>
        </div>
        <p className="text-sm text-slate-600">Taxes included</p>
      </div>
    </Card>
  );
}
