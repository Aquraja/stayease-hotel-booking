'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, PriceDisplay } from '@/components/ui';
import { formatDateInput } from '@/lib/utils';

interface BookingWidgetProps {
  roomId: string;
  roomName: string;
  price: number;
  initialSearch?: { checkInDate: string; checkOutDate: string; guests: string };
}

const TAX_PERCENTAGE = 0.1; // 10% tax

export default function BookingWidget({
  roomId,
  roomName,
  price,
  initialSearch,
}: BookingWidgetProps) {
  const router = useRouter();
  const [checkInDate, setCheckInDate] = useState(initialSearch?.checkInDate ?? '');
  const [checkOutDate, setCheckOutDate] = useState(initialSearch?.checkOutDate ?? '');
  const [guests, setGuests] = useState(Math.max(1, Number(initialSearch?.guests) || 1));

  const calculateNights = () => {
    if (!checkInDate || !checkOutDate) return 0;
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );
    return nights > 0 ? nights : 0;
  };

  const nights = calculateNights();
  const roomTotal = price * nights;
  const tax = Math.round(roomTotal * TAX_PERCENTAGE);
  const total = roomTotal + tax;

  const isValid = checkInDate && checkOutDate && nights > 0 && guests > 0;

  const handleBook = () => {
    if (!isValid) return;
    const params = new URLSearchParams({
      roomId,
      checkInDate,
      checkOutDate,
      guests: String(guests),
    });
    router.push(`/booking?${params.toString()}`);
  };

  return (
    <Card className="border border-slate-200 rounded-lg p-6 space-y-4 h-fit">
      <h2 className="text-lg font-semibold text-slate-900">{roomName}</h2>

      {/* Check-In */}
      <div>
        <label htmlFor="check-in-date" className="block text-sm font-semibold text-slate-900 mb-2">
          Check-In
        </label>
        <input
          id="check-in-date"
          type="date"
          min={formatDateInput(new Date())}
          value={checkInDate}
          onChange={(e) => setCheckInDate(e.target.value)}
          className="w-full rounded-md border border-stayease-border bg-white px-4 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-stayease-primary"
        />
      </div>

      {/* Check-Out */}
      <div>
        <label htmlFor="check-out-date" className="block text-sm font-semibold text-slate-900 mb-2">
          Check-Out
        </label>
        <input
          id="check-out-date"
          type="date"
          min={checkInDate || formatDateInput(new Date())}
          value={checkOutDate}
          onChange={(e) => setCheckOutDate(e.target.value)}
          className="w-full rounded-md border border-stayease-border bg-white px-4 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-stayease-primary"
        />
      </div>

      {/* Guests */}
      <div>
        <label htmlFor="guest-count" className="block text-sm font-semibold text-slate-900 mb-2">
          Guests
        </label>
        <select
          id="guest-count"
          value={guests}
          onChange={(e) => setGuests(parseInt(e.target.value))}
          className="w-full rounded-md border border-stayease-border bg-white px-4 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-stayease-primary"
        >
          {[1, 2, 3, 4, 5, 6].map((num) => (
            <option key={num} value={num}>
              {num} {num === 1 ? 'Guest' : 'Guests'}
            </option>
          ))}
        </select>
      </div>

      <div className="border-t border-slate-200" />

      {/* Price Breakdown */}
      <div className="space-y-3 text-sm">
        <p className="text-slate-700">Number of nights: {nights}</p>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-700">Room price:</span>
          <PriceDisplay amount={roomTotal} size="sm" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-700">Tax &amp; service:</span>
          <PriceDisplay amount={tax} size="sm" />
        </div>
        <div className="border-t border-slate-200" />
        <div className="flex items-center justify-between gap-3 font-bold text-stayease-primary">
          <span>Total:</span>
          <PriceDisplay amount={total} size="lg" highlight />
        </div>
      </div>

      {/* Book Button */}
      <Button
        type="button"
        onClick={handleBook}
        disabled={!isValid}
        className="w-full"
      >
        Book This Room
      </Button>
    </Card>
  );
}
