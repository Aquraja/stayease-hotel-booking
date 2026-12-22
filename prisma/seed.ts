import { PrismaClient } from "@prisma/client";
import bcryptjs from "bcryptjs";

const db = new PrismaClient();
const { hash } = bcryptjs;

async function main() {
  try {
    // Create hotel
    const hotel = await db.hotel.findFirst({
      where: { name: "StayEase Jakarta" },
    });

    const hotelData = hotel || await db.hotel.create({
      data: {
        name: "StayEase Jakarta",
        description: "Modern hotel di pusat Jakarta",
        address: "Jl. Sudirman No. 1",
        city: "Jakarta",
        province: "DKI Jakarta",
        country: "Indonesia",
        zipCode: "12190",
        phone: "+62-21-1234567",
        email: "info@stayease.local",
      },
    });

    // Create room types
    const deluxe = await db.roomType.findFirst({
      where: { name: "Deluxe Room" },
    });

    const deluxeData = deluxe || await db.roomType.create({
      data: { name: "Deluxe Room", maxGuests: 2, basePrice: 500000 },
    });

    const suite = await db.roomType.findFirst({
      where: { name: "Suite Room" },
    });

    const suiteData = suite || await db.roomType.create({
      data: { name: "Suite Room", maxGuests: 4, basePrice: 1000000 },
    });

    const studioType = await db.roomType.upsert({
      where: { name: "Studio Room" },
      update: { description: "Single/queen bed · 20 m² · Work desk, compact kitchenette · Budget Friendly", maxGuests: 1, basePrice: 480000 },
      create: { name: "Studio Room", description: "Single/queen bed · 20 m² · Work desk, compact kitchenette · Budget Friendly", maxGuests: 1, basePrice: 480000 },
    });
    const twinType = await db.roomType.upsert({
      where: { name: "Twin Room" },
      update: { description: "2 single beds · 28 m² · City view, work desk", maxGuests: 2, basePrice: 700000 },
      create: { name: "Twin Room", description: "2 single beds · 28 m² · City view, work desk", maxGuests: 2, basePrice: 700000 },
    });
    const honeymoonType = await db.roomType.upsert({
      where: { name: "Honeymoon Suite" },
      update: { description: "King bed · 2 guests · 40 m² · Private balcony, jacuzzi · Romantic Pick", maxGuests: 2, basePrice: 1650000 },
      create: { name: "Honeymoon Suite", description: "King bed · 2 guests · 40 m² · Private balcony, jacuzzi · Romantic Pick", maxGuests: 2, basePrice: 1650000 },
    });
    const vipType = await db.roomType.upsert({
      where: { name: "VIP Suite" },
      update: { description: "Premium king suite · private lounge · panoramic city view", maxGuests: 2, basePrice: 2800000 },
      create: { name: "VIP Suite", description: "Premium king suite · private lounge · panoramic city view", maxGuests: 2, basePrice: 2800000 },
    });
    const executiveType = await db.roomType.upsert({
      where: { name: "Executive Room" },
      update: { description: "Spacious executive room · workspace · lounge access", maxGuests: 2, basePrice: 1850000 },
      create: { name: "Executive Room", description: "Spacious executive room · workspace · lounge access", maxGuests: 2, basePrice: 1850000 },
    });
    const presidentialType = await db.roomType.upsert({
      where: { name: "Presidential Suite" },
      update: { description: "Signature suite · separate living room · premium amenities", maxGuests: 4, basePrice: 4500000 },
      create: { name: "Presidential Suite", description: "Signature suite · separate living room · premium amenities", maxGuests: 4, basePrice: 4500000 },
    });

    // Create test users
    const hashedPassword = await hash("123456", 10);

    await db.user.upsert({
      where: { email: "admin@stayease.local" },
      update: {},
      create: {
        email: "admin@stayease.local",
        name: "Admin User",
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    await db.user.upsert({
      where: { email: "manager@stayease.local" },
      update: {},
      create: {
        email: "manager@stayease.local",
        name: "Manager User",
        password: hashedPassword,
        role: "MANAGER",
      },
    });

    await db.user.upsert({
      where: { email: "petugas@stayease.local" },
      update: {},
      create: {
        email: "petugas@stayease.local",
        name: "Petugas User",
        password: hashedPassword,
        role: "PETUGAS",
      },
    });

    await db.user.upsert({
      where: { email: "guest@stayease.local" },
      update: {},
      create: {
        email: "guest@stayease.local",
        name: "Guest User",
        password: hashedPassword,
        role: "GUEST",
      },
    });

    // Create sample rooms
    const room101 = await db.room.findFirst({
      where: { roomNumber: "101" },
    });

    if (!room101) {
      await db.room.create({
        data: {
          roomNumber: "101",
          hotelId: hotelData.id,
          roomTypeId: deluxeData.id,
          floor: 1,
          price: 500000,
          maxGuests: 2,
          images: [
            "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=60",
          ],
        },
      });
    }

    const room102 = await db.room.findFirst({
      where: { roomNumber: "102" },
    });

    if (!room102) {
      await db.room.create({
        data: {
          roomNumber: "102",
          hotelId: hotelData.id,
          roomTypeId: suiteData.id,
          floor: 1,
          price: 1000000,
          maxGuests: 4,
          images: [
            "https://images.unsplash.com/photo-1584822261290-991b38693d1b?auto=format&fit=crop&w=800&q=60",
          ],
        },
      });
    }

    const addedRoomTypes = [
      {
        roomNumber: "STUDIO-01",
        type: studioType,
        price: 480000,
        maxGuests: 1,
        description: "Single/queen bed · 20 m² · Work desk, compact kitchenette",
        amenities: ["Work desk", "Compact kitchenette"],
        images: [
          "https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=1200&q=85",
          "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=85",
        ],
      },
      {
        roomNumber: "TWIN-01",
        type: twinType,
        price: 700000,
        maxGuests: 2,
        description: "2 single beds · 28 m² · City view, work desk",
        amenities: ["City view", "Work desk"],
        images: [
          "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=85",
          "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=85",
        ],
      },
      {
        roomNumber: "HONEYMOON-01",
        type: honeymoonType,
        price: 1650000,
        maxGuests: 2,
        description: "King bed · 2 guests · 40 m² · Private balcony, jacuzzi",
        amenities: ["Private balcony", "Jacuzzi", "Romantic room decoration"],
        images: [
          "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85",
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=85",
          "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=85",
        ],
      },
    ];

    for (const room of addedRoomTypes) {
      const existingRoom = await db.room.findFirst({ where: { hotelId: hotelData.id, roomNumber: room.roomNumber } });
      if (existingRoom) continue;
      await db.room.create({
        data: {
          roomNumber: room.roomNumber,
          hotelId: hotelData.id,
          roomTypeId: room.type.id,
          floor: 1,
          price: room.price,
          maxGuests: room.maxGuests,
          description: room.description,
          images: room.images,
          amenities: {
            create: room.amenities.map((name) => ({
              amenity: {
                connectOrCreate: {
                  where: { hotelId_name: { hotelId: hotelData.id, name } },
                  create: { hotelId: hotelData.id, name },
                },
              },
            })),
          },
        },
      });
    }

    const extraRooms = [
      { roomNumber: "DELUXE-02", type: deluxeData, price: 650000, maxGuests: 2, image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "DELUXE-03", type: deluxeData, price: 720000, maxGuests: 2, image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "SUITE-02", type: suiteData, price: 1250000, maxGuests: 4, image: "https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "SUITE-03", type: suiteData, price: 1450000, maxGuests: 4, image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "STUDIO-02", type: studioType, price: 520000, maxGuests: 1, image: "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "TWIN-02", type: twinType, price: 760000, maxGuests: 2, image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "DELUXE-04", type: deluxeData, price: 780000, maxGuests: 2, image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "DELUXE-05", type: deluxeData, price: 820000, maxGuests: 2, image: "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "SUITE-04", type: suiteData, price: 1550000, maxGuests: 4, image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "HONEYMOON-02", type: honeymoonType, price: 1850000, maxGuests: 2, image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "VIP-01", type: vipType, price: 2800000, maxGuests: 2, image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "VIP-02", type: vipType, price: 3100000, maxGuests: 2, image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "VIP-03", type: vipType, price: 3300000, maxGuests: 2, image: "https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "EXEC-01", type: executiveType, price: 1850000, maxGuests: 2, image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "EXEC-02", type: executiveType, price: 2100000, maxGuests: 2, image: "https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "PRES-01", type: presidentialType, price: 4500000, maxGuests: 4, image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85" },
      { roomNumber: "PRES-02", type: presidentialType, price: 5200000, maxGuests: 4, image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85" },
    ];
    for (const room of extraRooms) {
      const exists = await db.room.findFirst({ where: { hotelId: hotelData.id, roomNumber: room.roomNumber } });
      if (!exists) await db.room.create({ data: { roomNumber: room.roomNumber, hotelId: hotelData.id, roomTypeId: room.type.id, floor: 2, price: room.price, maxGuests: room.maxGuests, images: [room.image] } });
    }

    console.log("✓ Seed complete");
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
