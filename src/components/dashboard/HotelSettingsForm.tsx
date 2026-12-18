"use client";

import { useState, type FormEvent } from "react";

type HotelSettings = {
  id: string;
  name: string;
  address: string;
  email: string;
  phone: string;
  description: string | null;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
};

type SettingsSection = "hotel" | "policies";

export function HotelSettingsForm({ hotel }: { hotel: HotelSettings | null }) {
  const [busySection, setBusySection] = useState<SettingsSection | null>(null);
  const [messages, setMessages] = useState<Record<SettingsSection, string>>({ hotel: "", policies: "" });
  const [errors, setErrors] = useState<Record<SettingsSection, string>>({ hotel: "", policies: "" });

  async function saveSettings(section: SettingsSection, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hotel) return;
    setBusySection(section);
    setMessages((current) => ({ ...current, [section]: "" }));
    setErrors((current) => ({ ...current, [section]: "" }));
    const values = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/hotel-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(section === "hotel" ? {
          section,
          hotelId: hotel.id,
          name: values.get("name"),
          address: values.get("address"),
          email: values.get("email"),
          phone: values.get("phone"),
          description: values.get("description"),
        } : {
          section,
          hotelId: hotel.id,
          checkInTime: values.get("checkInTime"),
          checkOutTime: values.get("checkOutTime"),
          cancellationPolicy: values.get("cancellationPolicy"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to save settings.");
      setMessages((current) => ({
        ...current,
        [section]: section === "hotel" ? "Hotel information saved." : "Policies saved.",
      }));
    } catch (cause) {
      setErrors((current) => ({
        ...current,
        [section]: cause instanceof Error ? cause.message : "Unable to save settings.",
      }));
    } finally {
      setBusySection(null);
    }
  }

  const fieldClass = "h-11 w-full max-w-[480px] rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal normal-case text-[#302B25]";
  return (
    <div className="admin-card-enter space-y-6">
      <form onSubmit={(event) => saveSettings("hotel", event)}>
        <section className="grid gap-5 rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)]">
          <h2 className="text-[17px] font-bold text-[#302B25]">Hotel information</h2>
          {[
            ["name", "Hotel name", hotel?.name ?? "StayEase Hotel"],
            ["address", "Address", hotel?.address ?? ""],
            ["email", "Contact email", hotel?.email ?? ""],
            ["phone", "Phone", hotel?.phone ?? ""],
          ].map(([name, label, value]) => (
            <label key={name} className="flex flex-col gap-2.5 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">{label}
              <input required name={name} defaultValue={value} className={fieldClass} />
            </label>
          ))}
          <label className="flex max-w-[640px] flex-col gap-2.5 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">Description
            <textarea name="description" defaultValue={hotel?.description ?? ""} rows={3} maxLength={2000} className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm font-normal normal-case text-[#302B25]" />
          </label>
          {!hotel && <p role="alert" className="text-sm text-[#A24E43]">No hotel record exists yet. Create a hotel record before saving these settings.</p>}
          {errors.hotel && <p role="alert" className="text-sm text-[#A24E43]">{errors.hotel}</p>}
          {messages.hotel && <p role="status" className="text-sm text-[#59714F]">{messages.hotel}</p>}
          <button type="submit" disabled={busySection !== null || !hotel} className="h-10 w-fit rounded-lg bg-[#8D6C2C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#72551F] disabled:cursor-not-allowed disabled:opacity-50">{busySection === "hotel" ? "Saving…" : "Save changes"}</button>
        </section>
      </form>
      <form onSubmit={(event) => saveSettings("policies", event)}>
        <section className="grid gap-5 rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-[0_8px_24px_rgba(54,44,31,.04)]">
          <h2 className="text-[17px] font-bold text-[#302B25]">Policies</h2>
          <label className="flex flex-col gap-2.5 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">Check-in time
            <input required name="checkInTime" type="time" defaultValue={hotel?.checkInTime ?? "14:00"} className={fieldClass} />
          </label>
          <label className="flex flex-col gap-2.5 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">Check-out time
            <input required name="checkOutTime" type="time" defaultValue={hotel?.checkOutTime ?? "12:00"} className={fieldClass} />
          </label>
          <label className="flex flex-col gap-2.5 text-[11px] font-semibold uppercase tracking-wide text-[#514B42]">Cancellation policy
            <input required name="cancellationPolicy" defaultValue={hotel?.cancellationPolicy ?? "Free cancellation up to 24 hours before check-in"} className={fieldClass} />
          </label>
          {errors.policies && <p role="alert" className="text-sm text-[#A24E43]">{errors.policies}</p>}
          {messages.policies && <p role="status" className="text-sm text-[#59714F]">{messages.policies}</p>}
          <button type="submit" disabled={busySection !== null || !hotel} className="h-10 w-fit rounded-lg bg-[#8D6C2C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#72551F] disabled:cursor-not-allowed disabled:opacity-50">{busySection === "policies" ? "Saving…" : "Save policy"}</button>
        </section>
      </form>
    </div>
  );
}
