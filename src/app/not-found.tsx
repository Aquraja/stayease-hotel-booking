import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-bold text-slate-900">StayEase</p>
        <p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">404</p>
        <h1 className="mt-3 text-2xl font-bold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-slate-600">Alamat yang Anda buka mungkin sudah berubah atau tidak tersedia.</p>
        <Link href="/rooms" className="mt-6 inline-flex rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700">Jelajahi kamar</Link>
      </section>
    </main>
  );
}
