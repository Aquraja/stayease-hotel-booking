import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CarFront, Clock3, Dumbbell, MapPin, Utensils, Waves, Wifi } from "lucide-react";
import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StayEaseComponents";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

function facilityIcon(name: string) {
  const value = name.toLowerCase();
  if (value.includes("pool") || value.includes("swim")) return Waves;
  if (value.includes("wifi")) return Wifi;
  if (value.includes("restaurant") || value.includes("dining")) return Utensils;
  if (value.includes("fitness") || value.includes("gym")) return Dumbbell;
  if (value.includes("reception") || value.includes("service")) return Clock3;
  if (value.includes("parking")) return CarFront;
  return MapPin;
}

export default async function HomePage() {
  const hotel = await db.hotel.findFirst({ include: { amenities: { orderBy: { name: "asc" } } } });
  const [featuredRooms, reviews, galleryRooms] = await Promise.all([
    db.room.findMany({
      where: { status: "AVAILABLE" },
      include: { roomType: true, amenities: { include: { amenity: true } } },
      orderBy: { price: "asc" },
      take: 3,
    }),
    hotel ? db.review.findMany({
      where: { room: { is: { hotelId: hotel.id } } },
      include: { user: { select: { name: true } }, room: { include: { roomType: true } } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }) : Promise.resolve([]),
    db.room.findMany({ where: { status: "AVAILABLE" }, select: { id: true, images: true, roomType: { select: { name: true } } }, take: 8 }),
  ]);

  const amenities = hotel?.amenities ?? [];
  const gallery = galleryRooms.flatMap((room) => room.images.map((src) => ({ src, label: room.roomType.name }))).slice(0, 6);
  const address = hotel ? [hotel.address, hotel.city, hotel.province, hotel.country].filter(Boolean).join(", ") : "Hotel address has not been configured.";

  return (
    <SiteLayout>
      <main className="bg-stayease-canvas text-stayease-ink">
        <section className="relative isolate flex min-h-[560px] items-center overflow-hidden bg-stayease-ink text-white sm:min-h-[640px]">
          <Image src="https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=2000" alt="A welcoming hotel interior" fill priority sizes="100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-stayease-ink/85 via-stayease-ink/55 to-stayease-ink/15" />
          <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
            <p className="text-caption font-semibold uppercase tracking-[0.22em] text-[#E5D2A5]">{hotel?.name ?? "StayEase Hotel"} · Thoughtful hospitality</p>
            <h1 className="mt-5 max-w-3xl font-serif text-5xl font-bold leading-[1.04] sm:text-7xl">A considered stay, made effortless.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/85">{hotel?.description ?? "Settle into warm, considered spaces and attentive hospitality in Jakarta."}</p>
            <Link href="/rooms" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-button bg-stayease-primary px-6 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stayease-ink">Explore rooms <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </section>

        <section aria-label="Search available rooms" className="relative z-10 mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
          <form action="/rooms" className="grid gap-4 rounded-card border border-stayease-border bg-white p-5 shadow-xl sm:grid-cols-2 lg:grid-cols-[1fr_1fr_.8fr_auto] lg:items-end">
            <label className="text-caption font-medium text-stayease-ink">Check-in<input name="checkInDate" type="date" min={new Date().toISOString().slice(0, 10)} required className="mt-2 min-h-11 w-full rounded-lg border border-stayease-border px-3 text-sm" /></label>
            <label className="text-caption font-medium text-stayease-ink">Check-out<input name="checkOutDate" type="date" min={new Date().toISOString().slice(0, 10)} required className="mt-2 min-h-11 w-full rounded-lg border border-stayease-border px-3 text-sm" /></label>
            <label className="text-caption font-medium text-stayease-ink">Guests<select name="guests" defaultValue="2" className="mt-2 min-h-11 w-full rounded-lg border border-stayease-border bg-white px-3 text-sm">{[1,2,3,4,5,6].map((n) => <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>)}</select></label>
            <button className="min-h-11 rounded-button bg-stayease-primary px-6 text-sm font-semibold text-white hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2">Check availability</button>
          </form>
        </section>

        <section id="about" className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-caption font-semibold uppercase tracking-[0.18em] text-stayease-primary">Welcome to StayEase</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight sm:text-5xl">Comfort with a sense of place.</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-stayease-ink/70">{hotel?.description ?? "A welcoming base for discovering Jakarta, with considered comforts and friendly service."}</p>
            <Link href="/hotel" className="mt-6 inline-flex min-h-10 items-center gap-2 font-semibold text-stayease-primary hover:underline">Discover the hotel <ArrowRight size={16} /></Link>
          </div>
          <div className="relative min-h-72 overflow-hidden rounded-card bg-stayease-border sm:min-h-96">
            {gallery[0] ? <Image src={gallery[0].src} alt={`${gallery[0].label} at StayEase`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /> : <div className="grid h-full min-h-72 place-items-center text-sm text-stayease-ink/60">Hotel photos will appear here when room images are added.</div>}
          </div>
        </section>

        <section id="rooms" className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-caption font-semibold uppercase tracking-[0.18em] text-stayease-primary">Rooms & suites</p><h2 className="mt-2 font-serif text-4xl font-semibold">Find your kind of comfort.</h2></div><Link href="/rooms" className="font-semibold text-stayease-primary hover:underline">View all rooms</Link></div>
            {featuredRooms.length ? <div className="mt-8 grid gap-5 md:grid-cols-3">{featuredRooms.map((room) => <Card key={room.id} className="overflow-hidden p-0"><Link href={`/rooms/${encodeURIComponent(room.id)}`} className="group block"><div className="relative aspect-[4/3] bg-stayease-canvas">{room.images[0] ? <Image src={room.images[0]} alt={room.roomType.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-sm text-stayease-ink/50">Photo not available</div>}</div><div className="p-5"><h3 className="font-serif text-2xl font-semibold">{room.roomType.name}</h3><p className="mt-2 text-sm text-stayease-ink/65">Up to {room.maxGuests} guests{room.amenities.length ? ` · ${room.amenities.slice(0, 2).map(({ amenity }) => amenity.name).join(" · ")}` : ""}</p><p className="mt-5 text-lg font-semibold text-stayease-primary">{formatPrice(room.price)} <span className="text-xs font-normal text-stayease-ink/55">/ night</span></p></div></Link><div className="flex gap-2 px-5 pb-5"><Link href={`/rooms/${encodeURIComponent(room.id)}`} className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border border-stayease-border px-3 text-sm font-medium hover:bg-stayease-canvas">View details</Link><Link href={`/booking?roomId=${encodeURIComponent(room.id)}`} className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-stayease-primary px-3 text-sm font-semibold text-white hover:brightness-95">Book now</Link></div></Card>)}</div> : <EmptyState title="No available rooms" description="Rooms will appear here when the hotel inventory is available." />}
          </div>
        </section>

        <section id="facilities" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="text-center"><p className="text-caption font-semibold uppercase tracking-[0.18em] text-stayease-primary">Hotel facilities</p><h2 className="mt-2 font-serif text-4xl font-semibold">Thoughtful comforts, all around.</h2></div>
          {amenities.length ? <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{amenities.map((amenity) => { const Icon = facilityIcon(amenity.name); return <li key={amenity.id} className="rounded-card border border-stayease-border bg-white p-5"><Icon size={21} className="text-stayease-primary" aria-hidden="true"/><h3 className="mt-4 font-semibold">{amenity.name}</h3></li>; })}</ul> : <EmptyState title="Facility information coming soon" description="The hotel has not published its facilities yet." />}
          <p className="mt-5 text-center text-xs text-stayease-ink/55">Facility listings reflect the hotel information currently on file.</p>
        </section>

        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8"><p className="text-caption font-semibold uppercase tracking-[0.18em] text-stayease-primary">Offers & packages</p><h2 className="mt-2 font-serif text-4xl font-semibold">A little more from your stay.</h2><div className="mt-7"><EmptyState title="No current offers" description="There are no hotel packages published at this time. Browse available rooms for your dates." action={<Link href="/rooms" className="inline-flex min-h-10 items-center rounded-lg bg-stayease-primary px-4 text-sm font-semibold text-white">Browse rooms</Link>} /></div></div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-caption font-semibold uppercase tracking-[0.18em] text-stayease-primary">Gallery</p><h2 className="mt-2 font-serif text-4xl font-semibold">A glimpse of StayEase.</h2></div><Link href="/rooms" className="font-semibold text-stayease-primary hover:underline">Explore rooms</Link></div>{gallery.length ? <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">{gallery.map((image, index) => <div key={`${image.src}-${index}`} className={`relative min-h-40 overflow-hidden rounded-card bg-stayease-border ${index === 0 ? "col-span-2 row-span-2 min-h-80" : ""}`}><Image src={image.src} alt={`${image.label} gallery image ${index + 1}`} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" /></div>)}</div> : <EmptyState title="Gallery coming soon" description="Room images will appear here when they are added to the hotel inventory." />}</section>

        <section className="bg-white py-20"><div className="mx-auto max-w-7xl px-5 sm:px-8"><p className="text-caption font-semibold uppercase tracking-[0.18em] text-stayease-primary">Guest experiences</p><h2 className="mt-2 font-serif text-4xl font-semibold">Words from our guests.</h2>{reviews.length ? <div className="mt-8 grid gap-5 md:grid-cols-3">{reviews.map((review) => <Card key={review.id} className="p-6"><p className="text-sm leading-6 text-stayease-ink/75">{review.comment || "Guest rating"}</p><p className="mt-5 font-semibold">{review.user.name}</p><p className="mt-1 text-xs text-stayease-ink/55">{review.room.roomType.name} · {review.rating}/5</p></Card>)}</div> : <EmptyState title="Guest reviews coming soon" description="Published guest reviews will appear here." />}</div></section>

        <section className="mx-auto grid max-w-7xl gap-8 px-5 py-20 sm:px-8 md:grid-cols-2">
          <div><p className="text-caption font-semibold uppercase tracking-[0.18em] text-stayease-primary">Find us</p><h2 className="mt-2 font-serif text-4xl font-semibold">Your Jakarta stay starts here.</h2><p className="mt-4 flex items-start gap-2 text-sm leading-6 text-stayease-ink/70"><MapPin className="mt-1 shrink-0 text-stayease-primary" size={17}/>{address}</p>{hotel?.phone && <a className="mt-3 inline-block text-sm font-medium text-stayease-primary" href={`tel:${hotel.phone}`}>{hotel.phone}</a>}<Link href="/hotel" className="mt-5 block font-semibold text-stayease-primary hover:underline">Location & contact details</Link></div>
          <Card className="p-6"><h3 className="font-serif text-2xl font-semibold">Frequently asked questions</h3><details className="mt-5 border-b border-stayease-border py-4"><summary className="cursor-pointer font-medium">When can I check in and out?</summary><p className="mt-3 text-sm text-stayease-ink/65">Check-in: {hotel?.checkInTime ?? "Please contact the hotel"}. Check-out: {hotel?.checkOutTime ?? "Please contact the hotel"}.</p></details><details className="border-b border-stayease-border py-4"><summary className="cursor-pointer font-medium">What is the cancellation policy?</summary><p className="mt-3 text-sm text-stayease-ink/65">{hotel?.cancellationPolicy ?? "Please contact the hotel for cancellation terms."}</p></details><details className="py-4"><summary className="cursor-pointer font-medium">How do I find an available room?</summary><p className="mt-3 text-sm text-stayease-ink/65">Enter your stay dates and guest count above, or browse rooms and use the available filters.</p></details></Card>
        </section>
      </main>
    </SiteLayout>
  );
}
