import { db } from "@/lib/db";
import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";
import { ContactForm } from "@/components/common/contact-form";

export const dynamic = "force-dynamic";

export default async function HotelPage() {
  const hotel = await db.hotel.findFirst({ include: { amenities: { orderBy: { name: "asc" } } } });

  return (
    <SiteLayout>
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">StayEase</p>
        <h1 className="mt-2 text-4xl font-bold">{hotel?.name ?? "Tentang hotel kami"}</h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-600">{hotel?.description ?? "StayEase membantu Anda menemukan kamar yang nyaman dengan proses pemesanan yang mudah. Informasi hotel akan diperbarui setelah data hotel dikonfigurasi."}</p>

        <section className="mt-9">
          <h2 className="text-2xl font-bold">Fasilitas</h2>
          {hotel?.amenities.length ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {hotel.amenities.map((amenity) => <li key={amenity.id} className="rounded-xl border border-slate-200 bg-white p-4">{amenity.name}</li>)}
            </ul>
          ) : <p className="mt-3 text-slate-600">Informasi fasilitas akan segera tersedia.</p>}
        </section>

        <section className="mt-9 grid gap-5 md:grid-cols-2">
          <Card className="p-6">
            <h2 className="text-xl font-bold">Lokasi & waktu</h2>
            <p className="mt-4 text-slate-600">{hotel ? `${hotel.address}, ${hotel.city}, ${hotel.province}, ${hotel.country}${hotel.zipCode ? ` ${hotel.zipCode}` : ""}` : "Alamat hotel belum dikonfigurasi."}</p>
            <p className="mt-4 text-sm text-slate-600">Check-in: {hotel?.checkInTime ?? "14:00"} · Check-out: {hotel?.checkOutTime ?? "12:00"}</p>
            <p className="mt-1 text-sm text-slate-600">Layanan tamu mengikuti jadwal check-in dan check-out hotel.</p>
          </Card>
          <Card className="p-6">
            <h2 className="text-xl font-bold">Kontak & pertanyaan</h2>
            {hotel?.phone && <p className="mt-4 text-slate-600">Telepon: <a className="font-medium text-stayease-primary hover:underline" href={`tel:${hotel.phone}`}>{hotel.phone}</a></p>}
            {hotel?.email ? <><p className="mt-2 text-slate-600">Email: <a className="font-medium text-stayease-primary hover:underline" href={`mailto:${hotel.email}`}>{hotel.email}</a></p><ContactForm email={hotel.email} /></> : <p className="mt-4 text-slate-600">Kontak hotel belum dikonfigurasi.</p>}
          </Card>
        </section>
      </main>
    </SiteLayout>
  );
}
