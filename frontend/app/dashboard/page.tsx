"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, EmptyState, RetryMessage, StatusBadge } from "@/components/ui";
import { bookingStatusLabel, bookingStatuses, bookingsApi, type Booking } from "@/lib/api";

export default function DashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    bookingsApi.mine()
      .then((items) => { if (!cancelled) setBookings(items); })
      .catch((requestError) => { if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Unable to load bookings."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = bookings.filter((booking) => {
    const bookingDate = new Date(`${booking.bookingDate}T00:00:00`);
    return bookingDate >= today &&
      (booking.status === bookingStatuses.PENDING || booking.status === bookingStatuses.CONFIRMED);
  });
  const completed = bookings.filter((booking) => booking.status === bookingStatuses.COMPLETED);
  const cancelled = bookings.filter((booking) => booking.status === bookingStatuses.CANCELLED);

  return (
    <DashboardShell title="Customer dashboard">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Upcoming Bookings", upcoming.length],
          ["Completed Bookings", completed.length],
          ["Cancelled Bookings", cancelled.length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-950">Upcoming bookings</h2>
          <ButtonLink href="/services" variant="secondary">Browse Services</ButtonLink>
        </div>
        {loading ? <p className="mt-4 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading bookings...</p> : null}
        {error ? <div className="mt-4"><RetryMessage message={error} onRetry={() => window.location.reload()} /></div> : null}
        <div className="mt-4 grid gap-4">
          {!loading && !error && upcoming.length ? (
            upcoming.map((booking) => (
              <Link key={booking.id} href={`/dashboard/bookings/${booking.id}`} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm hover:border-sky-200">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-slate-950">{booking.service?.name ?? "Service"}</h3>
                    <p className="mt-1 text-sm text-slate-600">{booking.provider?.businessName ?? "Provider"} | {booking.bookingDate} at {booking.startTime.slice(0, 5)}</p>
                  </div>
                  <StatusBadge status={bookingStatusLabel(booking.status)} />
                </div>
              </Link>
            ))
          ) : !loading && !error ? (
            <EmptyState title="No bookings yet" action={{ href: "/services", label: "Browse Services" }} />
          ) : null}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold text-slate-950">Recent bookings</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading recent bookings...</p> : null}
          {!loading && !error && bookings.length === 0 ? <EmptyState title="No recent bookings." action={{ href: "/services", label: "Browse Services" }} /> : null}
          {!loading && !error ? bookings.slice(0, 4).map((booking) => (
            <Link key={booking.id} href={`/dashboard/bookings/${booking.id}`} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm hover:border-sky-200">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-950">{booking.service?.name ?? "Service"}</p>
                  <p className="mt-1 text-sm text-slate-600">{booking.bookingDate} at {booking.startTime.slice(0, 5)}</p>
                </div>
                <StatusBadge status={bookingStatusLabel(booking.status)} />
              </div>
            </Link>
          )) : null}
        </div>
      </section>
    </DashboardShell>
  );
}
