"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/Feedback";
import { formatPrice } from "@/lib/utils";
import { formatDateInput } from "@/lib/utils";
import { Pagination } from "@/components/ui/Pagination";

type Room = {
  id: string;
  roomNumber: string;
  description: string | null;
  price: number;
  maxGuests: number;
  images: string[];
  roomType: { id: string; name: string };
  reviews: { rating: number }[];
  amenities: { amenity: { name: string } }[];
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
  const [sort, setSort] = useState("price_asc");
  const [checkInDate, setCheckInDate] = useState(initialSearch.checkInDate);
  const [checkOutDate, setCheckOutDate] = useState(initialSearch.checkOutDate);
  const [guests, setGuests] = useState(initialSearch.guests || "2");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [language, setLanguage] = useState<"en" | "id">("en");

  useEffect(() => { if (window.localStorage.getItem("stayease-language") === "id") setLanguage("id"); const onStorage = () => setLanguage(window.localStorage.getItem("stayease-language") === "id" ? "id" : "en"); window.addEventListener("storage", onStorage); window.addEventListener("stayease-language-change", onStorage); return () => { window.removeEventListener("storage", onStorage); window.removeEventListener("stayease-language-change", onStorage); }; }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), pageSize: "9" });
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (roomTypeId) params.set("roomTypeId", roomTypeId);
    params.set("sort", sort);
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
  }, [page, minPrice, maxPrice, roomTypeId, sort, checkInDate, checkOutDate, guests]);

  const today = useMemo(() => formatDateInput(new Date()), []);

  function getRoomDetailHref(roomId: string) {
    const params = new URLSearchParams();
    if (checkInDate) params.set("checkInDate", checkInDate);
    if (checkOutDate) params.set("checkOutDate", checkOutDate);
    if (guests) params.set("guests", guests);
    const query = params.toString();
    return `/rooms/${encodeURIComponent(roomId)}${query ? `?${query}` : ""}`;
  }

  return (
    <main>
      <section className="mx-auto max-w-[1200px] px-6 py-12 sm:py-16">
        <h1 className="font-serif text-[42px] font-bold leading-[1.05] text-stayease-ink sm:text-[56px]">{language === "en" ? "Choose your room" : "Pilih kamar Anda"}</h1>
        <p className="mt-2 text-[18px] text-[#666666]">{language === "en" ? "Select a room that fits your stay." : "Pilih kamar yang sesuai dengan kebutuhan Anda."}</p>

        <div className="mt-8 grid grid-cols-1 items-end gap-3 rounded-xl border border-stayease-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-[150px] flex-1">
            <label htmlFor="checkIn" className="mb-1 block text-[12px] font-semibold uppercase text-[#666666]">Check-in</label>
            <input id="checkIn" type="date" min={today} value={checkInDate} onChange={(event) => { setCheckInDate(event.target.value); setPage(1); }} className="h-11 w-full rounded-lg border border-stayease-border bg-[#FBFBFA] px-3 text-sm text-stayease-ink" />
          </div>
          <div className="min-w-[150px] flex-1">
            <label htmlFor="checkOut" className="mb-1 block text-[12px] font-semibold uppercase text-[#666666]">Check-out</label>
            <input id="checkOut" type="date" min={checkInDate || today} value={checkOutDate} onChange={(event) => { setCheckOutDate(event.target.value); setPage(1); }} className="h-11 w-full rounded-lg border border-stayease-border bg-[#FBFBFA] px-3 text-sm text-stayease-ink" />
          </div>
          <div className="w-full sm:w-[150px]">
            <label htmlFor="guests" className="mb-1 block text-[12px] font-semibold uppercase text-[#666666]">Guests</label>
            <select id="guests" value={guests} onChange={(event) => { setGuests(event.target.value); setPage(1); }} className="h-11 w-full rounded-lg border border-stayease-border bg-[#FBFBFA] px-3 text-sm text-stayease-ink">
              {[1, 2, 3, 4, 5, 6].map((count) => <option key={count} value={count}>{count} {count === 1 ? "Guest" : "Guests"}</option>)}
            </select>
          </div>
          <label htmlFor="room-type" className="text-xs font-semibold text-stayease-ink">{language === "en" ? "Room type" : "Tipe kamar"}<select id="room-type" value={roomTypeId} onChange={(event) => { setRoomTypeId(event.target.value); setPage(1); }} className="mt-1 h-11 w-full rounded-lg border border-stayease-border bg-white px-3 text-sm"><option value="">{language === "en" ? "All room types" : "Semua tipe kamar"}</option>{roomTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
          <label htmlFor="min-price" className="text-xs font-semibold text-stayease-ink">Min price<input id="min-price" type="number" min="0" value={minPrice} onChange={(event) => { setMinPrice(event.target.value); setPage(1); }} className="mt-1 h-11 w-full rounded-lg border border-stayease-border px-3 text-sm" placeholder="Any" /></label>
          <label htmlFor="max-price" className="text-xs font-semibold text-stayease-ink">Max price<input id="max-price" type="number" min="0" value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1); }} className="mt-1 h-11 w-full rounded-lg border border-stayease-border px-3 text-sm" placeholder="Any" /></label>
          <label htmlFor="sort-price" className="text-xs font-semibold text-stayease-ink">Sort by price<select id="sort-price" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="mt-1 h-11 w-full rounded-lg border border-stayease-border bg-white px-3 text-sm"><option value="price_asc">Lowest first</option><option value="price_desc">Highest first</option></select></label>
          <button type="button" onClick={() => { setCheckInDate(""); setCheckOutDate(""); setGuests("2"); setRoomTypeId(""); setMinPrice(""); setMaxPrice(""); setSort("price_asc"); setPage(1); }} className="h-11 rounded-lg border border-stayease-border bg-white px-5 text-sm font-semibold text-stayease-ink hover:bg-stayease-canvas">{language === "en" ? "Reset filters" : "Atur ulang filter"}</button>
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
                  <article key={room.id} className="group h-full overflow-hidden rounded-card border border-stayease-border bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                      <Link href={getRoomDetailHref(room.id)} className="block">
                      <div className="relative h-[220px] overflow-hidden bg-stayease-canvas">
                        <Image src={room.images[0] || `https://images.unsplash.com/photo-${["1631049307264-da0ec9d70304", "1590490359683-658d3d23f972", "1611892440504-42a792e24d32", "1566665797739-1674de7a421a"][room.roomNumber.length % 4]}?auto=format&fit=crop&w=1000&q=85`} alt={room.roomType.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-300 group-hover:scale-105" />
                      </div>
                      <div className="p-6">
                        <h2 className="font-serif text-[24px] font-bold text-stayease-ink">{room.roomType.name} · Room {room.roomNumber}</h2>
                        {(room.roomType.name === "Studio Room" || room.roomType.name === "Honeymoon Suite") && <span className="mt-2 inline-flex rounded-full bg-stayease-goldSoft px-3 py-1 text-xs font-semibold text-stayease-goldDeep">{room.roomType.name === "Studio Room" ? "Budget Friendly" : "Romantic Pick"}</span>}
                        <p className="mt-2 text-sm text-stayease-ink/65">Up to {room.maxGuests} guests</p>
                        {room.amenities.length > 0 && <p className="mt-2 text-xs text-stayease-ink/60">{room.amenities.slice(0, 3).map(({ amenity }) => amenity.name).join(" · ")}</p>}
                        {room.description && <p className="mt-2 line-clamp-2 text-sm text-stayease-ink/65">{room.description}</p>}
                        {average !== null && <p className="mt-2 text-[13px] text-[#666666]">★ {average.toFixed(1)} · {room.reviews.length} reviews</p>}
                        <div className="mt-5 flex items-end justify-between gap-3">
                          <p className="text-[28px] font-bold text-stayease-primary">{formatPrice(room.price)}<span className="ml-1 text-[12px] font-normal text-[#666666]">/ night</span></p>
                          <span className="inline-flex min-h-10 items-center rounded-lg border border-stayease-border px-4 text-sm font-semibold text-stayease-ink">View details</span>
                        </div>
                      </div>
                      </Link>
                      <div className="px-6 pb-5"><Link href={`/booking?roomId=${encodeURIComponent(room.id)}${checkInDate ? `&checkInDate=${encodeURIComponent(checkInDate)}` : ""}${checkOutDate ? `&checkOutDate=${encodeURIComponent(checkOutDate)}` : ""}&guests=${encodeURIComponent(guests)}`} className="inline-flex min-h-10 items-center rounded-lg bg-stayease-primary px-4 text-sm font-semibold text-white hover:brightness-95">Book now</Link></div>
                    </article>
                );
              })}
            </div>
            <Pagination className="mt-8" currentPage={page} totalPages={pages} onPageChange={setPage} />
          </>
        )}
      </section>
    </main>
  );
}
