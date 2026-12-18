"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type BookingStatusActionsProps = {
  bookingId: string;
  status: string;
  paymentStatus: string | null;
};

export function BookingStatusActions({ bookingId, status, paymentStatus }: BookingStatusActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function updateStatus(nextStatus: "CONFIRMED" | "CANCELLED") {
    setBusy(true);
    setError("");

    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to update booking.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update booking.");
    } finally {
      setBusy(false);
    }
  }

  const canCancel = (status === "PENDING" || status === "CONFIRMED")
    && paymentStatus !== "PAID"
    && paymentStatus !== "PROCESSING";
  const refundRequired = (status === "PENDING" || status === "CONFIRMED")
    && (paymentStatus === "PAID" || paymentStatus === "PROCESSING");

  return (
    <div className="flex min-w-[140px] flex-wrap items-center gap-2">
      {status === "PENDING" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => updateStatus("CONFIRMED")}
          className="rounded-lg bg-[#8D6C2C] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Saving…" : "Confirm"}
        </button>
      )}
      {canCancel && (
        <button
          type="button"
          disabled={busy}
          onClick={() => updateStatus("CANCELLED")}
          className="rounded-lg border border-[#E8C9C4] px-3 py-1.5 text-xs font-semibold text-[#A24E43] disabled:opacity-50"
        >
          Cancel
        </button>
      )}
      {refundRequired && (
        <span className="text-xs text-[#8A8379]" title="Refund processing is required before cancellation.">Refund required</span>
      )}
      {error && <span role="alert" className="basis-full text-xs text-[#A24E43]">{error}</span>}
    </div>
  );
}
