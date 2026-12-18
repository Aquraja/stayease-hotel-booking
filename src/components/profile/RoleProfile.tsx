import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { AppRole } from "@/lib/roles";
import { DashboardFrame } from "@/components/dashboard/DashboardFrame";
import { Card } from "@/components/ui/Card";
import { ProfileForm } from "./ProfileForm";
import { formatDate, formatPrice } from "@/lib/utils";

export async function RoleProfile({ expectedRole }: { expectedRole: AppRole }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== expectedRole) redirect("/unauthorized");

  const [user, bookings, reviews, staffCount] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, phone: true, address: true, role: true },
    }),
    db.booking.findMany({
      where: { userId: session.user.id },
      include: { items: { include: { room: { select: { roomNumber: true } } } }, payment: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.review.findMany({
      where: { userId: session.user.id },
      include: { room: { select: { roomNumber: true, roomType: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.user.count({ where: { role: { in: ["ADMIN", "MANAGER", "PETUGAS"] }, isActive: true } }),
  ]);
  if (!user) redirect("/login");

  const profileMenu = "Profile";
  return (
    <DashboardFrame role={expectedRole} activeMenu={profileMenu} userName={user.name ?? session.user.name ?? "StayEase user"} userEmail={user.email ?? session.user.email ?? undefined}>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm font-semibold uppercase tracking-widest text-stayease-primary">StayEase Hotel Jakarta · {expectedRole}</p><h1 className="mt-2 text-3xl font-bold">Profile</h1></div>
          <Link href={expectedRole === "ADMIN" ? "/dashboard" : expectedRole === "MANAGER" ? "/manager" : expectedRole === "PETUGAS" ? "/petugas" : "/dashboard"} className="font-semibold text-stayease-primary hover:underline">Back to dashboard</Link>
        </div>
        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <Card className="p-6"><h2 className="mb-5 text-lg font-semibold">Personal information</h2><ProfileForm profile={user} /></Card>
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="font-semibold">{expectedRole === "ADMIN" ? "Account access" : expectedRole === "MANAGER" ? "Team overview" : "Shift & performance"}</h2>
              {expectedRole === "ADMIN" ? <p className="mt-2 text-sm text-slate-600">Administrator account · access to hotel operations and staff records.</p> : expectedRole === "MANAGER" ? <p className="mt-2 text-sm text-slate-600">{staffCount} active staff accounts. Bookings and revenue are available on the manager dashboard.</p> : expectedRole === "PETUGAS" ? <p className="mt-2 text-sm text-slate-600">Staff access · shift schedules and individual performance are not tracked in the current system.</p> : <p className="mt-2 text-sm text-slate-600">Manage your account details and reservations from this page.</p>}
            </Card>
            {expectedRole === "GUEST" ? (
              <>
                <Card className="p-6"><h2 className="font-semibold">Guest activity</h2><p className="mt-2 text-sm text-slate-600">{bookings.length} recent bookings · {reviews.length} recent reviews</p><p className="mt-2 text-sm text-slate-600">Payment methods are securely managed during checkout and are not stored in your profile.</p></Card>
                <Card className="p-6"><h2 className="font-semibold">Review history</h2>{reviews.length ? <ul className="mt-3 space-y-3">{reviews.map((review) => <li key={review.id} className="border-t border-stayease-border pt-3 text-sm"><p className="font-medium">{review.room.roomType.name} · Room {review.room.roomNumber} · <span className="text-stayease-gold">{"★".repeat(review.rating)}</span></p>{review.title && <p className="mt-1 font-medium">{review.title}</p>}{review.comment && <p className="mt-1 text-slate-600">{review.comment}</p>}</li>)}</ul> : <p className="mt-3 text-sm text-slate-500">No reviews yet.</p>}</Card>
                <Card className="p-6"><h2 className="font-semibold">Booking history</h2>{bookings.length ? <ul className="mt-3 space-y-3">{bookings.map((booking) => <li key={booking.id} className="border-t border-stayease-border pt-3 text-sm"><p className="font-medium">{booking.bookingCode} · {booking.status.replace(/_/g, " ")}</p><p className="mt-1 text-slate-600">{formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)} · {formatPrice(booking.totalPrice)}</p><p className="mt-1 text-slate-500">Payment: {booking.payment?.status ?? "Not available"}</p></li>)}</ul> : <p className="mt-3 text-sm text-slate-500">No bookings yet.</p>}</Card>
              </>
            ) : null}
          </div>
        </div>
      </main>
    </DashboardFrame>
  );
}
