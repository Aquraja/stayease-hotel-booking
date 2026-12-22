import { db } from "@/lib/db";
import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";
import { ContactForm } from "@/components/common/contact-form";
import { Wifi, Waves, Utensils, Dumbbell, CarFront, Clock3, ShieldCheck, Sparkles, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";
const defaultFacilities = [
  ["Kolam renang", Waves], ["Restoran & sarapan", Utensils], ["Wi-Fi gratis", Wifi], ["Pusat kebugaran", Dumbbell],
  ["Parkir tamu", CarFront], ["Resepsionis 24 jam", Clock3], ["Keamanan & kebersihan", ShieldCheck], ["Layanan kamar", Sparkles], ["Lokasi strategis", MapPin],
] as const;

export default async function HotelPage() {
  const hotel = await db.hotel.findFirst({ include: { amenities: { orderBy: { name: "asc" } } } });

  return (
    <SiteLayout>
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">StayEase</p>
        <h1 className="mt-2 text-4xl font-bold">{hotel?.name ?? "Tentang hotel kami"}</h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-600">{hotel?.description ?? "StayEase membantu Anda menemukan kamar yang nyaman dengan proses pemesanan yang mudah. Informasi hotel akan diperbarui setelah data hotel dikonfigurasi."}</p>

        <section id="facilities" className="mt-9 scroll-mt-24">
          <h2 className="text-2xl font-bold">Fasilitas hotel</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Kenyamanan lengkap untuk perjalanan bisnis maupun liburan keluarga.</p>
          {hotel?.amenities.length ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {hotel.amenities.map((amenity) => { const Icon = defaultFacilities.find(([name]) => amenity.name.toLowerCase().includes(name.toLowerCase().split(" ")[0]))?.[1] ?? Sparkles; return <li key={amenity.id} className="flex items-center gap-4 rounded-xl border border-stayease-border bg-white p-5 shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-lg bg-stayease-canvas text-stayease-primary"><Icon size={21}/></span><span className="font-semibold">{amenity.name}</span></li>; })}
            </ul>
          ) : <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{defaultFacilities.map(([name, Icon]) => <li key={name} className="flex items-center gap-4 rounded-xl border border-stayease-border bg-white p-5 shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-lg bg-stayease-canvas text-stayease-primary"><Icon size={21}/></span><span className="font-semibold">{name}</span></li>)}</ul>}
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
            <p className="mt-4 text-slate-600">Telepon: <a className="font-medium text-stayease-primary hover:underline" href={`tel:${hotel?.phone ?? "+62-21-1234567"}`}>{hotel?.phone ?? "+62-21-1234567"}</a></p>
            <p className="mt-2 text-slate-600">Email: <a className="font-medium text-stayease-primary hover:underline" href={`mailto:${hotel?.email ?? "info@stayease.local"}`}>{hotel?.email ?? "info@stayease.local"}</a></p>
            <ContactForm email={hotel?.email ?? "info@stayease.local"} />
          </Card>
        </section>
      </main>
    </SiteLayout>
  );
}
