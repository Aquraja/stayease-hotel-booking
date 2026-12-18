"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
};

export function CustomerEditAction({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const values = new FormData(event.currentTarget);

    try {
      const response = await fetch(`/api/admin/customers/${encodeURIComponent(customer.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          phone: values.get("phone"),
          address: values.get("address"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to update customer.");
      setOpen(false);
      setNotice("Customer updated.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update customer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => { setOpen(true); setError(""); setNotice(""); }}
        className="rounded-lg border border-[#D9CFBD] px-3 py-1.5 text-xs font-semibold text-[#6F5424] transition-colors hover:bg-[#FAF6EE]"
      >
        Edit
      </button>
      {notice && <span role="status" className="ml-2 text-xs text-[#59714F]">{notice}</span>}
      {open && (
        <>
          <button
            type="button"
            aria-label="Close customer editor"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/40"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-customer-title"
              className="my-auto w-full max-w-xl rounded-2xl border border-[#E8E0D3] bg-white p-6 shadow-2xl"
            >
              <h2 id="edit-customer-title" className="font-serif text-xl font-bold text-[#302B25]">Edit customer</h2>
              <form onSubmit={saveCustomer} className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-xs font-semibold text-[#514B42]">
                  Full name
                  <input required name="name" defaultValue={customer.name} maxLength={120} className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal text-[#302B25]" />
                </label>
                <label className="flex flex-col gap-2 text-xs font-semibold text-[#514B42]">
                  Email
                  <input required name="email" type="email" defaultValue={customer.email} maxLength={254} className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal text-[#302B25]" />
                </label>
                <label className="flex flex-col gap-2 text-xs font-semibold text-[#514B42]">
                  Phone
                  <input name="phone" type="tel" defaultValue={customer.phone ?? ""} maxLength={30} className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal text-[#302B25]" />
                </label>
                <label className="flex flex-col gap-2 text-xs font-semibold text-[#514B42]">
                  Address
                  <input name="address" defaultValue={customer.address ?? ""} maxLength={300} className="h-11 w-full rounded-lg border border-[#E5DED2] bg-white px-3 text-sm font-normal text-[#302B25]" />
                </label>
                {error && <p role="alert" className="text-sm text-[#A24E43] sm:col-span-2">{error}</p>}
                <div className="flex justify-end gap-3 sm:col-span-2">
                  <button type="button" disabled={busy} onClick={() => setOpen(false)} className="h-10 rounded-lg border border-[#D9CFBD] px-4 text-sm font-semibold text-[#514B42] disabled:opacity-50">Cancel</button>
                  <button type="submit" disabled={busy} className="h-10 rounded-lg bg-[#8D6C2C] px-4 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save customer"}</button>
                </div>
              </form>
            </section>
          </div>
        </>
      )}
    </>
  );
}
