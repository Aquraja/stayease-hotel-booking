import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Footer, Header } from "@/components/layout";
import { Card } from "@/components/ui/Card";
import { RoomCard } from "@/components/room/RoomCard";
import RoomGallery from "@/components/room/RoomGallery";
import RoomInfo from "@/components/room/RoomInfo";
import BookingWidget from "@/components/room/BookingWidget";

const fallbackImages = [
  "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1584822261290-991b38693d1b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1540932239986-310128078ceb?auto=format&fit=crop&w=1200&q=80",
];

type SearchParams = { checkInDate: string; checkOutDate: string; guests: string };

export async function RoomDetailPage({ roomId, initialSearch }: { roomId: string; initialSearch?: SearchParams }) {
  const room = await db.room.findUnique({
    where: { id: roomId },
    include: {
      roomType: true,
      amenities: { include: { amenity: true } },
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      },
    },
  });
  if (!room) notFound();

  const [similarRooms, ratingResult] = await Promise.all([
    db.room.findMany({
      where: { id: { not: room.id }, status: "AVAILABLE", roomTypeId: room.roomTypeId },
      include: { roomType: true, amenities: { include: { amenity: true } }, reviews: { select: { rating: true } } },
      orderBy: { price: "asc" },
      take: 3,
    }),
    db.review.aggregate({ where: { roomId: room.id }, _avg: { rating: true } }),
  ]);
  const rating = ratingResult._avg.rating;
  const images = room.images.length >= 4 ? room.images : [...room.images, ...fallbackImages].slice(0, 4);
  const amenities = room.amenities.map(({ amenity }) => amenity.name);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-stayease-canvas">
        <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr]">
            <section aria-label="Room photo gallery"><RoomGallery images={images} roomName={`${room.roomType.name} ${room.roomNumber}`} /></section>
            <aside className="space-y-6">
              <RoomInfo
                name={`${room.roomType.name} · Room ${room.roomNumber}`}
                rating={rating}
                bedType={room.roomType.name}
                guests={room.maxGuests}
                price={room.price}
                amenities={amenities}
                description={room.description ?? `Enjoy a comfortable stay in this ${room.roomType.name.toLowerCase()} at StayEase Hotel Jakarta.`}
              />
              <BookingWidget roomId={room.id} roomName={room.roomType.name} price={room.price} initialSearch={initialSearch} />
            </aside>
          </div>
          <section className="mt-10" aria-labelledby="room-reviews">
            <h2 id="room-reviews" className="interactive-heading text-2xl font-bold text-stayease-ink">Guest reviews</h2>
            {room.reviews.length ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {room.reviews.map((review) => (
                  <Card key={review.id} className="animate-fade-in p-5">
                    <p className="text-sm font-semibold text-stayease-gold" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                    <p className="mt-3 font-semibold">{review.title ?? "A guest review"}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{review.comment ?? "No written comment."}</p>
                    <p className="mt-4 text-xs text-slate-500">{review.user.name}</p>
                  </Card>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-slate-600">No reviews yet. Be the first guest to share your experience.</p>}
          </section>
          {similarRooms.length > 0 && (
            <section className="mt-10" aria-labelledby="similar-rooms">
              <h2 id="similar-rooms" className="interactive-heading text-2xl font-bold text-stayease-ink">Similar rooms</h2>
              <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {similarRooms.map((similar) => {
                  const average = similar.reviews.length
                    ? similar.reviews.reduce((sum, review) => sum + review.rating, 0) / similar.reviews.length
                    : null;
                  return <RoomCard key={similar.id} id={similar.id} name={`${similar.roomType.name} · ${similar.roomNumber}`} rating={average} guests={similar.maxGuests} price={similar.price} image={similar.images[0]} features={similar.amenities.map(({ amenity }) => amenity.name)} />;
                })}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
