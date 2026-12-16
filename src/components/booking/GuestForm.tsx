"use client";

import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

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
        <Input
          label="Full Name"
          labelClassName="!text-caption !text-stayease-ink"
          type="text"
          required
          autoComplete="name"
          placeholder="Enter your full name"
          error={errors.fullName?.message}
          className="!border-stayease-border focus:!border-stayease-primary focus:!ring-stayease-primary"
          {...register("fullName", {
            required: "Full name is required.",
            validate: (value) =>
              value.trim().length >= 3 || "Full name must be at least 3 characters.",
          })}
        />
        <Input
          label="Email"
          labelClassName="!text-caption !text-stayease-ink"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          className="!border-stayease-border focus:!border-stayease-primary focus:!ring-stayease-primary"
          {...register("email", {
            required: "Email is required.",
            pattern: {
              value: emailPattern,
              message: "Enter a valid email address.",
            },
          })}
        />
        <Input
          label="Phone Number"
          labelClassName="!text-caption !text-stayease-ink"
          type="tel"
          required
          inputMode="tel"
          autoComplete="tel"
          placeholder="Enter your phone number"
          error={errors.phone?.message}
          className="!border-stayease-border focus:!border-stayease-primary focus:!ring-stayease-primary"
          {...register("phone", {
            required: "Phone number is required.",
            validate: (value) =>
              value.replace(/\D/g, "").length >= 10 ||
              "Phone number must contain at least 10 digits.",
          })}
        />
        <div className="space-y-1.5">
          <label htmlFor="specialRequest" className="block text-caption text-stayease-ink">
            Special Request <span className="text-gray-500">(optional)</span>
          </label>
          <textarea
            id="specialRequest"
            rows={4}
            placeholder="Add any requests for your stay"
            className="w-full rounded-lg border border-stayease-border bg-white px-3 py-2 text-sm text-stayease-ink outline-none transition placeholder:text-slate-400 focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary"
            {...register("specialRequest")}
          />
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          Continue to Payment
        </Button>
      </form>
    </Card>
  );
}

export default GuestForm;
