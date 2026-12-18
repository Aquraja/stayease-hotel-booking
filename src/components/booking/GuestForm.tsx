"use client";

import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export interface GuestFormData {
  fullName: string;
  email: string;
  phone: string;
  specialRequest?: string;
}

interface GuestFormProps {
  onSubmit: (data: GuestFormData) => void;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function GuestForm({ onSubmit }: GuestFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<GuestFormData>({
    mode: "onBlur",
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      specialRequest: "",
    },
  });

  return (
    <Card className="p-6">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-2 block text-caption font-semibold text-stayease-ink">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="Enter your full name"
            className="w-full rounded-lg border border-stayease-border bg-white px-4 py-3 text-sm text-stayease-ink outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary"
            {...register("fullName", {
              required: "Full name is required.",
              validate: (value) =>
                value.trim().length >= 3 || "Full name must be at least 3 characters.",
            })}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-stayease-danger">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-caption font-semibold text-stayease-ink">
            Email *
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            className="w-full rounded-lg border border-stayease-border bg-white px-4 py-3 text-sm text-stayease-ink outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary"
            {...register("email", {
              required: "Email is required.",
              pattern: {
                value: emailPattern,
                message: "Enter a valid email address.",
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-stayease-danger">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-caption font-semibold text-stayease-ink">
            Phone Number *
          </label>
          <input
            type="tel"
            placeholder="08123456789"
            className="w-full rounded-lg border border-stayease-border bg-white px-4 py-3 text-sm text-stayease-ink outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary"
            {...register("phone", {
              required: "Phone number is required.",
              validate: (value) =>
                value.replace(/\D/g, "").length >= 10 ||
                "Phone number must contain at least 10 digits.",
            })}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-stayease-danger">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="specialRequest" className="mb-2 block text-caption font-semibold text-stayease-ink">
            Special Request (optional)
          </label>
          <textarea
            id="specialRequest"
            rows={4}
            placeholder="Add any requests for your stay"
            className="w-full rounded-lg border border-stayease-border bg-white px-4 py-3 text-sm text-stayease-ink outline-none focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary"
            {...register("specialRequest")}
          />
        </div>

        <Button type="submit" className="w-full mt-6" disabled={isSubmitting}>
          Continue to Payment
        </Button>
      </form>
    </Card>
  );
}

export default GuestForm;