'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatDate, formatPrice } from '@/lib/utils';
import type { AppRole } from '@/lib/roles';

type PaymentStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'REFUNDED';
type Payment = {
  id: string;
  amount: number;
  status: PaymentStatus;
  paymentMethod: string | null;
  transactionId: string | null;
  paidAt: string | null;
  createdAt: string;
  metadata: string | null;
  booking: { bookingCode: string; checkInDate: string; checkOutDate: string; user: { name: string | null } };
};
type PaymentMetadata = { origin?: string; midtransOrderId?: string; proofDataUrl?: string; proofUrl?: string };
type PaymentTrackingProps = { role: AppRole };

function parseMetadata(value: string | null): PaymentMetadata {
  if (!value) return {};
  try { return JSON.parse(value) as PaymentMetadata; } catch { return {}; }
}

function statusLabel(status: PaymentStatus) {
  if (status === 'PAID') return 'Verified';
  if (status === 'FAILED' || status === 'EXPIRED') return 'Rejected';
  if (status === 'PROCESSING') return 'Pending';
  return status === 'REFUNDED' ? 'Refunded' : 'Pending';
}

function statusStyle(status: PaymentStatus) {
  if (status === 'PAID') return 'bg-stayease-sageSoft text-stayease-sage';
  if (status === 'FAILED' || status === 'EXPIRED') return 'bg-stayease-danger/10 text-stayease-danger';
  return 'bg-stayease-goldSoft/60 text-stayease-goldDeep';
}

