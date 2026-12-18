"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";

type BookingEntry = {
  id: string;
  user: { name: string };
  checkInDate: Date;
  checkOutDate: Date;
  status: string;
  items: { room: { roomNumber: string } }[];
};

export function PetugasTaskList({ title, entries, action }: { title: string; entries: BookingEntry[]; action: "CHECK_IN" | "CHECK_OUT" }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function completeTask(id: string) {
    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/staff/bookings/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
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
    <Card className="overflow-hidden">
      <h2 className="border-b border-stayease-border px-5 py-4 font-semibold">{title}</h2>
      {error && <p role="alert" className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {entries.length ? <ul className="divide-y divide-stayease-border">
        {entries.map((entry) => <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
          <div><p className="font-medium">{entry.user.name} · Room {entry.items.map((item) => item.room.roomNumber).join(", ")}</p><p className="mt-1 text-slate-500">{formatDate(entry.checkInDate)} – {formatDate(entry.checkOutDate)}</p></div>
          <button type="button" disabled={busyId === entry.id} onClick={() => completeTask(entry.id)} className="rounded-md bg-stayease-primary px-3 py-2 font-semibold text-white disabled:opacity-50">{busyId === entry.id ? "Updating..." : action === "CHECK_IN" ? "Check in" : "Check out"}</button>
        </li>)}
      </ul> : <p className="px-5 py-6 text-sm text-slate-500">No tasks scheduled for today.</p>}
    </Card>
  );
}
