"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { EmptyState, RetryMessage, StatusBadge } from "@/components/ui";
import { bookingStatusLabel, bookingStatuses, bookingsApi, type Booking } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function ProviderDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    bookingsApi.provider()
      .then((items) => { if (!cancelled) setBookings(items); })
      .catch((requestError) => { if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Unable to load bookings."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const pending = bookings.filter((booking) => booking.status === bookingStatuses.PENDING);
  const completed = bookings.filter((booking) => booking.status === bookingStatuses.COMPLETED);
  const earnings = completed.reduce((total, booking) => total + Number(booking.service?.price ?? 0), 0);

  return (
    <DashboardShell title="Provider overview" mode="provider">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Total Bookings", bookings.length],
          ["Pending Bookings", pending.length],
          ["Completed Bookings", completed.length],
          ["Completed booking value (estimate)", formatPrice(earnings)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
          </div>
        ))}
      </div>
      {loading ? <p className="mt-4 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading bookings...</p> : null}
      {error ? <div className="mt-4"><RetryMessage message={error} onRetry={() => { setLoading(true); setError(null); bookingsApi.provider().then(setBookings).catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load bookings.")).finally(() => setLoading(false)); }} /></div> : null}
      <section className="mt-8 rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-xl font-semibold text-slate-950">Recent bookings</h2>
        </div>
        <div className="divide-y divide-slate-200">
          {loading ? <p className="p-5 text-sm text-slate-600">Loading recent bookings...</p> : null}
          {!loading && !error && bookings.length === 0 ? <div className="p-5"><EmptyState title="No recent bookings." /></div> : null}
          {!loading && !error ? bookings.slice(0, 4).map((booking) => (
            <Link key={booking.id} href="/provider/bookings" className="grid gap-3 px-5 py-4 text-sm hover:bg-slate-50 md:grid-cols-[1fr_1fr_1fr_120px] md:items-center">
              <span className="font-semibold text-slate-950">{booking.customer?.name ?? "Customer"}</span>
              <span className="text-slate-600">{booking.service?.name ?? "Service"}</span>
              <span className="text-slate-600">{booking.bookingDate} at {booking.startTime.slice(0, 5)}</span>
              <StatusBadge status={bookingStatusLabel(booking.status)} />
            </Link>
          )) : null}
        </div>
      </section>
    </DashboardShell>
  );
}
