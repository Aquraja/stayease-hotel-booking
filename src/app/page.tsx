"use client";

import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { HeroBanner } from "@/components/home/HeroBanner";
import { SearchBox, type SearchValues } from "@/components/home/SearchBox";
import { RoomCard, type RoomCardProps } from "@/components/room/RoomCard";

const rooms: RoomCardProps[] = [
  {
    id: "deluxe-room",
    name: "Deluxe Room",
    rating: 4.9,
    bedType: "King bed",
    guests: 2,
    size: 32,
    price: 850000,
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80",
    features: ["Breakfast", "Free Wi-Fi"],
  },
  {
    id: "superior-room",
    name: "Superior Room",
    rating: 4.7,
    bedType: "Queen bed",
    guests: 2,
    size: 28,
    price: 650000,
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80",
    features: ["Breakfast", "Free Wi-Fi"],
  },
  {
    id: "executive-suite",
    name: "Executive Suite",
    rating: 4.9,
    bedType: "King bed",
    guests: 3,
    size: 48,
    price: 1450000,
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80",
    features: ["Breakfast", "Airport transfer", "Free Wi-Fi"],
  },
  {
    id: "family-room",
    name: "Family Room",
    rating: 4.8,
    bedType: "Twin beds",
    guests: 4,
    size: 42,
    price: 1150000,
    image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80",
    features: ["Breakfast", "Free Wi-Fi", "Family lounge"],
  },
];

export default function HomePage() {
  function handleSearch(values: SearchValues) {
    const params = new URLSearchParams({
      checkInDate: values.checkIn,
      checkOutDate: values.checkOut,
      guests: String(values.guests),
      rooms: String(values.rooms),
    });
    window.location.href = `/browse?${params.toString()}`;
  }

  return (
    <main className="min-h-screen bg-stayease-canvas">
      <Header />
      <HeroBanner />

      <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-6">
        <SearchBox onSearch={handleSearch} />
      </section>

      <section className="mx-auto max-w-7xl px-6 py-[60px]">
        <h2 className="text-heading text-stayease-ink">Find Your Perfect Stay</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {rooms.map((room) => (
            <RoomCard key={room.id} {...room} />
          ))}
        </div>
      </section>

      <footer className="border-t border-stayease-border bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-8 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="font-semibold text-stayease-ink">StayEase</Link>
          <p>© {new Date().getFullYear()} StayEase. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
