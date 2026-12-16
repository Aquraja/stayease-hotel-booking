'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui';

interface RoomGalleryProps {
  images: string[];
  roomName: string;
}

export default function RoomGallery({ images, roomName }: RoomGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <Card className="p-0 overflow-hidden">
      <div className="space-y-3">
        {/* Main Image */}
        <div className="relative w-full h-[400px] rounded-lg overflow-hidden">
          <Image
            src={images[selectedIndex]}
            alt={`${roomName} - image ${selectedIndex + 1}`}
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* Thumbnails */}
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4">
          {images.map((image, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-pressed={index === selectedIndex}
              className={`relative h-20 cursor-pointer overflow-hidden rounded-md border-2 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary focus-visible:ring-offset-2 ${
                index === selectedIndex
                  ? 'border-stayease-primary'
                  : 'border-transparent bg-stayease-canvas hover:opacity-70'
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <Image
                src={image}
                alt={`${roomName} thumbnail ${index + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
