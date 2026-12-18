"use client";

import { useState, type FormEvent } from "react";

type ProfileData = {
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
};

export function ProfileForm({ profile }: { profile: ProfileData }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setSaving(true);
    setMessage("");
    setError("");
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          address: form.get("address"),
          currentPassword: form.get("currentPassword"),
          newPassword: form.get("newPassword"),
        }),
      });
      const result = await response.json();
      if (!response.ok) setError(result.error ?? "Unable to update your profile.");
      else {
        setMessage("Profile updated.");
        (formElement.elements.namedItem("currentPassword") as HTMLInputElement).value = "";
        (formElement.elements.namedItem("newPassword") as HTMLInputElement).value = "";
      }
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      <label className="block text-sm font-medium">Name<input required name="name" defaultValue={profile.name} className="mt-1 w-full rounded-lg border border-stayease-border px-3 py-2" /></label>
      <label className="block text-sm font-medium">Email<input readOnly value={profile.email} className="mt-1 w-full rounded-lg border border-stayease-border bg-slate-50 px-3 py-2 text-slate-500" /></label>
      <label className="block text-sm font-medium">Phone<input name="phone" type="tel" defaultValue={profile.phone ?? ""} className="mt-1 w-full rounded-lg border border-stayease-border px-3 py-2" /></label>
      <label className="block text-sm font-medium">Address<textarea name="address" rows={2} defaultValue={profile.address ?? ""} className="mt-1 w-full rounded-lg border border-stayease-border px-3 py-2" /></label>
      <fieldset className="space-y-4 border-t border-stayease-border pt-4">
        <legend className="font-semibold">Change password (optional)</legend>
        <label className="block text-sm font-medium">Current password<input name="currentPassword" type="password" autoComplete="current-password" className="mt-1 w-full rounded-lg border border-stayease-border px-3 py-2" /></label>
        <label className="block text-sm font-medium">New password<input name="newPassword" type="password" autoComplete="new-password" minLength={8} className="mt-1 w-full rounded-lg border border-stayease-border px-3 py-2" /></label>
      </fieldset>
      <button disabled={saving} className="rounded-lg bg-stayease-primary px-4 py-2 font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : "Save profile"}</button>
    </form>
  );
}
