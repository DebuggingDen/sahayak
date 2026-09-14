"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { EmptyState, StatusBadge } from "@/components/ui";
import { bookingStatusLabel, bookingsApi, type Booking } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    bookingsApi.mine()
      .then(setBookings)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load bookings."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="My bookings">
      <div className="flex gap-2 overflow-x-auto">
        {["Upcoming", "Completed", "Cancelled"].map((tab) => (
          <button key={tab} className="min-h-10 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700">
            {tab}
          </button>
        ))}
      </div>
      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[1.4fr_1fr_1fr_1fr_110px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-600 md:grid">
          <span>Service</span>
          <span>Provider</span>
          <span>Date and time</span>
          <span>Price</span>
          <span>Status</span>
        </div>
        <div className="divide-y divide-slate-200">
          {loading ? <p className="p-5 text-sm text-slate-600">Loading bookings...</p> : null}
          {error ? <p className="p-5 text-sm text-red-700">{error}</p> : null}
          {!loading && !error && bookings.length === 0 ? <div className="p-5"><EmptyState title="No bookings yet." action={{ href: "/services", label: "Browse Services" }} /></div> : null}
          {!loading && !error ? bookings.map((booking) => (
            <Link key={booking.id} href={`/dashboard/bookings/${booking.id}`} className="grid gap-3 px-5 py-4 text-sm hover:bg-slate-50 md:grid-cols-[1.4fr_1fr_1fr_1fr_110px] md:items-center">
              <span className="font-semibold text-slate-950">{booking.service?.name ?? "Service"}</span>
              <span className="text-slate-600">{booking.provider?.businessName ?? "Provider"}</span>
              <span className="text-slate-600">{booking.bookingDate} at {booking.startTime.slice(0, 5)}</span>
              <span className="font-medium">{formatPrice(Number(booking.service?.price ?? 0))}</span>
              <StatusBadge status={bookingStatusLabel(booking.status)} />
            </Link>
          )) : null}
        </div>
      </div>
    </DashboardShell>
  );
}
