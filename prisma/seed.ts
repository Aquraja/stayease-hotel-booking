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

    console.log("✓ Seed complete");
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
