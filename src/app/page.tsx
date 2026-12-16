import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [rooms, reviews] = await Promise.all([
    db.room.findMany({
      where: { status: "AVAILABLE" },
      take: 4,
      orderBy: { createdAt: "desc" },
      include: { roomType: { select: { name: true } }, reviews: { select: { rating: true } } }
    }),
    db.review.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } }, room: { select: { roomNumber: true } } }
    })
  ]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <SiteLayout>
      <main>
        <section className="bg-slate-950 text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">StayEase · Your Perfect Stay Awaits</p>
              <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">Welcome to StayEase</h1>
              <p className="mt-5 max-w-xl text-lg text-slate-300">Temukan kamar yang tepat untuk perjalanan Anda, dengan pemesanan yang mudah dan nyaman.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/browse" className="rounded-lg bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-500">Browse All Rooms</Link>
                <Link href="/browse" className="rounded-lg border border-slate-500 px-5 py-3 font-semibold text-white hover:bg-white/10">Book Now</Link>
              </div>
            </div>
            <form action="/browse" className="grid gap-4 rounded-2xl bg-white p-5 text-slate-900 shadow-xl sm:grid-cols-2">
              <label className="text-sm font-medium">Check-in
                <input className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3" type="date" name="checkInDate" min={today} required />
              </label>
              <label className="text-sm font-medium">Check-out
                <input className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3" type="date" name="checkOutDate" min={today} required />
              </label>
              <label className="text-sm font-medium sm:col-span-2">Guests
                <input className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3" type="number" name="guests" min="1" defaultValue="1" required />
              </label>
              <button className="rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-700 sm:col-span-2" type="submit">Cari kamar</button>
            </form>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
          <Card className="p-5 text-center"><p className="text-3xl font-bold text-teal-800">1000+</p><p className="mt-1 text-sm text-slate-600">Happy Guests</p></Card>
          <Card className="p-5 text-center"><p className="text-3xl font-bold text-teal-800">{rooms.length}</p><p className="mt-1 text-sm text-slate-600">Kamar tersedia sekarang</p></Card>
          <Card className="p-5 text-center"><p className="text-3xl font-bold text-teal-800">StayEase</p><p className="mt-1 text-sm text-slate-600">Your Perfect Stay Awaits</p></Card>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div><p className="text-sm font-semibold uppercase tracking-widest text-teal-800">Pilihan untuk Anda</p><h2 className="mt-2 text-3xl font-bold">Featured rooms</h2></div>
            <Link href="/browse" className="text-sm font-semibold text-teal-800 hover:underline">Lihat semua kamar</Link>
          </div>
          {rooms.length ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {rooms.map((room) => {
                const average = room.reviews.length
                  ? room.reviews.reduce((total, review) => total + review.rating, 0) / room.reviews.length
                  : null;
                return (
                  <Link key={room.id} href={`/rooms/${room.id}`}>
                    <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:shadow-md">
                      <p className="text-sm font-medium text-teal-800">{room.roomType.name}</p>
                      <h3 className="mt-1 text-xl font-bold">Kamar {room.roomNumber}</h3>
                      <p className="mt-3 text-sm text-slate-600">{room.maxGuests} tamu · {average === null ? "Belum ada ulasan" : `★ ${average.toFixed(1)}`}</p>
                      <p className="mt-5 font-bold">{formatPrice(room.price)} <span className="text-xs font-normal text-slate-500">/ malam</span></p>
                    </Card>
                  </Link>
                );
              })}
            </div>
          ) : <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">Kamar pilihan akan ditampilkan di sini saat tersedia.</p>}
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <h2 className="text-3xl font-bold">Ulasan tamu</h2>
          {reviews.length ? (
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {reviews.map((review) => (
                <Card key={review.id} className="p-5">
                  <p className="text-amber-600" aria-label={`Rating ${review.rating} dari 5`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                  <p className="mt-3 font-semibold">{review.title || `Pengalaman menginap di kamar ${review.room.roomNumber}`}</p>
                  <p className="mt-2 text-sm text-slate-600">{review.comment || "Tamu memberikan penilaian untuk pengalaman menginapnya."}</p>
                  <p className="mt-4 text-sm font-medium text-slate-500">{review.user.name}</p>
                </Card>
              ))}
            </div>
          ) : <p className="mt-4 text-slate-600">Jadilah tamu pertama yang berbagi ulasan di StayEase.</p>}
        </section>
      </main>
    </SiteLayout>
  );
}