export function PaymentTrackingAdmin({ role }: PaymentTrackingProps) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState({ totalRevenue: 0, paidCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selected, setSelected] = useState<Payment | null>(null);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => { void loadPayments(); }, []);

  async function loadPayments() {
    try {
      const response = await fetch('/api/admin/payments');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Unable to load payments.');
      setPayments(data.payments as Payment[]);
      setStats({ totalRevenue: data.stats._sum.amount ?? 0, paidCount: data.stats._count });
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load payments.');
    } finally {
      setLoading(false);
    }
  }

  async function review(status: 'PAID' | 'FAILED') {
    if (!selected) return;
    setReviewing(true);
    try {
      const response = await fetch('/api/admin/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId: selected.id, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Unable to update payment.');
      setSelected(null);
      await loadPayments();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update payment.');
    } finally {
      setReviewing(false);
    }
  }

  const filtered = filterStatus === 'ALL' ? payments : payments.filter((payment) => payment.status === filterStatus);
  const selectedMetadata = selected ? parseMetadata(selected.metadata) : {};
  const isMidtrans = selected ? selectedMetadata.origin === 'MIDTRANS' || Boolean(selected.transactionId) : false;
  const midtransTransactionId = selected?.transactionId && selected.transactionId !== selected.booking.bookingCode
    ? selected.transactionId
    : null;
  const proofImage = selectedMetadata.proofDataUrl ?? selectedMetadata.proofUrl;

  if (loading) return <div className="h-48 animate-pulse rounded-xl bg-stayease-border/60" aria-label="Loading payments" />;

  return (
    <div className="space-y-5">
      {error && <p role="alert" className="rounded-lg border border-stayease-danger/20 bg-stayease-danger/5 px-4 py-3 text-sm text-stayease-danger">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5"><p className="text-sm text-stayease-inkSoft">Total Revenue (Verified)</p><p className="mt-2 text-3xl font-bold text-stayease-ink">{formatPrice(stats.totalRevenue)}</p></Card>
        <Card className="p-5"><p className="text-sm text-stayease-inkSoft">Verified payments</p><p className="mt-2 text-3xl font-bold text-stayease-ink">{stats.paidCount}</p></Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-stayease-border px-5 py-4"><h2 className="font-semibold text-stayease-ink">Payment transactions</h2></div>
        <div className="flex flex-wrap gap-2 border-b border-stayease-border px-5 py-3">{['ALL', 'PAID', 'PENDING', 'PROCESSING', 'FAILED', 'EXPIRED'].map((status) => <button key={status} type="button" onClick={() => setFilterStatus(status)} aria-pressed={filterStatus === status} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${filterStatus === status ? 'bg-stayease-ink text-white' : 'bg-stayease-canvas text-stayease-inkSoft hover:bg-stayease-goldSoft/50'}`}>{status === 'ALL' ? 'All' : statusLabel(status as PaymentStatus)}</button>)}</div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="border-b border-stayease-border bg-stayease-canvas text-left text-xs uppercase tracking-wide text-stayease-inkSoft"><tr><th className="px-4 py-3">Booking</th><th className="px-4 py-3">Guest</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Review</th></tr></thead>
            <tbody className="divide-y divide-stayease-border">{filtered.map((payment) => <tr key={payment.id} className="hover:bg-stayease-canvas/60">
              <td className="px-4 py-3 font-mono text-xs">{payment.booking.bookingCode}</td><td className="px-4 py-3">{payment.booking.user.name ?? 'Guest'}</td><td className="px-4 py-3 font-semibold">{formatPrice(payment.amount)}</td>
              <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(payment.status)}`}>{statusLabel(payment.status)}</span></td><td className="px-4 py-3 text-xs">{payment.paymentMethod ?? 'Awaiting payment'}</td><td className="px-4 py-3 text-xs">{formatDate(payment.paidAt ?? payment.createdAt)}</td>
              <td className="px-4 py-3"><button type="button" onClick={() => setSelected(payment)} className="rounded-full border border-stayease-border px-3 py-1.5 text-xs font-semibold text-stayease-ink hover:border-stayease-primary hover:bg-stayease-goldSoft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary">Proof / Review</button></td>
            </tr>)}</tbody>
          </table>
          {filtered.length === 0 && <p className="p-8 text-center text-sm text-stayease-inkSoft">No payments found for this status.</p>}
        </div>
      </Card>

      {selected && <div className="fixed inset-0 z-[80] flex justify-end">
        <button type="button" className="absolute inset-0 bg-stayease-ink/45" aria-label="Close payment review" onClick={() => setSelected(null)} />
        <aside role="dialog" aria-modal="true" aria-labelledby="payment-review-title" className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
          <header className="flex items-center justify-between border-b border-stayease-border px-6 py-5"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-stayease-primary">Payment Review</p><h2 id="payment-review-title" className="mt-1 text-xl font-bold text-stayease-ink">{selected.booking.bookingCode}</h2></div><button type="button" aria-label="Close payment review" onClick={() => setSelected(null)} className="rounded-lg p-2 text-stayease-inkSoft hover:bg-stayease-canvas"><X size={20} /></button></header>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <dl className="grid grid-cols-2 gap-4 rounded-xl border border-stayease-border bg-stayease-canvas p-4 text-sm"><div><dt className="text-xs text-stayease-inkSoft">Transfer amount</dt><dd className="mt-1 font-semibold text-stayease-ink">{formatPrice(selected.amount)}</dd></div><div><dt className="text-xs text-stayease-inkSoft">Current status</dt><dd className="mt-1"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(selected.status)}`}>{statusLabel(selected.status)}</span></dd></div></dl>
            {isMidtrans && <section className="rounded-xl border border-stayease-border p-4"><p className="text-sm font-semibold text-stayease-ink">{selected.status === 'PAID' ? `Paid via Midtrans${selected.paymentMethod ? ` (${selected.paymentMethod})` : ''}` : `Midtrans payment${selected.paymentMethod ? ` · ${selected.paymentMethod}` : ''}`}</p><p className="mt-2 break-all text-xs text-stayease-inkSoft">Transaction ID: {midtransTransactionId ?? 'Awaiting Midtrans transaction notification'}</p><p className="mt-3 text-xs leading-5 text-stayease-inkSoft">Status is read-only here and is updated by the verified Midtrans notification.</p></section>}
            {proofImage ? <section><p className="mb-2 text-sm font-semibold text-stayease-ink">Uploaded payment proof</p><div className="overflow-hidden rounded-xl border border-stayease-border bg-stayease-canvas"><Image src={proofImage} alt={`Payment proof for ${selected.booking.bookingCode}`} width={900} height={700} unoptimized className="h-auto max-h-[55vh] w-full object-contain" /></div></section> : !isMidtrans ? <div className="rounded-xl border border-dashed border-stayease-border p-6 text-center text-sm text-stayease-inkSoft">No proof image was attached to this manual payment.</div> : null}
          </div>
          {!isMidtrans && (selected.status === 'PENDING' || selected.status === 'PROCESSING') && <footer className="flex gap-3 border-t border-stayease-border px-6 py-4">{role !== 'PETUGAS' && <button type="button" onClick={() => void review('FAILED')} disabled={reviewing} className="h-11 flex-1 rounded-full border border-stayease-danger/30 bg-stayease-danger/5 text-sm font-semibold text-stayease-danger hover:bg-stayease-danger/10 disabled:opacity-60">Reject</button>}<button type="button" onClick={() => void review('PAID')} disabled={reviewing} className="h-11 flex-1 rounded-full bg-stayease-sage text-sm font-semibold text-white hover:bg-stayease-sage/90 disabled:opacity-60">{reviewing ? 'Saving...' : 'Verify'}</button></footer>}
        </aside>
      </div>}
    </div>
  );
}
