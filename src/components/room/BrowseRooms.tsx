"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/Feedback";
import { formatPrice } from "@/lib/utils";

type Room = {
  id: string;
  roomNumber: string;
  description: string | null;
  price: number;
  maxGuests: number;
  images: string[];
  roomType: { id: string; name: string };
  reviews: { rating: number }[];
};

type RoomType = { id: string; name: string };

type InitialSearch = { checkInDate: string; checkOutDate: string; guests: string };

export function BrowseRooms({ initialSearch }: { initialSearch: InitialSearch }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [roomTypeId, setRoomTypeId] = useState("");
  const [checkInDate, setCheckInDate] = useState(initialSearch.checkInDate);
  const [checkOutDate, setCheckOutDate] = useState(initialSearch.checkOutDate);
  const [guests, setGuests] = useState(initialSearch.guests);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), pageSize: "9" });
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (roomTypeId) params.set("roomTypeId", roomTypeId);
    if (checkInDate && checkOutDate) {
      params.set("checkInDate", new Date(`${checkInDate}T00:00:00.000Z`).toISOString());
      params.set("checkOutDate", new Date(`${checkOutDate}T00:00:00.000Z`).toISOString());
    }
    if (guests) params.set("guests", guests);

    setLoading(true);
    setError("");
    fetch(`/api/rooms?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Kamar tidak dapat dimuat.");
        setRooms(data.rooms);
        setRoomTypes(data.roomTypes);
        setPages(data.pagination.pages);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Terjadi kesalahan saat memuat kamar.");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [page, minPrice, maxPrice, roomTypeId, checkInDate, checkOutDate, guests]);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  return (
    <main>
      <section className="bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">StayEase · Your Perfect Stay Awaits</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">Temukan ruang untuk beristirahat dengan tenang.</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">Pilih kamar yang tepat untuk perjalanan Anda, dengan informasi harga yang jelas dan reservasi mudah.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-7">
          <h2 className="text-2xl font-bold">Jelajahi kamar</h2>
          <p className="mt-1 text-slate-600">Sesuaikan pencarian untuk menemukan kamar terbaik.</p>
        </div>
        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
          <Input label="Check-in" name="checkIn" type="date" min={today} value={checkInDate} onChange={(event) => { setCheckInDate(event.target.value); setPage(1); }} />
          <Input label="Check-out" name="checkOut" type="date" min={checkInDate || today} value={checkOutDate} onChange={(event) => { setCheckOutDate(event.target.value); setPage(1); }} />
          <Input label="Jumlah tamu" name="guests" type="number" min="1" value={guests} onChange={(event) => { setGuests(event.target.value); setPage(1); }} />
          <Input label="Harga minimum" name="minPrice" type="number" min="0" placeholder="Rp 0" value={minPrice} onChange={(event) => { setMinPrice(event.target.value); setPage(1); }} />
          <Input label="Harga maksimum" name="maxPrice" type="number" min="0" placeholder="Tanpa batas" value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1); }} />
          <div className="space-y-1.5">
            <label htmlFor="roomType" className="block text-sm font-medium text-slate-700">Tipe kamar</label>
            <select id="roomType" value={roomTypeId} onChange={(event) => { setRoomTypeId(event.target.value); setPage(1); }} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
              <option value="">Semua tipe</option>
              {roomTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
            </select>
          </div>
        </div>

        {error ? <p role="alert" className="mt-6 rounded-lg bg-rose-50 p-4 text-rose-700">{error}</p> : loading ? <LoadingSpinner label="Mencari kamar..." /> : rooms.length === 0 ? (
          <Card className="mt-8 p-10 text-center">
            <h3 className="text-lg font-semibold">Belum ada kamar yang cocok</h3>
            <p className="mt-2 text-slate-600">Coba ubah filter harga, tanggal, atau tipe kamar.</p>
          </Card>
        ) : (
          <>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => {
                const average = room.reviews.length
                  ? room.reviews.reduce((sum, review) => sum + review.rating, 0) / room.reviews.length
                  : null;
                return (
                  <Link key={room.id} href={`/rooms/${room.id}`} className="group">
                    <Card className="h-full overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-md">
                      <div className="h-52 bg-gradient-to-br from-teal-100 via-slate-100 to-amber-100" style={room.images[0] ? { backgroundImage: `linear-gradient(0deg, #0f172a22, transparent), url("${room.images[0]}")`, backgroundPosition: "center", backgroundSize: "cover" } : undefined} />
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-teal-800">{room.roomType.name}</p>
                            <h3 className="mt-1 text-xl font-bold">Kamar {room.roomNumber}</h3>
                          </div>
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{room.maxGuests} tamu</span>
                        </div>
                        <p className="mt-3 line-clamp-2 min-h-10 text-sm text-slate-600">{room.description || "Kamar nyaman dengan fasilitas untuk menunjang waktu istirahat Anda."}</p>
                        <div className="mt-5 flex items-end justify-between">
                          <p className="text-sm text-slate-500">{average === null ? "Belum ada ulasan" : `★ ${average.toFixed(1)} · ${room.reviews.length} ulasan`}</p>
                          <p className="text-right font-bold">{formatPrice(room.price)}<span className="block text-xs font-normal text-slate-500">per malam</span></p>
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
            <div className="mt-8 flex items-center justify-center gap-4">
              <button type="button" className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Sebelumnya</button>
              <span className="text-sm text-slate-600">Halaman {page} dari {pages}</span>
              <button type="button" className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40" disabled={page >= pages} onClick={() => setPage((current) => current + 1)}>Berikutnya</button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
