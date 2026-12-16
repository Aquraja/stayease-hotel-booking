import { notFound } from 'next/navigation';
import { Footer, Header } from '@/components/layout';
import RoomGallery from '@/components/room/RoomGallery';
import RoomInfo from '@/components/room/RoomInfo';
import BookingWidget from '@/components/room/BookingWidget';

interface RoomDetailPageProps {
  params: {
    roomId: string;
  };
}

// Mock room data
const mockRooms: Record<
  string,
  {
    id: string;
    name: string;
    rating: number;
    bedType: string;
    guests: number;
    size: number;
    price: number;
    amenities: string[];
    description: string;
    images: string[];
  }
> = {
  'luxury-suite-1': {
    id: 'luxury-suite-1',
    name: 'Luxury Suite with Ocean View',
    rating: 4.9,
    bedType: 'King Bed',
    guests: 2,
    size: 32,
    price: 850000,
    amenities: [
      'Wi-Fi',
      'Air conditioning',
      'Smart TV',
      'Coffee maker',
      'Breakfast included',
    ],
    description:
      'Experience luxury and comfort in our stunning suite overlooking the ocean. Perfect for couples or small families seeking a memorable stay with premium amenities.',
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1584822261290-991b38693d1b?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1540932239986-310128078ceb?w=800&h=600&fit=crop',
    ],
  },
  'standard-room-1': {
    id: 'standard-room-1',
    name: 'Standard Room',
    rating: 4.5,
    bedType: 'Double Bed',
    guests: 2,
    size: 20,
    price: 450000,
    amenities: [
      'Wi-Fi',
      'Air conditioning',
      'Shower',
      'Desk',
      'Flat-screen TV',
    ],
    description:
      'Cozy and welcoming, our standard rooms offer everything you need for a comfortable stay at an affordable price.',
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1540932239986-310128078ceb?w=800&h=600&fit=crop',
    ],
  },
};

export default function RoomDetailPage({
  params: { roomId },
}: RoomDetailPageProps) {
  const room = mockRooms[roomId];
  if (!room) notFound();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr]">
            {/* Left Column: Gallery */}
            <section>
              <RoomGallery images={room.images} roomName={room.name} />
            </section>

            {/* Right Column: Info & Booking */}
            <aside className="space-y-6">
              <RoomInfo
                name={room.name}
                rating={room.rating}
                bedType={room.bedType}
                guests={room.guests}
                size={room.size}
                price={room.price}
                amenities={room.amenities}
                description={room.description}
              />
              <BookingWidget
                roomId={room.id}
                roomName={room.name}
                price={room.price}
              />
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
