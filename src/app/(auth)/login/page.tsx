"use client";

import Link from "next/link";
import { getSession, signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";
import { LoginSchema } from "@/lib/schemas";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { dashboardPath } from "@/lib/roles";

export default function LoginPage() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const parsed = LoginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password")
    });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        ...parsed.data,
        redirect: false,
        callbackUrl: "/dashboard"
      });
      if (!result || result.error) setMessage("Email atau kata sandi tidak valid.");
      else {
        const session = await getSession();
        const destination = session?.user?.role ? dashboardPath(session.user.role) : result.url ?? "/dashboard";
        window.location.assign(destination);
      }
    } catch {
      setMessage("Tidak dapat masuk saat ini. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <main className="mx-auto flex max-w-lg justify-center px-4 py-12 sm:px-6">
        <Card className="w-full p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">Selamat datang kembali</p>
          <h1 className="mt-2 text-3xl font-bold">Masuk ke akun</h1>
          <p className="mt-2 text-sm text-slate-600">Kelola reservasi dan lanjutkan rencana menginap Anda.</p>
          {message && <p role="alert" className="mt-5 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{message}</p>}
          <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
            <Input name="email" type="email" autoComplete="email" label="Email" error={errors.email} required />
            <Input name="password" type="password" autoComplete="current-password" label="Kata sandi" error={errors.password} required />
            <Button className="w-full" disabled={loading}>{loading ? "Memproses..." : "Masuk"}</Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">
            Belum punya akun? <Link href="/register" className="font-semibold text-stayease-primary hover:underline">Daftar</Link>
          </p>
        </Card>
      </main>
    </AuthLayout>
  );
}
