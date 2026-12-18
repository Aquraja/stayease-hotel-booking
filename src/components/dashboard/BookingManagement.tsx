"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";

type Booking = {
  id: string;
  bookingCode: string;
  status: string;
  checkInDate: string | Date;
  checkOutDate: string | Date;
  user: { name: string };
  items: { room: { roomNumber: string } }[];
  payment: { status: string } | null;
};

export function BookingManagement({ bookings }: { bookings: Booking[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function updateBooking(id: string, status: "CONFIRMED" | "CANCELLED") {
    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to update booking.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update booking.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <Card className="mt-7 overflow-hidden">
      <div className="border-b border-stayease-border px-5 py-4"><h2 className="font-semibold">Booking management</h2></div>
      {error && <p role="alert" className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {bookings.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-stayease-cream text-xs uppercase tracking-wide text-slate-600"><tr>
              <th className="px-5 py-3">Reference / guest</th><th className="px-5 py-3">Stay</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-stayease-border">
              {bookings.map((booking) => {
                const canCancel = booking.payment?.status !== "PAID" && booking.payment?.status !== "PROCESSING";
                return <tr key={booking.id} className="transition-colors hover:bg-stayease-cream/60">
                  <td className="px-5 py-4"><p className="font-semibold">{booking.bookingCode}</p><p className="text-slate-600">{booking.user.name} · Room {booking.items.map((item) => item.room.roomNumber).join(", ")}</p></td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDate(new Date(booking.checkInDate))} – {formatDate(new Date(booking.checkOutDate))}</td>
                  <td className="px-5 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${booking.status === "CONFIRMED" ? "bg-green-50 text-green-700" : booking.status === "CANCELLED" ? "bg-red-50 text-red-700" : "bg-orange-50 text-orange-700"}`}>{booking.status.replace(/_/g, " ")}</span></td>
                  <td className="px-5 py-4"><div className="flex gap-2">
                    {booking.status === "PENDING" && <button type="button" disabled={busyId === booking.id} onClick={() => updateBooking(booking.id, "CONFIRMED")} className="rounded-md bg-stayease-primary px-3 py-1.5 font-semibold text-white disabled:opacity-50">Confirm</button>}
                    {canCancel && <button type="button" disabled={busyId === booking.id} onClick={() => updateBooking(booking.id, "CANCELLED")} className="rounded-md border border-red-200 px-3 py-1.5 font-semibold text-red-700 disabled:opacity-50">Cancel</button>}
                  </div></td>
                </tr>;
              })}
            </tbody>
          </table>
        </div>
      ) : <p className="px-5 py-6 text-sm text-slate-500">No pending or confirmed bookings.</p>}
    </Card>
  );
}
