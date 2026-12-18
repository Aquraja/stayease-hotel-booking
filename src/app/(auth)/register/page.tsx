"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { RegisterSchema } from "@/lib/schemas";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { AuthLayout } from "@/components/layout/AuthLayout";

export default function RegisterPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const parsed = RegisterSchema.safeParse(data);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data)
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error ?? "Pendaftaran gagal. Silakan coba lagi.");
        return;
      }
      router.push("/login?registered=1");
    } catch {
      setMessage("Tidak dapat mendaftar saat ini. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <main className="mx-auto flex max-w-2xl justify-center px-4 py-12 sm:px-6">
        <Card className="w-full p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Mulai perjalanan Anda</p>
          <h1 className="mt-2 text-3xl font-bold">Buat akun</h1>
          <p className="mt-2 text-sm text-slate-600">Daftar untuk menyimpan informasi dan mengelola reservasi.</p>
          {message && <p role="alert" className="mt-5 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{message}</p>}
          <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit} noValidate>
            <Input name="name" label="Nama lengkap" autoComplete="name" error={errors.name} required />
            <Input name="email" label="Email" type="email" autoComplete="email" error={errors.email} required />
            <Input name="password" label="Kata sandi" type="password" autoComplete="new-password" error={errors.password} required />
            <Input name="confirmPassword" label="Ulangi kata sandi" type="password" autoComplete="new-password" error={errors.confirmPassword} required />
            <Input name="phone" label="Nomor telepon" type="tel" autoComplete="tel" error={errors.phone} />
            <Input name="address" label="Alamat" autoComplete="street-address" error={errors.address} />
            <Button className="sm:col-span-2" disabled={loading}>{loading ? "Mendaftarkan..." : "Daftar"}</Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">
            Sudah punya akun? <Link href="/login" className="font-semibold text-stayease-primary hover:underline">Masuk</Link>
          </p>
        </Card>
      </main>
    </AuthLayout>
  );
}
