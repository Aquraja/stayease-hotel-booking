'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header, Footer } from '@/components/layout';
import GuestForm, { GuestFormData } from '@/components/booking/GuestForm';
import BookingSummary from '@/components/booking/BookingSummary';
import PaymentMethod from '@/components/booking/PaymentMethod';
import { formatDateInput } from '@/lib/utils';
import { BOOKING_ADDONS, BookingAddonId, BookingOrderSnapshot, calculateBookingOrder } from '@/lib/booking-addons';
import { PriceDisplay } from '@/components/ui';
import Script from 'next/script';

type Step = 'guest-info' | 'payment';

type CheckoutRoom = {
  roomNumber: string;
  price: number;
  images: string[];
  roomType: { name: string };
};

function getDefaultDates() {
  const checkIn = new Date();
  const checkOut = new Date();
  checkOut.setDate(checkOut.getDate() + 1);
  return {
    checkInDate: formatDateInput(checkIn),
    checkOutDate: formatDateInput(checkOut),
  };
}

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const roomId = searchParams.get('roomId') || '';
  const defaultDates = getDefaultDates();
  const checkInDate = searchParams.get('checkInDate') || defaultDates.checkInDate;
  const checkOutDate = searchParams.get('checkOutDate') || defaultDates.checkOutDate;
  const guests = Math.max(1, Number(searchParams.get('guests')) || 1);
  const [currentStep, setCurrentStep] = useState<Step>('guest-info');
  const [guestData, setGuestData] = useState<GuestFormData | null>(null);
  const [bookingId, setBookingId] = useState('');
  const [paymentBookingId, setPaymentBookingId] = useState('');
  const [roomData, setRoomData] = useState<CheckoutRoom | null>(null);
  const [roomError, setRoomError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [creatingBooking, setCreatingBooking] = useState(false);
  const [startingPayment, setStartingPayment] = useState(false);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [selectedAddonIds, setSelectedAddonIds] = useState<BookingAddonId[]>([]);
  const [orderSnapshot, setOrderSnapshot] = useState<BookingOrderSnapshot | null>(null);
  const [manualProof, setManualProof] = useState<File | null>(null);
  const [submittingProof, setSubmittingProof] = useState(false);
  const [midtransResult, setMidtransResult] = useState<"paid" | "pending" | null>(null);

  useEffect(() => {
    if (!roomId) {
      setRoomError('Choose a room before continuing with your booking.');
      setLoadingRoom(false);
      return;
    }

    const controller = new AbortController();
    setLoadingRoom(true);
    setRoomError('');

    fetch(`/api/rooms/${encodeURIComponent(roomId)}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'The selected room could not be loaded.');
        setRoomData(data.room);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setRoomError(cause instanceof Error ? cause.message : 'The selected room could not be loaded.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingRoom(false);
      });

    return () => controller.abort();
  }, [roomId]);

  const checkIn = new Date(`${checkInDate}T00:00:00`);
  const checkOut = new Date(`${checkOutDate}T00:00:00`);
  const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  const validDates = Number.isFinite(nights) && nights > 0;
  const roomName = roomData ? `${roomData.roomType.name} · ${roomData.roomNumber}` : '';
  const pricePerNight = roomData?.price ?? 0;
  const currentOrder = orderSnapshot ?? calculateBookingOrder(pricePerNight, nights, selectedAddonIds);
  const handleGuestSubmit = async (data: GuestFormData) => {
    setCreatingBooking(true);
    setPaymentError('');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomIds: [roomId],
          checkInDate: checkIn.toISOString(),
          checkOutDate: checkOut.toISOString(),
          totalGuests: guests,
          specialRequests: data.specialRequest ?? '',
          addOnIds: selectedAddonIds,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Unable to create your booking.');
      setPaymentBookingId(result.booking.id);
      setBookingId(result.booking.bookingCode);
      const savedOrder = result.order as BookingOrderSnapshot | null;
      if (savedOrder) setOrderSnapshot(savedOrder);
      setGuestData(data);
      setCurrentStep('payment');
    } catch (cause) {
      setPaymentError(cause instanceof Error ? cause.message : 'Unable to create your booking.');
    } finally {
      setCreatingBooking(false);
    }
  };

  const handlePayWithMidtrans = async () => {
    if (!paymentBookingId) {
      setPaymentError('Create your booking before starting payment.');
      return;
    }
    setStartingPayment(true);
    setPaymentError('');
    try {
      const response = await fetch('/api/payment/create-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: paymentBookingId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Unable to start payment.');
      if (typeof result.token !== 'string') throw new Error('Midtrans did not return a payment token.');
      if (!window.snap) throw new Error('Secure payment is still loading. Please try again.');
      window.snap.pay(result.token, {
        onSuccess: () => { setMidtransResult("paid"); setStartingPayment(false); },
        onPending: () => { setMidtransResult("pending"); setStartingPayment(false); },
        onError: () => { setPaymentError('Midtrans could not complete the payment. Please try again.'); setStartingPayment(false); },
        onClose: () => { setStartingPayment(false); },
      });
    } catch (cause) {
      setPaymentError(cause instanceof Error ? cause.message : 'Unable to start payment.');
      setStartingPayment(false);
    }
  };

  const handleManualProof = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!paymentBookingId || !manualProof) {
      setPaymentError('Select a transfer proof image first.');
      return;
    }
    setSubmittingProof(true);
    setPaymentError('');
    try {
      const formData = new FormData();
      formData.set('bookingId', paymentBookingId);
      formData.set('proof', manualProof);
      const response = await fetch('/api/payment/manual-proof', { method: 'POST', body: formData });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Unable to submit transfer proof.');
      window.location.assign(`/booking/success?bookingCode=${encodeURIComponent(bookingId)}`);
    } catch (cause) {
      setPaymentError(cause instanceof Error ? cause.message : 'Unable to submit transfer proof.');
      setSubmittingProof(false);
    }
  };

  return (
    <>
      <Script
        src={process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true' ? 'https://app.midtrans.com/snap/snap.js' : 'https://app.sandbox.midtrans.com/snap/snap.js'}
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="afterInteractive"
      />
      <Header />
      <main className="min-h-screen bg-stayease-canvas px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="text-caption font-semibold uppercase tracking-[0.18em] text-stayease-primary">StayEase booking</p>
            <h1 className="mt-2 text-display text-stayease-ink">Complete your reservation</h1>
          </div>

          {loadingRoom ? (
            <div className="rounded-xl border border-stayease-border bg-white p-8 text-center text-sm text-slate-600">Loading your selected room…</div>
          ) : roomError ? (
            <div className="rounded-xl border border-stayease-border bg-white p-8">
              <p role="alert" className="text-sm text-stayease-danger">{roomError}</p>
              <Link href="/rooms" className="mt-4 inline-flex text-sm font-semibold text-stayease-primary hover:underline">Browse available rooms</Link>
            </div>
          ) : !validDates ? (
            <div className="rounded-xl border border-stayease-border bg-white p-8">
              <p role="alert" className="text-sm text-stayease-danger">Check-out must be after check-in. Return to the room details and choose valid dates.</p>
              <Link href={`/rooms/${encodeURIComponent(roomId)}`} className="mt-4 inline-flex text-sm font-semibold text-stayease-primary hover:underline">Choose dates</Link>
            </div>
          ) : roomData ? (
            <>
              <ol className="mb-8 grid grid-cols-3 gap-3 text-center text-xs font-semibold sm:text-sm" aria-label="Booking progress">
                {[
                  { id: 'guest-info', label: 'Guest details' },
                  { id: 'payment', label: 'Payment' },
                ].map((step, index) => {
                  const stepOrder = ['guest-info', 'payment'].indexOf(currentStep);
                  return (
                    <li key={step.id} className={`rounded-lg border px-3 py-3 ${index <= stepOrder ? 'border-stayease-primary/30 bg-stayease-cream text-stayease-primary' : 'border-stayease-border bg-white text-slate-400'}`}>
                      <span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-white text-xs">{index + 1}</span>
                      {step.label}
                    </li>
                  );
                })}
              </ol>

              {currentStep === 'guest-info' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                  <section className="lg:col-span-2">
                    <h2 className="mb-4 text-heading text-stayease-ink">Guest information</h2>
                    {paymentError && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-stayease-danger">{paymentError}</p>}
                    <GuestForm onSubmit={handleGuestSubmit} />
                    <section aria-labelledby="addons-heading" className="mt-7 overflow-hidden rounded-xl border border-stayease-border bg-white">
                      <div className="border-b border-stayease-border px-5 py-4">
                        <h3 id="addons-heading" className="text-lg font-semibold text-stayease-ink">Enhance your stay</h3>
                        <p className="mt-1 text-sm text-stayease-inkSoft">Add a few thoughtful extras to your reservation.</p>
                      </div>
                      <div className="divide-y divide-stayease-border">
                        {BOOKING_ADDONS.map((addon) => {
                          const checked = selectedAddonIds.includes(addon.id);
                          return <label key={addon.id} className={`flex cursor-pointer items-start gap-3 px-5 py-4 transition-colors ${checked ? 'bg-stayease-goldSoft/40' : 'bg-white hover:bg-stayease-canvas/70'}`}>
                            <input type="checkbox" checked={checked} onChange={(event) => setSelectedAddonIds((current) => event.target.checked ? [...current, addon.id] : current.filter((id) => id !== addon.id))} className="mt-1 h-4 w-4 rounded border-stayease-border accent-stayease-primary focus:ring-stayease-primary" />
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-stayease-ink">{addon.name}</span>
                              <span className="mt-1 block text-xs leading-5 text-stayease-inkSoft">{addon.description}{'note' in addon && addon.note ? <span className="mt-1 block font-medium text-stayease-primary">{addon.note}</span> : null}</span>
                            </span>
                            <span className="shrink-0 text-right"><PriceDisplay amount={addon.price} size="sm" /><span className="block text-xs text-stayease-inkSoft">{addon.billing === 'per-night' ? 'per night' : 'one-time'}</span></span>
                          </label>;
                        })}
                      </div>
                    </section>
                    {creatingBooking && <p role="status" className="mt-3 text-sm text-slate-600">Reserving your room...</p>}
                  </section>
                  <aside>
                    <BookingSummary roomName={roomName} checkInDate={checkIn} checkOutDate={checkOut} nights={nights} guests={guests} pricePerNight={pricePerNight} order={currentOrder} image={roomData.images?.[0]} />
                  </aside>
                </div>
              )}

              {currentStep === 'payment' && guestData && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                  <section className="lg:col-span-2">
                    <h2 className="mb-4 text-heading text-stayease-ink">Review guest information</h2>
                    <div className="mb-6 space-y-1 rounded-xl border border-stayease-border bg-white p-5 text-sm text-slate-700">
                      <p><span className="font-semibold text-stayease-ink">Name:</span> {guestData.fullName}</p>
                      <p><span className="font-semibold text-stayease-ink">Email:</span> {guestData.email}</p>
                      <p><span className="font-semibold text-stayease-ink">Phone:</span> {guestData.phone}</p>
                    </div>
                    <p className="mb-4 rounded-xl border border-stayease-border bg-white p-4 text-sm text-stayease-inkSoft">Your selected extras and total are saved with this booking and will carry through to payment and confirmation.</p>
                    <PaymentMethod onPay={handlePayWithMidtrans} loading={startingPayment} />
                    {midtransResult && <p role="status" className="mb-4 rounded-xl border border-stayease-border bg-white p-4 text-sm text-stayease-ink">{midtransResult === "paid" ? "Pembayaran berhasil. Unggah bukti atau tangkapan layar transaksi untuk arsip hotel sebelum melanjutkan." : "Pembayaran sedang diproses. Kamu tetap bisa mengunggah bukti transaksi di sini."}</p>}
                    <form onSubmit={handleManualProof} className="mt-4 rounded-xl border border-stayease-border bg-white p-5">
                      <h3 className="text-sm font-semibold text-stayease-ink">Unggah bukti pembayaran</h3>
                      <p className="mt-1 text-xs leading-5 text-stayease-inkSoft">Bukti akan tersimpan pada transaksi dan bisa dilihat tim admin/petugas. JPG, PNG, atau WebP maksimal 1,5 MB.</p>
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setManualProof(event.target.files?.[0] ?? null)} className="mt-4 block w-full text-sm text-stayease-inkSoft file:mr-3 file:rounded-full file:border-0 file:bg-stayease-canvas file:px-4 file:py-2 file:text-xs file:font-semibold file:text-stayease-ink hover:file:bg-stayease-goldSoft/60" />
                      <button type="submit" disabled={!manualProof || submittingProof} className="mt-4 min-h-10 rounded-full border border-stayease-border px-4 text-sm font-semibold text-stayease-ink transition hover:bg-stayease-canvas disabled:cursor-not-allowed disabled:opacity-50">{submittingProof ? 'Menyimpan bukti...' : 'Simpan bukti pembayaran'}</button>
                    </form>
                    {paymentError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-stayease-danger">{paymentError}</p>}
                    <p className="mt-3 text-xs text-slate-500">Booking reference: {bookingId}</p>
                  </section>
                  <aside>
                    <BookingSummary roomName={roomName} checkInDate={checkIn} checkOutDate={checkOut} nights={nights} guests={guests} pricePerNight={pricePerNight} order={orderSnapshot ?? currentOrder} image={roomData.images?.[0]} />
                  </aside>
                </div>
              )}

            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </>
  );
}
