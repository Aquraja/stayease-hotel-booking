"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";

type Room = {
  id: string;
  roomNumber: string;
  hotelId: string;
  hotel: { name: string };
  roomTypeId: string;
  roomType: { name: string };
  floor: number;
  status: string;
  description: string | null;
  price: number;
  maxGuests: number;
  images: string[];
};

type RoomOption = { id: string; name: string };
type RoomForm = {
  roomNumber: string;
  hotelId: string;
  roomTypeId: string;
  floor: string;
  status: string;
  description: string;
  price: string;
  maxGuests: string;
  images: string;
};

const EMPTY_FORM: RoomForm = {
  roomNumber: "",
  hotelId: "",
  roomTypeId: "",
  floor: "1",
  status: "AVAILABLE",
  description: "",
  price: "",
  maxGuests: "2",
  images: "",
};

const ROOM_STATUSES = ["AVAILABLE", "OCCUPIED", "CLEANING", "MAINTENANCE", "DO_NOT_DISTURB", "RESERVED"];

export function RoomManagement() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [hotels, setHotels] = useState<RoomOption[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomOption[]>([]);
  const [form, setForm] = useState<RoomForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadRooms() {
    const response = await fetch("/api/admin/rooms");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Unable to load rooms.");
    setRooms(data.rooms);
    setHotels(data.hotels);
    setRoomTypes(data.roomTypes);
  }

  useEffect(() => {
    loadRooms()
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Unable to load rooms."))
      .finally(() => setLoading(false));
  }, []);

  function startCreate() {
    setForm({ ...EMPTY_FORM, hotelId: hotels[0]?.id ?? "", roomTypeId: roomTypes[0]?.id ?? "" });
    setEditingId("");
    setError("");
    setNotice("");
    setFormOpen(true);
  }

  function startEdit(room: Room) {
    setForm({
      roomNumber: room.roomNumber,
      hotelId: room.hotelId,
      roomTypeId: room.roomTypeId,
      floor: String(room.floor),
      status: room.status,
      description: room.description ?? "",
      price: String(room.price),
      maxGuests: String(room.maxGuests),
      images: room.images.join(", "),
    });
    setEditingId(room.id);
    setError("");
    setNotice("");
    setFormOpen(true);
  }

  async function saveRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        ...form,
        floor: Number(form.floor),
        price: Number(form.price),
        maxGuests: Number(form.maxGuests),
        description: form.description.trim() || null,
        images: form.images.split(",").map((image) => image.trim()).filter(Boolean),
      };
      const response = await fetch(editingId ? `/api/admin/rooms/${encodeURIComponent(editingId)}` : "/api/admin/rooms", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to save room.");
      await loadRooms();
      setFormOpen(false);
      setEditingId("");
      setNotice(editingId ? "Room updated." : "Room created.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save room.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteRoom(room: Room) {
    if (!window.confirm(`Delete room ${room.roomNumber}?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/rooms/${encodeURIComponent(room.id)}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to delete room.");
      await loadRooms();
      setNotice(`Room ${room.roomNumber} deleted.`);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete room.");
    } finally {
      setBusy(false);
    }
  }

  function updateField<K extends keyof RoomForm>(field: K, value: RoomForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stayease-border px-5 py-4">
        <div>
          <h2 className="font-semibold">Room management</h2>
          <p className="mt-1 text-sm text-slate-600">Create, update, and remove hotel rooms.</p>
        </div>
        <button type="button" onClick={startCreate} disabled={busy || loading} className="rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          Add room
        </button>
      </div>
      {error && <p role="alert" className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="m-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {formOpen && (
        <form onSubmit={saveRoom} className="grid gap-4 border-b border-stayease-border bg-stayease-cream/50 p-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Room number
            <input required maxLength={20} value={form.roomNumber} onChange={(event) => updateField("roomNumber", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Hotel
            <select required value={form.hotelId} onChange={(event) => updateField("hotelId", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
              {hotels.map((hotel) => <option key={hotel.id} value={hotel.id}>{hotel.name}</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Room type
            <select required value={form.roomTypeId} onChange={(event) => updateField("roomTypeId", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
              {roomTypes.map((roomType) => <option key={roomType.id} value={roomType.id}>{roomType.name}</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Floor
            <input required type="number" min="0" max="100" value={form.floor} onChange={(event) => updateField("floor", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Price per night (IDR)
            <input required type="number" min="1" step="1" value={form.price} onChange={(event) => updateField("price", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Max guests
            <input required type="number" min="1" max="50" value={form.maxGuests} onChange={(event) => updateField("maxGuests", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700">
            Status
            <select value={form.status} onChange={(event) => updateField("status", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
              {ROOM_STATUSES.map((status) => <option key={status} value={status}>{status.replace(/_/g, " ")}</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
            Image URLs (comma-separated)
            <input value={form.images} onChange={(event) => updateField("images", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" placeholder="https://example.com/room.jpg" />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-3">
            Description
            <textarea maxLength={2000} rows={3} value={form.description} onChange={(event) => updateField("description", event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
          </label>
          {hotels.length === 0 || roomTypes.length === 0 ? (
            <p className="text-sm text-amber-800 sm:col-span-2 lg:col-span-3">Add a hotel and room type before creating rooms.</p>
          ) : null}
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <button type="submit" disabled={busy || hotels.length === 0 || roomTypes.length === 0} className="rounded-lg bg-stayease-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {busy ? "Saving..." : editingId ? "Save changes" : "Create room"}
            </button>
            <button type="button" onClick={() => setFormOpen(false)} disabled={busy} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50">Cancel</button>
          </div>
        </form>
      )}
      {loading ? <p className="px-5 py-6 text-sm text-slate-500">Loading rooms...</p> : rooms.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-stayease-cream text-xs uppercase tracking-wide text-slate-600"><tr>
              <th className="px-5 py-3">Room</th><th className="px-5 py-3">Hotel / type</th><th className="px-5 py-3">Price / capacity</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-stayease-border">
              {rooms.map((room) => <tr key={room.id}>
                <td className="px-5 py-4 font-semibold">{room.roomNumber}<span className="block text-xs font-normal text-slate-500">Floor {room.floor}</span></td>
                <td className="px-5 py-4">{room.hotel.name}<span className="block text-slate-500">{room.roomType.name}</span></td>
                <td className="px-5 py-4">{room.price.toLocaleString("id-ID")} IDR<span className="block text-slate-500">Up to {room.maxGuests} guests</span></td>
                <td className="px-5 py-4">{room.status.replace(/_/g, " ")}</td>
                <td className="px-5 py-4"><div className="flex gap-2">
                  <button type="button" disabled={busy} onClick={() => startEdit(room)} className="rounded-md border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 disabled:opacity-50">Edit</button>
                  <button type="button" disabled={busy} onClick={() => deleteRoom(room)} className="rounded-md border border-red-200 px-3 py-1.5 font-semibold text-red-700 disabled:opacity-50">Delete</button>
                </div></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      ) : <p className="px-5 py-6 text-sm text-slate-500">No rooms found.</p>}
    </Card>
  );
}
