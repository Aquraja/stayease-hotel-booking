import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

export const RegisterSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
  address: z.string().optional()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

export const BookingSchema = z.object({
  checkInDate: z.string().datetime(),
  checkOutDate: z.string().datetime(),
  totalGuests: z.number().int().min(1),
  roomIds: z.array(z.string()).min(1),
  specialRequests: z.string().optional(),
  addOnIds: z.array(z.enum([
    "mini-fridge",
    "extra-bedding",
    "extra-bed",
    "airport-pickup",
    "early-check-in",
    "late-check-out",
    "breakfast-delivery",
    "romantic-decoration"
  ])).optional().default([])
});

export const ReviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().optional()
});
