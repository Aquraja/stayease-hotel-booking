"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSession } from "next-auth/react";
import { BookingSchema } from "@/lib/schemas";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Alert, LoadingSpinner } from "@/components/ui/Feedback";
import Image from "next/image";

type RoomSummary = { id: string; roomNumber: string; price: number; maxGuests: number; images: string[]; roomType: { name: string } };
type Profile = { name: string; email: string; phone: string | null; address: string | null };

export function BookingForm({
  roomId,
  checkInDate: initialCheckIn,
  checkOutDate: initialCheckOut,
  guests: initialGuests
}: {
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  guests: string;
}) {
  const { data: session, status } = useSession();
  const [room, setRoom] = useState<RoomSummary | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checkInDate, setCheckInDate] = useState(initialCheckIn);
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOut);
  const [guests, setGuests] = useState(Number(initialGuests) || 1);
  const [specialRequests, setSpecialRequests] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!roomId) {
      setLoading(false);
      return;
    }
    Promise.all([
      fetch(`/api/rooms/${encodeURIComponent(roomId)}`).then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Kamar tidak ditemukan.");
        return data.room as RoomSummary;
      }),
      fetch("/api/users/profile").then(async (response) => {
        if (!response.ok) return null;
        const data = await response.json();
        return data.user as Profile;
      })
    ])
      .then(([roomData, profileData]) => { setRoom(roomData); setProfile(profileData); })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Informasi pemesanan gagal dimuat."))
      .finally(() => setLoading(false));
  }, [roomId]);

  const nights = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 0;
    return Math.max(0, Math.ceil((new Date(`${checkOutDate}T00:00:00`).getTime() - new Date(`${checkInDate}T00:00:00`).getTime()) / 86400000));
  }, [checkInDate, checkOutDate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!session?.user) {
      window.location.assign(`/login?callbackUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    const parsed = BookingSchema.safeParse({
      checkInDate: checkInDate ? new Date(`${checkInDate}T00:00:00.000Z`).toISOString() : "",
      checkOutDate: checkOutDate ? new Date(`${checkOutDate}T00:00:00.000Z`).toISOString() : "",
      totalGuests: guests,
      roomIds: roomId ? [roomId] : [],
      specialRequests: specialRequests || undefined
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Periksa kembali informasi pemesanan.");
      return;
    }
    if (nights < 1 || !room) {
      setError("Tanggal check-out harus setelah tanggal check-in.");
      return;
    }
    setSubmitting(true);
    try {
      const bookingResponse = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data)
      });
      const bookingData = await bookingResponse.json();
      if (!bookingResponse.ok) throw new Error(bookingData.error ?? "Pemesanan gagal dibuat.");

      const paymentResponse = await fetch(`/api/bookings/${bookingData.booking.id}/payment-init`, { method: "POST" });
      const paymentData = await paymentResponse.json();
      if (!paymentResponse.ok) {
        setSuccess(`Pemesanan ${bookingData.booking.bookingCode} berhasil dibuat. Pembayaran belum dapat dimulai: ${paymentData.error ?? "silakan hubungi hotel."}`);
        return;
      }
      if (!paymentData.redirectUrl) throw new Error("Tautan pembayaran tidak tersedia.");
      window.location.assign(paymentData.redirectUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pemesanan gagal. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading" || loading) return <main className="mx-auto max-w-3xl px-4"><LoadingSpinner label="Menyiapkan pemesanan..." /></main>;
  if (!roomId) return <main className="mx-auto max-w-3xl px-4 py-16"><Card className="p-8 text-center"><h1 className="text-2xl font-bold">Pilih kamar terlebih dahulu</h1><p className="mt-2 text-slate-600">Pilih kamar sebelum melanjutkan pemesanan.</p><Link href="/rooms" className="mt-5 inline-block font-semibold text-stayease-primary underline">Jelajahi kamar</Link></Card></main>;
  if (!room) return <main className="mx-auto max-w-3xl px-4 py-16"><Alert>{error || "Informasi kamar tidak tersedia."}</Alert><Link href="/rooms" className="mt-5 inline-block text-stayease-primary underline">Kembali ke daftar kamar</Link></main>;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href={`/rooms/${room.id}`} className="text-sm font-medium text-slate-600 hover:text-slate-900">← Kembali ke detail kamar</Link>
      <h1 className="mt-4 text-3xl font-bold">Konfirmasi pemesanan</h1>
      <p className="mt-2 text-slate-600">Periksa detail dan lengkapi permintaan khusus sebelum pembayaran.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <Card className="p-5 sm:p-7">
          {error && <div className="mb-5"><Alert>{error}</Alert></div>}
          {success && <div className="mb-5"><Alert kind="success">{success}</Alert></div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <h2 className="text-lg font-bold">Informasi tamu</h2>
              <p className="mt-1 text-sm text-slate-600">Detail akun Anda akan digunakan untuk reservasi.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Nama lengkap" name="guestName" value={profile?.name ?? session?.user?.name ?? ""} readOnly />
              <Input label="Email" name="guestEmail" value={profile?.email ?? session?.user?.email ?? ""} readOnly />
              <Input label="Nomor telepon" name="guestPhone" value={profile?.phone ?? ""} readOnly />
              <Input label="Alamat" name="guestAddress" value={profile?.address ?? ""} readOnly />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Check-in" name="checkInDate" type="date" value={checkInDate} onChange={(event) => setCheckInDate(event.target.value)} required />
              <Input label="Check-out" name="checkOutDate" type="date" min={checkInDate} value={checkOutDate} onChange={(event) => setCheckOutDate(event.target.value)} required />
              <Input label="Jumlah tamu" name="guests" type="number" min="1" max={room.maxGuests} value={guests} onChange={(event) => setGuests(Number(event.target.value))} required />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="specialRequests" className="block text-sm font-medium text-slate-700">Permintaan khusus (opsional)</label>
              <textarea id="specialRequests" value={specialRequests} onChange={(event) => setSpecialRequests(event.target.value)} maxLength={1000} rows={4} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" placeholder="Contoh: kebutuhan aksesibilitas atau perkiraan waktu kedatangan" />
            </div>
            <Button disabled={submitting || Boolean(success)} className="w-full">{submitting ? "Memproses..." : "Lanjutkan ke pembayaran"}</Button>
          </form>
        </Card>
        <Card className="h-fit p-5 sm:p-7">
          <div className="relative mb-5 h-44 overflow-hidden rounded-lg bg-stayease-border">
            <Image src={room.images?.[0] || "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85"} alt={`${room.roomType.name} room`} fill sizes="(max-width: 1024px) 100vw, 35vw" className="object-cover" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Ringkasan kamar</p>
          <h2 className="mt-3 text-xl font-bold">{room.roomType.name} · Kamar {room.roomNumber}</h2>
          <div className="mt-6 space-y-3 border-b border-slate-200 pb-5 text-sm">
            <div className="flex justify-between gap-4"><span className="text-slate-600">Check-in</span><span>{checkInDate || "Pilih tanggal"}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-600">Check-out</span><span>{checkOutDate || "Pilih tanggal"}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-600">Tamu</span><span>{guests}</span></div>
          </div>
          <div className="mt-5 flex justify-between text-sm"><span>{formatPrice(room.price)} × {nights} malam</span><span>{formatPrice(room.price * nights)}</span></div>
          <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 text-lg font-bold"><span>Total</span><span>{formatPrice(room.price * nights)}</span></div>
          <p className="mt-3 text-xs leading-5 text-slate-500">Pembayaran diproses dengan Midtrans setelah pemesanan berhasil dibuat.</p>
        </Card>
      </div>
    </main>
  );
}
