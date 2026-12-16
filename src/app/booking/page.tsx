'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header, Footer } from '@/components/layout';
import GuestForm, { GuestFormData } from '@/components/booking/GuestForm';
import BookingSummary from '@/components/booking/BookingSummary';
import PaymentMethod, { PaymentMethodType } from '@/components/booking/PaymentMethod';
import BookingConfirmation from '@/components/booking/BookingConfirmation';

type Step = 'guest-info' | 'payment' | 'confirmation';

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState<Step>('guest-info');
  const [guestData, setGuestData] = useState<GuestFormData | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('bank');
  const [bookingId, setBookingId] = useState('');

  // Get params from URL
  const roomId = searchParams.get('roomId') || 'luxury-suite-1';
  const checkInDate = searchParams.get('checkInDate') || '2026-12-12';
  const checkOutDate = searchParams.get('checkOutDate') || '2026-12-14';
  const guests = parseInt(searchParams.get('guests') || '2');

  // Calculate nights
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));

  // Mock room data
  const roomData = {
    name: 'Luxury Suite with Ocean View',
    price: 850000,
  };

  const totalPrice = roomData.price * nights;

  const handleGuestSubmit = (data: GuestFormData) => {
    setGuestData(data);
    setCurrentStep('payment');
  };

  const handlePaymentSelect = (method: PaymentMethodType) => {
    setPaymentMethod(method);
  };

  const handleSimulatePayment = (success: boolean) => {
    if (success) {
      // Generate booking ID
      const id = `SE-${new Date().getFullYear()}-${Math.floor(Math.random() * 100000)}`;
      setBookingId(id);
      setCurrentStep('confirmation');
    } else {
      alert('Payment simulation failed. Please try again.');
    }
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white py-8">
        <div className="mx-auto max-w-6xl px-6">
          {currentStep === 'guest-info' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <GuestForm onSubmit={handleGuestSubmit} />
              </div>
              <div>
                <BookingSummary
                  roomName={roomData.name}
                  checkInDate={new Date(checkInDate)}
                  checkOutDate={new Date(checkOutDate)}
                  nights={nights}
                  pricePerNight={roomData.price}
                />
              </div>
            </div>
          )}

          {currentStep === 'payment' && guestData && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">Guest Information</h2>
                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm">
                      <span className="font-semibold">Name:</span> {guestData.fullName}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold">Email:</span> {guestData.email}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold">Phone:</span> {guestData.phone}
                    </p>
                  </div>
                </div>
                <PaymentMethod
                  onMethodSelect={handlePaymentSelect}
                  onSimulate={handleSimulatePayment}
                />
              </div>
              <div>
                <BookingSummary
                  roomName={roomData.name}
                  checkInDate={new Date(checkInDate)}
                  checkOutDate={new Date(checkOutDate)}
                  nights={nights}
                  pricePerNight={roomData.price}
                />
              </div>
            </div>
          )}

          {currentStep === 'confirmation' && guestData && (
            <BookingConfirmation
              bookingId={bookingId}
              roomName={roomData.name}
              guestName={guestData.fullName}
              checkInDate={new Date(checkInDate)}
              checkOutDate={new Date(checkOutDate)}
              nights={nights}
              totalAmount={totalPrice}
              paymentStatus="paid"
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
