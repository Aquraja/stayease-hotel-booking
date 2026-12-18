"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { DashboardFrame } from "./DashboardFrame";
import { StatsCard } from "./StatsCard";
import { TrendChart, type TrendPoint } from "./TrendChart";

type Trend = {
  change?: number;
  changeType?: "increase" | "decrease";
};

type RecentBooking = {
  id: string;
  guest: string;
  room: string;
  status: string;
  date: string;
};

type DashboardOverviewProps = {
  userName: string;
  userEmail?: string;
  userRole: string;
  bookingCount: number;
  bookingTrend: Trend;
  occupancyRate: number;
  occupiedRooms: number;
  roomCount: number;
  monthlyRevenue: number;
  revenueTrend: Trend;
  pendingPayments: number;
  recentBookings: RecentBooking[];
  bookingActivity: TrendPoint[];
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export function DashboardOverview({
  userName,
  userEmail,
  userRole,
  bookingCount,
  bookingTrend,
  occupancyRate,
  occupiedRooms,
  roomCount,
  monthlyRevenue,
  revenueTrend,
  pendingPayments,
  recentBookings,
  bookingActivity,
}: DashboardOverviewProps) {
  const [activeMenu, setActiveMenu] = useState("Overview");

  return (
    <DashboardFrame role={userRole as "ADMIN" | "MANAGER" | "PETUGAS" | "GUEST"} activeMenu={activeMenu} userName={userName} userEmail={userEmail}>
        <main className="mx-auto flex w-full max-w-[1480px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-5">
          <header className="mb-1">
            <h2 className="font-serif text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#28241F] sm:text-[32px]">Dashboard overview</h2>
          </header>
          <section aria-labelledby="overview-heading">
            <h2 id="overview-heading" className="sr-only">
              Dashboard overview
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatsCard
                title="Total bookings"
                value={bookingCount}
                {...bookingTrend}
                changePeriod="this month"
              />
              <StatsCard
                title="Occupancy rate"
                value={occupancyRate}
                formatValue={(value) => `${value}%`}
                description={`${occupiedRooms} of ${roomCount} rooms currently occupied`}
              />
              <StatsCard
                title="Revenue"
                value={monthlyRevenue}
                formatValue={formatCurrency}
                {...revenueTrend}
                changePeriod="this month"
              />
              <StatsCard
                title="Pending payments"
                value={pendingPayments}
                description="Needs attention"
              />
            </div>
          </section>

          <Card className="admin-card-enter rounded-xl p-5 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-[17px] font-bold text-[#302B25]">Recent booking activity</h2>
              <p className="text-xs text-[#8A8379]">Last 14 days</p>
            </div>
            <TrendChart
              data={bookingActivity}
              ariaLabel="Bookings per day during the last 14 days"
              emptyMessage="No bookings recorded in the last 14 days."
              valueFormatter={(value) => `${value} ${value === 1 ? "booking" : "bookings"}`}
            />
          </Card>

          <Card className="admin-card-enter overflow-hidden rounded-xl">
            <div className="border-b border-stayease-border px-5 py-4 sm:px-6">
              <h2 className="text-[17px] font-bold text-[#302B25]">Recent bookings</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-[#FAF6EE] text-xs font-semibold tracking-wide text-[#645D53]">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold sm:px-6">Booking ID</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Guest</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Room</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stayease-border">
                  {recentBookings.length ? recentBookings.map((booking) => (
                    <tr key={booking.id} className="text-slate-700 transition-colors hover:bg-[#FAF7F0]">
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-stayease-ink sm:px-6">{booking.id}</td>
                      <td className="whitespace-nowrap px-5 py-4">{booking.guest}</td>
                      <td className="whitespace-nowrap px-5 py-4">{booking.room}</td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className={`font-medium ${
                          booking.status === "CONFIRMED" || booking.status === "COMPLETED" ? "text-[#59714F]" :
                          booking.status === "CANCELLED" ? "text-[#B54B43]" :
                          "text-[#9A762D]"
                        }`}>{booking.status.replace(/_/g, " ")}</span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">{booking.date}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500 sm:px-6">
                        No bookings yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </main>
    </DashboardFrame>
  );
}
