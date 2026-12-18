'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { formatPrice, formatDate } from '@/lib/utils';

type Booking = {
  id: string;
  bookingCode: string;
  status: string;
  checkInDate: Date;
  checkOutDate: Date;
  totalPrice: number;
  items: { room: { roomNumber: string } }[];
  payment?: { status: string; amount: number };
};

export function GuestBookingsClient() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    try {
      const res = await fetch('/api/guest/bookings');
      if (!res.ok) throw new Error('Failed to load bookings');
      const data = await res.json();
      setBookings(data.bookings);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to load your bookings.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <p role="status" className="rounded-xl border border-stayease-border bg-white p-6 text-sm text-slate-600">Loading bookings...</p>;
  if (error) return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">{error}</p>;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Bookings</h2>
        <Link href="/rooms" className="rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white hover:bg-stayease-primary/90">
          Book a Room
        </Link>
      </div>

      {bookings.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-slate-600">You don&apos;t have any bookings yet.</p>
          <Link href="/rooms" className="mt-4 inline-block rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white hover:bg-stayease-primary/90">
            Browse Rooms
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <Card key={booking.id} className="overflow-hidden">
              <div className="flex flex-wrap justify-between gap-4 border-b border-stayease-border p-5">
                <div>
                  <p className="text-sm text-slate-600">Booking Code</p>
                  <p className="font-mono text-lg font-bold">{booking.bookingCode}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Status</p>
                  <span className={`inline-block px-2 py-1 rounded text-sm font-semibold ${
                    booking.status === 'CONFIRMED' || booking.status === 'COMPLETED' ? 'bg-green-50 text-green-700' :
                    booking.status === 'CANCELLED' ? 'bg-red-50 text-red-700' :
                    booking.status === 'PENDING' ? 'bg-orange-50 text-orange-700' :
                    booking.status === 'CHECKED_IN' ? 'bg-blue-50 text-blue-700' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {booking.status}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 p-5 md:grid-cols-2">
                <div>
                  <p className="text-sm text-slate-600">Rooms</p>
                  <p className="font-semibold">{booking.items.map(i => i.room.roomNumber).join(', ')}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Check-in</p>
                  <p className="font-semibold">{formatDate(booking.checkInDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Check-out</p>
                  <p className="font-semibold">{formatDate(booking.checkOutDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Total Price</p>
                  <p className="font-semibold">{formatPrice(booking.totalPrice)}</p>
                </div>
              </div>

              {booking.payment && (
                <div className="border-t border-stayease-border bg-stayease-cream/50 p-5">
                  <p className="text-sm text-slate-600">Payment Status</p>
                  <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-1 ${
                    booking.payment.status === 'PAID' ? 'bg-green-100 text-green-800' :
                    booking.payment.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {booking.payment.status}
                  </span>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
