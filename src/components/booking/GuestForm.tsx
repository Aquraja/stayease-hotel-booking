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
          <label className="block text-xs font-semibold text-slate-900 mb-2">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="Enter your full name"
            className="w-full px-4 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            {...register("fullName", {
              required: "Full name is required.",
              validate: (value) =>
                value.trim().length >= 3 || "Full name must be at least 3 characters.",
            })}
          />
          {errors.fullName && (
            <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-900 mb-2">
            Email *
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            className="w-full px-4 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            {...register("email", {
              required: "Email is required.",
              pattern: {
                value: emailPattern,
                message: "Enter a valid email address.",
              },
            })}
          />
          {errors.email && (
            <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-900 mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            placeholder="08123456789"
            className="w-full px-4 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            {...register("phone", {
              required: "Phone number is required.",
              validate: (value) =>
                value.replace(/\D/g, "").length >= 10 ||
                "Phone number must contain at least 10 digits.",
            })}
          />
          {errors.phone && (
            <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="specialRequest" className="block text-xs font-semibold text-slate-900 mb-2">
            Special Request (optional)
          </label>
          <textarea
            id="specialRequest"
            rows={4}
            placeholder="Add any requests for your stay"
            className="w-full px-4 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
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