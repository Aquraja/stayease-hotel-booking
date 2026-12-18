'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { formatDate, formatPrice } from '@/lib/utils';

type Payment = {
  id: string;
  amount: number;
  status: string;
  paymentMethod?: string;
  paidAt?: Date;
  createdAt: Date;
  booking: {
    bookingCode: string;
    checkInDate: Date;
    checkOutDate: Date;
    user: { name: string };
  };
};

export function PaymentTrackingAdmin() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState({ totalRevenue: 0, paidCount: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    try {
      const res = await fetch('/api/admin/payments');
      if (!res.ok) throw new Error('Failed to load payments');
      const data = await res.json();
      setPayments(data.payments);
      setStats({
        totalRevenue: data.stats._sum.amount ?? 0,
        paidCount: data.stats._count,
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }

  const filtered = filterStatus === 'ALL' ? payments : payments.filter(p => p.status === filterStatus);

  if (loading) return <p>Loading payments...</p>;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <p className="text-sm text-slate-600">Total Revenue (Paid)</p>
          <p className="mt-2 text-3xl font-bold text-stayease-ink">{formatPrice(stats.totalRevenue)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-600">Successful Payments</p>
          <p className="mt-2 text-3xl font-bold text-stayease-ink">{stats.paidCount}</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-stayease-border px-5 py-4">
          <h2 className="font-semibold">Payment Transactions</h2>
        </div>

        <div className="border-b border-stayease-border px-5 py-3 flex gap-2 flex-wrap">
          {['ALL', 'PAID', 'PENDING', 'FAILED'].map(status => (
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
                <th className="px-4 py-2 text-left">Booking</th>
                <th className="px-4 py-2 text-left">Guest</th>
                <th className="px-4 py-2 text-left">Amount</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Method</th>
                <th className="px-4 py-2 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stayease-border">
              {filtered.map(payment => (
                <tr key={payment.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{payment.booking.bookingCode}</td>
                  <td className="px-4 py-3">{payment.booking.user.name}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(payment.amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                      payment.status === 'PAID' ? 'bg-green-100 text-green-800' :
                      payment.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">{payment.paymentMethod || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm">{payment.paidAt ? formatDate(payment.paidAt) : formatDate(payment.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="p-4 text-center text-slate-500">No payments found</p>
          )}
        </div>
      </Card>
    </div>
  );
}
