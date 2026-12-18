"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { formatDateInput, formatPrice } from "@/lib/utils";

type RoomData = {
  id: string;
  roomNumber: string;
  description: string | null;
  price: number;
  maxGuests: number;
  images: string[];
  roomType: { name: string; description: string | null };
  hotel: { name: string; city: string; address: string };
  amenities: { amenity: { id: string; name: string } }[];
  reviews: { id: string; rating: number; title: string | null; comment: string | null; user: { name: string } }[];
};

interface RoomDetailProps {
  roomId: string;
  initialSearch?: { checkInDate: string; checkOutDate: string; guests: string };
}

export function RoomDetail({ roomId, initialSearch }: RoomDetailProps) {
  const [room, setRoom] = useState<RoomData | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [checkInDate, setCheckInDate] = useState(initialSearch?.checkInDate ?? "");
  const [checkOutDate, setCheckOutDate] = useState(initialSearch?.checkOutDate ?? "");
  const [guests, setGuests] = useState(Math.max(1, Number(initialSearch?.guests) || 1));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/rooms/${encodeURIComponent(roomId)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Kamar tidak ditemukan.");
        setRoom(data.room);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Kamar tidak dapat dimuat."))
      .finally(() => setLoading(false));
  }, [roomId]);

  if (loading) return <main className="mx-auto max-w-7xl px-4"><LoadingSpinner label="Memuat detail kamar..." /></main>;
  if (!room) return <main className="mx-auto max-w-7xl px-4 py-16"><p role="alert" className="text-stayease-danger">{error || "Kamar tidak ditemukan."}</p><Link className="mt-4 inline-block text-stayease-primary underline" href="/rooms">Kembali ke daftar kamar</Link></main>;

  const nights = checkInDate && checkOutDate
    ? Math.max(0, Math.ceil((new Date(`${checkOutDate}T00:00:00`).getTime() - new Date(`${checkInDate}T00:00:00`).getTime()) / 86400000))
    : 0;
  const subtotal = room.price * nights;
  const serviceFee = Math.round(subtotal * 0.1);
  const today = formatDateInput(new Date());
  const bookingUrl = `/booking?${new URLSearchParams({
    roomId: room.id,
    checkInDate,
    checkOutDate,
    guests: String(guests)
  })}`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link href="/rooms" className="text-sm font-medium text-slate-600 hover:text-slate-900">← Kembali ke kamar</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <div className="h-72 rounded-2xl bg-gradient-to-br from-stayease-cream via-white to-amber-100 shadow-sm sm:h-[440px]" style={room.images[imageIndex] ? { backgroundImage: `linear-gradient(0deg, #0f172a18, transparent), url("${room.images[imageIndex]}")`, backgroundPosition: "center", backgroundSize: "cover" } : undefined} />
          {room.images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{room.images.map((image, index) => <button key={`${image}-${index}`} aria-label={`Foto ${index + 1}`} type="button" onClick={() => setImageIndex(index)} className={`h-20 w-28 shrink-0 rounded-lg bg-cover bg-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary ${index === imageIndex ? "ring-2 ring-stayease-primary" : ""}`} style={{ backgroundImage: `url("${image}")` }} />)}</div>}
          <div className="mt-7">
            <p className="font-semibold text-stayease-primary">{room.roomType.name} · {room.hotel.name}</p>
            <h1 className="mt-2 text-display text-stayease-ink">Kamar {room.roomNumber}</h1>
            <p className="mt-2 text-slate-600">{room.hotel.address}, {room.hotel.city}</p>
            <p className="mt-6 leading-7 text-slate-700">{room.description || room.roomType.description || "Kamar nyaman yang dirancang untuk membantu Anda beristirahat dengan baik."}</p>
          </div>
          <section className="mt-8">
            <h2 className="text-heading text-stayease-ink">Fasilitas kamar</h2>
            {room.amenities.length ? <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{room.amenities.map(({ amenity }) => <li key={amenity.id} className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{amenity.name}</li>)}</ul> : <p className="mt-3 text-slate-600">Informasi fasilitas belum tersedia.</p>}
          </section>
          <section className="mt-9">
            <h2 className="text-xl font-bold">Ulasan tamu</h2>
            {room.reviews.length ? <div className="mt-4 space-y-3">{room.reviews.map((review) => <Card key={review.id} className="p-4"><p className="font-semibold">{review.user.name} <span className="ml-2 text-amber-600">{"★".repeat(review.rating)}</span></p>{review.title && <p className="mt-2 font-medium">{review.title}</p>}{review.comment && <p className="mt-1 text-sm leading-6 text-slate-600">{review.comment}</p>}</Card>)}</div> : <p className="mt-3 text-slate-600">Belum ada ulasan untuk kamar ini.</p>}
          </section>
        </section>

        <aside>
          <Card className="sticky top-24 p-5 sm:p-6">
            <p className="text-2xl font-bold text-stayease-ink">{formatPrice(room.price)}<span className="text-sm font-normal text-slate-500"> / malam</span></p>
            <p className="mt-1 text-sm text-slate-600">Maksimal {room.maxGuests} tamu</p>
            <div className="mt-5 space-y-4">
              <Input label="Check-in" name="checkInDate" type="date" min={today} value={checkInDate} onChange={(event) => setCheckInDate(event.target.value)} />
              <Input label="Check-out" name="checkOutDate" type="date" min={checkInDate || today} value={checkOutDate} onChange={(event) => setCheckOutDate(event.target.value)} />
              <Input label="Jumlah tamu" name="guests" type="number" min="1" max={room.maxGuests} value={guests} onChange={(event) => setGuests(Number(event.target.value))} />
            </div>
            {nights > 0 && (
              <div className="mt-5 space-y-3 border-t border-stayease-border pt-4 text-sm">
                <div className="flex justify-between gap-3 text-slate-600">
                  <span>{formatPrice(room.price)} × {nights} malam</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between gap-3 text-slate-600">
                  <span>Pajak &amp; layanan (10%)</span>
                  <span>{formatPrice(serviceFee)}</span>
                </div>
                <div className="flex justify-between gap-3 border-t border-stayease-border pt-3 font-semibold text-stayease-ink">
                  <span>Total</span>
                  <span>{formatPrice(subtotal + serviceFee)}</span>
                </div>
              </div>
            )}
            <Button className="mt-5 w-full" disabled={!checkInDate || !checkOutDate || nights < 1 || guests < 1 || guests > room.maxGuests} onClick={() => window.location.assign(bookingUrl)}>Pesan kamar</Button>
          </Card>
        </aside>
      </div>
    </main>
  );
}
