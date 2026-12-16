"use client";

import type { FormEvent } from "react";

export function ContactForm({ email }: { email: string }) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const subject = encodeURIComponent(String(formData.get("subject") ?? "Pertanyaan StayEase"));
    const body = encodeURIComponent(
      `Nama: ${String(formData.get("name") ?? "")}\nEmail: ${String(formData.get("email") ?? "")}\n\n${String(formData.get("message") ?? "")}`
    );
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <label className="block text-sm font-medium">Nama
        <input className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3" name="name" autoComplete="name" required />
      </label>
      <label className="block text-sm font-medium">Email
        <input className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3" name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block text-sm font-medium">Subjek
        <input className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3" name="subject" required />
      </label>
      <label className="block text-sm font-medium">Pesan
        <textarea className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2" name="message" rows={4} required />
      </label>
      <p className="text-xs text-slate-500">Aplikasi email Anda akan dibuka untuk mengirim pesan.</p>
      <button className="rounded-lg bg-slate-900 px-4 py-2.5 font-semibold text-white hover:bg-slate-700" type="submit">Hubungi kami</button>
    </form>
  );
}
