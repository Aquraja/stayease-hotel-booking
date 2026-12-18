export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="rounded-xl border bg-white p-8 shadow-sm">
        <p className="text-sm font-bold text-stayease-primary">StayEase</p>
        <h1 className="text-2xl font-bold">Akses ditolak</h1>
        <p className="mt-2 text-slate-600">Anda tidak memiliki izin untuk halaman ini.</p>
      </div>
    </main>
  );
}
