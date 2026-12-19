import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/utils";
import { SiteLayout } from "@/components/common/SiteLayout";
import { Card } from "@/components/ui/Card";
import { PrintInvoiceButton } from "@/components/booking/PrintInvoiceButton";
import { readBookingOrderSnapshot } from "@/lib/booking-addons";

export const dynamic = "force-dynamic";

export default async function BookingSuccessPage({
  searchParams
}: {
  searchParams: { bookingCode?: string | string[] };
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const bookingCode = typeof searchParams.bookingCode === "string" ? searchParams.bookingCode : "";
  if (!bookingCode) notFound();

  const booking = await db.booking.findFirst({
    where: { bookingCode, userId: session.user.id },
    include: {
      items: {
        include: {
          room: {
            include: { roomType: { select: { name: true } } }
          }
        }
      },
      payment: true
    }
  });
  if (!booking) notFound();
  const savedOrder = readBookingOrderSnapshot(booking.payment?.metadata);

  return (
    <SiteLayout>
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Card className="p-6 sm:p-9">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">StayEase · Konfirmasi</p>
          <h1 className="mt-3 text-3xl font-bold">Pemesanan berhasil dibuat</h1>
          <p className="mt-2 text-slate-600">Simpan kode pemesanan ini untuk referensi Anda. Status pembayaran saat ini: {booking.payment?.status ?? "Belum tersedia"}.</p>
          <div className="mt-7 rounded-xl bg-slate-50 p-5">
            <p className="text-sm text-slate-600">Kode pemesanan</p>
            <p className="mt-1 text-2xl font-bold tracking-wide">{booking.bookingCode}</p>
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Check-in</dt><dd className="mt-1 font-medium">{formatDate(booking.checkInDate)}</dd></div>
              <div><dt className="text-slate-500">Check-out</dt><dd className="mt-1 font-medium">{formatDate(booking.checkOutDate)}</dd></div>
              <div><dt className="text-slate-500">Kamar</dt><dd className="mt-1 font-medium">{booking.items.map((item) => `${item.room.roomType.name} (${item.room.roomNumber})`).join(", ")}</dd></div>
              <div><dt className="text-slate-500">Total</dt><dd className="mt-1 font-medium">{formatPrice(booking.totalPrice)}</dd></div>
            </dl>
            {savedOrder?.selectedAddons.length ? <div className="mt-5 border-t border-stayease-border pt-4">
              <h2 className="text-sm font-semibold text-stayease-ink">Stay add-ons</h2>
              <ul className="mt-2 space-y-2 text-sm text-slate-600">{savedOrder.selectedAddons.map((addon) => <li key={addon.id} className="flex justify-between gap-3"><span>{addon.name}</span><span>{formatPrice(addon.lineTotal)}</span></li>)}</ul>
            </div> : null}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <PrintInvoiceButton />
            <Link href="/" className="rounded-lg bg-slate-900 px-4 py-2.5 font-semibold text-white hover:bg-slate-700">Kembali ke beranda</Link>
          </div>
        </Card>
      </main>
    </SiteLayout>
  );
}
