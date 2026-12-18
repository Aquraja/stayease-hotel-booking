"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { LoadingSpinner } from "@/components/ui/Feedback";

type FeaturedRoomRecord = {
  id: string;
  price: number;
  maxGuests: number;
  images: string[];
  roomType: { name: string };
};

export function FeaturedRooms() {
  const [rooms, setRooms] = useState<FeaturedRoomRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/rooms?page=1&pageSize=3", { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Featured rooms could not be loaded.");
        setRooms(data.rooms);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Featured rooms could not be loaded.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  if (loading) return <LoadingSpinner label="Loading featured rooms..." />;

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-stayease-border bg-white p-6 text-sm text-stayease-danger">
        {error}{" "}
        <Link href="/rooms" className="font-semibold text-stayease-primary underline underline-offset-4">
          Browse all rooms
        </Link>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="rounded-xl border border-stayease-border bg-white p-8 text-center">
        <p className="text-[18px] text-[#666666]">No rooms are available right now. Check back later</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => (
        <article
          key={room.id}
          className="group overflow-hidden rounded-xl border border-stayease-border bg-white transition duration-300 hover:shadow-[0_18px_42px_rgba(51,51,51,0.16)]"
        >
          <Link
            href={`/rooms/${encodeURIComponent(room.id)}`}
            className="block"
            aria-label={`View ${room.roomType.name}`}
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-stayease-border">
              {room.images[0] && (
                <Image
                  src={room.images[0]}
                  alt={room.roomType.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
              )}
            </div>
            <div className="p-6">
              <h3 className="font-serif text-2xl font-bold text-stayease-ink">
                {room.roomType.name}
              </h3>
              <p className="mt-2 text-sm text-[#666666]">
                {room.maxGuests} {room.maxGuests === 1 ? "guest" : "guests"}
              </p>
              <p className="mt-5 text-[28px] font-bold leading-tight text-stayease-primary">
                Rp {new Intl.NumberFormat("id-ID").format(room.price)}
                <span className="ml-1 text-xs font-normal text-[#666666]">/night</span>
              </p>
              <span className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-stayease-primary px-5 py-2 text-base font-semibold text-white transition-colors hover:brightness-90">
                View room
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
