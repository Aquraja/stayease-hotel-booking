'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { formatDate, formatPrice } from '@/lib/utils';

type Booking = {
  id: string;
  bookingCode: string;
  status: string;
  checkInDate: Date;
  checkOutDate: Date;
  totalPrice: number;
  user: { name: string; email: string };
  items: { room: { roomNumber: string } }[];
  payment?: { status: string; amount: number };
};

export function BookingManagementAdmin() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    try {
      const res = await fetch('/api/admin/bookings');
      if (!res.ok) throw new Error('Failed to load bookings');
      const data = await res.json();
      setBookings(data.bookings);
    } catch (error) {
      setMessage(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  }

  async function updateBookingStatus(bookingId: string, newStatus: string) {
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update booking');
      setMessage('Booking updated');
      loadBookings();
    } catch (error) {
      setMessage(`Error: ${error}`);
    }
  }

  const filtered = filterStatus === 'ALL' ? bookings : bookings.filter(b => b.status === filterStatus);

  if (loading) return <p>Loading bookings...</p>;

  return (
    <Card className="mt-7 overflow-hidden">
      <div className="border-b border-stayease-border px-5 py-4">
        <h2 className="font-semibold">Booking Management</h2>
        <p className="mt-1 text-sm text-slate-600">View and manage all bookings.</p>
      </div>

      {message && (
        <div className="animate-slide-up m-4 rounded-lg border border-stayease-border bg-blue-50 p-3 text-sm text-blue-800">
          {message}
        </div>
      )}

      <div className="border-b border-stayease-border px-5 py-3 flex gap-2 flex-wrap">
        {['ALL', 'PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3 py-1 rounded text-sm font-semibold ${
              filterStatus === status
                ? 'bg-stayease-primary text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-stayease-border bg-stayease-cream">
            <tr>
              <th className="px-4 py-2 text-left">Booking Code</th>
              <th className="px-4 py-2 text-left">Guest</th>
              <th className="px-4 py-2 text-left">Rooms</th>
              <th className="px-4 py-2 text-left">Check-in</th>
              <th className="px-4 py-2 text-left">Check-out</th>
              <th className="px-4 py-2 text-left">Total</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stayease-border">
            {filtered.map(booking => (
              <tr key={booking.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs">{booking.bookingCode}</td>
                <td className="px-4 py-3">
                  <p className="font-medium">{booking.user.name}</p>
                  <p className="text-xs text-slate-500">{booking.user.email}</p>
                </td>
                <td className="px-4 py-3 text-sm">{booking.items.map(i => i.room.roomNumber).join(', ')}</td>
                <td className="px-4 py-3 text-sm">{formatDate(booking.checkInDate)}</td>
                <td className="px-4 py-3 text-sm">{formatDate(booking.checkOutDate)}</td>
                <td className="px-4 py-3 font-semibold">{formatPrice(booking.totalPrice)}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                    booking.status === 'CONFIRMED' || booking.status === 'COMPLETED' ? 'bg-green-50 text-green-700' :
                    booking.status === 'CANCELLED' ? 'bg-red-50 text-red-700' :
                    booking.status === 'PENDING' ? 'bg-orange-50 text-orange-700' :
                    booking.status === 'CHECKED_IN' ? 'bg-blue-50 text-blue-700' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {booking.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <select
                    defaultValue={booking.status}
                    onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                    className="text-xs px-2 py-1 rounded border border-stayease-border"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="CHECKED_IN">CHECKED_IN</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-4 text-center text-slate-500">No bookings found</p>
        )}
      </div>
    </Card>
  );
}
