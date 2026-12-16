"use client";

import { FormEvent, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";

export interface SearchValues {
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
}

export interface SearchBoxProps {
  onSearch: (values: SearchValues) => void;
  className?: string;
}

export function SearchBox({ onSearch, className = "" }: SearchBoxProps) {
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checkIn || !checkOut) {
      setError("Please select both check-in and check-out dates.");
      return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setError("Check-Out must be after Check-In.");
      return;
    }
    setError("");
    onSearch({ checkIn, checkOut, guests, rooms });
  }

  const inputClass =
    "min-h-11 w-full rounded-lg border border-stayease-border bg-white px-3 py-2 text-stayease-ink outline-none placeholder:text-gray-400 focus:border-stayease-primary focus:ring-2 focus:ring-stayease-primary";

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-lg border border-stayease-border bg-white p-6 shadow-md ${className}`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <label className="flex-1 text-caption text-stayease-ink">
          Check-In
          <input type="date" min={today} value={checkIn} onChange={(event) => setCheckIn(event.target.value)} className={`mt-2 ${inputClass}`} required />
        </label>
        <label className="flex-1 text-caption text-stayease-ink">
          Check-Out
          <input type="date" min={checkIn || today} value={checkOut} onChange={(event) => setCheckOut(event.target.value)} className={`mt-2 ${inputClass}`} required />
        </label>
        <label className="flex-1 text-caption text-stayease-ink">
          Guests
          <select value={guests} onChange={(event) => setGuests(Number(event.target.value))} className={`mt-2 ${inputClass}`}>
            {[1, 2, 3, 4, 5, 6].map((count) => (
              <option key={count} value={count}>{count} {count === 1 ? "Adult" : "Adults"}</option>
            ))}
          </select>
        </label>
        <label className="flex-1 text-caption text-stayease-ink">
          Rooms
          <select value={rooms} onChange={(event) => setRooms(Number(event.target.value))} className={`mt-2 ${inputClass}`}>
            {[1, 2, 3, 4].map((count) => (
              <option key={count} value={count}>{count} {count === 1 ? "Room" : "Rooms"}</option>
            ))}
          </select>
        </label>
        <Button type="submit" className="w-full md:w-auto md:min-w-44">Search Availability</Button>
      </div>
      {error && <p className="mt-3 text-sm text-stayease-danger" role="alert">{error}</p>}
    </form>
  );
}
