"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/ui";
import { formatPrice } from "@/lib/mock-data";
import { useProviderBookings } from "@/lib/provider-bookings";

export default function ProviderDashboardPage() {
  const bookings = useProviderBookings();
  const pending = bookings.filter((booking) => booking.status === "Pending");
  const completed = bookings.filter((booking) => booking.status === "Completed");
  const earnings = completed.reduce((total, booking) => total + booking.price, 0);

  return (
    <DashboardShell title="Provider overview" mode="provider">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Total Bookings", bookings.length],
          ["Pending Bookings", pending.length],
          ["Completed Bookings", completed.length],
          ["Total Earnings", formatPrice(earnings)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
          </div>
        ))}
      </div>
      <section className="mt-8 rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-xl font-semibold text-slate-950">Recent bookings</h2>
        </div>
        <div className="divide-y divide-slate-200">
          {bookings.slice(0, 4).map((booking) => (
            <Link key={booking.id} href="/provider/bookings" className="grid gap-3 px-5 py-4 text-sm hover:bg-slate-50 md:grid-cols-[1fr_1fr_1fr_120px] md:items-center">
              <span className="font-semibold text-slate-950">{booking.customer}</span>
              <span className="text-slate-600">{booking.service}</span>
              <span className="text-slate-600">{booking.date} at {booking.time}</span>
              <StatusBadge status={booking.status} />
            </Link>
          ))}
        </div>
      </section>
    </DashboardShell>
  );
}
