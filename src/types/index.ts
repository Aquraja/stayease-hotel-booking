import type {
  BookingStatus,
  PaymentStatus,
  Prisma,
  Role
} from "@prisma/client";

export type User = Pick<
  Prisma.UserGetPayload<Record<string, never>>,
  "id" | "email" | "name" | "phone" | "address" | "role" | "isActive" | "createdAt" | "updatedAt"
>;

export type Room = Prisma.RoomGetPayload<Record<string, never>>;
export type Booking = Prisma.BookingGetPayload<Record<string, never>>;
export type Payment = Prisma.PaymentGetPayload<Record<string, never>>;
export type Review = Prisma.ReviewGetPayload<Record<string, never>>;

export type ApiSuccess<T> = { data: T; message?: string };
export type ApiFailure = { error: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type { BookingStatus, PaymentStatus, Role };
