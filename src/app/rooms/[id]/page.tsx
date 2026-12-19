import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { SiteLayout } from "@/components/common/SiteLayout";
import RoomGallery from "@/components/room/RoomGallery";

type DetailSearchParams = Record<string, string | string[] | undefined>;

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: DetailSearchParams;
}) {
  const room = await db.room.findUnique({
    where: { id: params.id },
    include: {
      roomType: { select: { id: true, name: true, description: true, maxGuests: true, basePrice: true } },
      amenities: { include: { amenity: true } },
    },
  });

  if (!room) notFound();

  const value = (key: string) => {
    const item = searchParams[key];
    return typeof item === "string" ? item : "";
  };
  const checkInDate = value("checkInDate");
  const checkOutDate = value("checkOutDate");
  const guests = value("guests") || "2";
  const checkIn = checkInDate ? new Date(`${checkInDate}T00:00:00.000Z`) : null;
  const checkOut = checkOutDate ? new Date(`${checkOutDate}T00:00:00.000Z`) : null;
  const validStay = Boolean(checkIn && checkOut && !Number.isNaN(checkIn.getTime()) && !Number.isNaN(checkOut.getTime()) && checkIn < checkOut);
  const overlappingBooking = validStay ? await db.bookingItem.findFirst({
    where: {
      roomId: room.id,
      booking: { is: { status: { not: "CANCELLED" }, checkInDate: { lt: checkOut! }, checkOutDate: { gt: checkIn! } } },
    },
    select: { id: true },
  }) : null;
  const available = room.status === "AVAILABLE" && !overlappingBooking;
  const guestCount = Number(guests);
  const guestSelectionValid = Number.isInteger(guestCount) && guestCount > 0 && guestCount <= room.maxGuests;
  return (
    <SiteLayout>
      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,.75fr)]">
          <section>
            {room.images.length ? <RoomGallery images={room.images} roomName={`${room.roomType.name}, room ${room.roomNumber}`} /> : <div className="grid min-h-[360px] place-items-center rounded-card border border-stayease-border bg-white p-8 text-center text-sm text-stayease-ink/60">No room photos have been added yet.</div>}
            <div className="pt-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-stayease-primary">Room {room.roomNumber}</p>
              <h1 className="mt-2 font-serif text-[56px] font-bold leading-tight text-stayease-ink">{room.roomType.name}</h1>
              {(room.description || room.roomType.description) && <p className="mt-4 max-w-[720px] text-base leading-7 text-stayease-ink/70">{room.description || room.roomType.description}</p>}
              <h2 className="mt-8 font-serif text-[24px] font-bold text-stayease-ink">Room overview</h2>
              <p className="mt-3 text-sm text-stayease-ink/70">Capacity: up to {room.maxGuests} guests</p>
              <h3 className="mt-6 font-semibold text-stayease-ink">Amenities</h3>
              {room.amenities.length ? <ul className="mt-3 flex flex-wrap gap-2">{room.amenities.map(({ amenity }) => <li key={amenity.id} className="rounded-full bg-stayease-canvas px-3 py-1.5 text-xs text-stayease-ink/75">{amenity.name}</li>)}</ul> : <p className="mt-2 text-sm text-stayease-ink/60">No room amenities are listed.</p>}
            </div>
          </section>

          <aside className="h-fit rounded-[12px] bg-white p-6 shadow-[0_4px_18px_rgba(51,51,51,0.08)] lg:sticky lg:top-24">
            <p className="text-[36px] font-bold text-stayease-primary">{formatPrice(room.price)} <span className="text-[12px] font-normal text-[#666666]">/ night</span></p>
            <p className={`mt-2 text-sm font-medium ${available ? "text-stayease-success" : "text-stayease-danger"}`}>{available ? "Available" : "Not available for the selected stay"}</p>
            <form action="/booking" className="mt-6 space-y-5">
              <input type="hidden" name="roomId" value={room.id} />
              <div>
                <label htmlFor="check-in" className="text-[12px] font-semibold uppercase text-[#666666]">Check-in</label>
                <input id="check-in" name="checkInDate" type="date" min={new Date().toISOString().slice(0, 10)} defaultValue={checkInDate} required className="mt-2 h-12 w-full rounded-lg border border-stayease-border px-4" />
              </div>
              <div>
                <label htmlFor="check-out" className="text-[12px] font-semibold uppercase text-[#666666]">Check-out</label>
                <input id="check-out" name="checkOutDate" type="date" min={checkInDate || new Date().toISOString().slice(0, 10)} defaultValue={checkOutDate} required className="mt-2 h-12 w-full rounded-lg border border-stayease-border px-4" />
              </div>
              <div>
                <label htmlFor="guests" className="text-[12px] font-semibold uppercase text-[#666666]">Guests</label>
                <select id="guests" name="guests" defaultValue={guestSelectionValid ? guests : "1"} className="mt-2 h-12 w-full rounded-lg border border-stayease-border px-4">
                  {Array.from({ length: room.maxGuests }, (_, index) => index + 1).map((count) => (
                    <option key={count} value={count}>{count} {count === 1 ? "Adult" : "Adults"}</option>
                  ))}
                </select>
              </div>
              <button type="submit" disabled={!available} className="h-12 w-full rounded-lg bg-stayease-primary text-[16px] font-bold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50">
                Book this room
              </button>
            </form>
          </aside>
        </div>
      </main>
    </SiteLayout>
  );
}
