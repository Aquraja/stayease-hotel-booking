"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function RoomTypeActions() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function createRoomType(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/room-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          description: formData.get("description"),
          maxGuests: Number(formData.get("maxGuests")),
          basePrice: Number(formData.get("basePrice")),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to create room type.");
      setOpen(false);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create room type.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => { setOpen((value) => !value); setError(""); }} className="rounded-lg bg-[#8D6C2C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#72551F]">
        {open ? "Cancel" : "+ Add room type"}
      </button>
      {open && (
        <form onSubmit={createRoomType} className="absolute right-4 z-20 mt-3 grid w-[min(360px,calc(100vw-2rem))] gap-4 rounded-xl border border-[#E8E0D3] bg-white p-5 shadow-xl sm:right-6">
          <h3 className="text-sm font-bold text-[#302B25]">Create room type</h3>
          <label className="flex flex-col gap-2 text-xs font-medium text-[#716B61]">Name<input required name="name" maxLength={80} className="h-10 w-full rounded-md border border-[#E5DED2] px-3 text-sm text-[#302B25]" /></label>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-2 text-xs font-medium text-[#716B61]">Base price / night<input required name="basePrice" type="number" min="1" step="1" className="h-10 w-full rounded-md border border-[#E5DED2] px-3 text-sm text-[#302B25]" /></label>
            <label className="flex flex-col gap-2 text-xs font-medium text-[#716B61]">Max guests<input required name="maxGuests" type="number" min="1" max="50" defaultValue="2" className="h-10 w-full rounded-md border border-[#E5DED2] px-3 text-sm text-[#302B25]" /></label>
          </div>
          <label className="flex flex-col gap-2 text-xs font-medium text-[#716B61]">Description<textarea name="description" rows={2} maxLength={1000} className="w-full rounded-md border border-[#E5DED2] px-3 py-2 text-sm text-[#302B25]" /></label>
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="h-10 rounded-md bg-[#8D6C2C] text-sm font-semibold text-white disabled:opacity-60">{busy ? "Creating…" : "Create type"}</button>
        </form>
      )}
    </div>
  );
}
