"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ConfirmButton, EmptyState, RetryMessage, StatusBadge } from "@/components/ui";
import { bookingStatusLabel, bookingStatuses, bookingsApi, type Booking } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function ProviderBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  function loadBookings() {
    setLoading(true);
    setError(null);
    bookingsApi.provider()
      .then(setBookings)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load bookings."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    let cancelled = false;
    bookingsApi.provider().then((items) => { if (!cancelled) setBookings(items); }).catch((requestError) => { if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Unable to load bookings."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => {
      cancelled = true;
    };
  }, []);

  async function updateStatus(id: string, status: number) {
    setUpdatingId(id);
    setError(null);
    try {
      const updated = await bookingsApi.updateStatus(id, status);
      setBookings((current) => current.map((booking) => booking.id === id ? { ...booking, ...updated } : booking));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update booking.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <DashboardShell title="Provider bookings" mode="provider">
<<<<<<< HEAD
      <p role="status" className="mb-4 min-h-5 text-sm text-slate-700">{message}</p>
      <div className="grid gap-4">
=======
      {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading bookings...</p> : null}
      {error ? <div className="mb-4"><RetryMessage message={error} onRetry={loadBookings} /></div> : null}
      {!loading && !error && bookings.length === 0 ? <EmptyState title="No bookings yet." /> : null}
      {!loading && bookings.length > 0 ? <div className="grid gap-4">
>>>>>>> 52157f26fbb1c1a795aaba6c581bd6ff15ae67d1
        {bookings.map((booking) => (
          <article key={booking.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_110px] lg:items-start">
              <div>
                <p className="text-sm text-slate-500">Customer</p>
                <h2 className="mt-1 font-semibold text-slate-950">{booking.customer?.name ?? "Customer"}</h2>
              </div>
              <div>
                <p className="text-sm text-slate-500">Service</p>
                <p className="mt-1 font-medium text-slate-950">{booking.service?.name ?? "Service"}</p>
                <p className="mt-1 text-sm text-slate-600">{booking.bookingDate} at {booking.startTime.slice(0, 5)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Amount</p>
                <p className="mt-1 font-semibold text-slate-950">{formatPrice(Number(booking.service?.price ?? 0))}</p>
              </div>
              <StatusBadge status={bookingStatusLabel(booking.status)} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
<<<<<<< HEAD
              <button type="button" className={buttonClass} disabled={booking.status !== "Pending"} onClick={() => update(booking.id, "Upcoming")}>Accept booking</button>
              <button type="button" className={buttonClass} disabled={booking.status !== "Pending"} onClick={() => update(booking.id, "Cancelled")}>Reject booking</button>
              <button type="button" className={buttonClass} disabled={booking.status !== "Upcoming"} onClick={() => update(booking.id, "Completed")}>Mark as completed</button>
              <button type="button" className={buttonClass} aria-expanded={expanded.includes(booking.id)} aria-controls={`details-${booking.id}`} onClick={() => setExpanded((current) => current.includes(booking.id) ? current.filter((id) => id !== booking.id) : [...current, booking.id])}>{expanded.includes(booking.id) ? "Hide details" : "View details"}</button>
=======
              {booking.status === bookingStatuses.PENDING ? <><button disabled={updatingId === booking.id} onClick={() => void updateStatus(booking.id, bookingStatuses.CONFIRMED)} className="min-h-10 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">Confirm booking</button><ConfirmButton disabled={updatingId === booking.id} onConfirm={() => void updateStatus(booking.id, bookingStatuses.CANCELLED)} message="Cancel this booking?" className="min-h-10 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">Cancel booking</ConfirmButton></> : null}
              {booking.status === bookingStatuses.CONFIRMED ? <><button disabled={updatingId === booking.id} onClick={() => void updateStatus(booking.id, bookingStatuses.COMPLETED)} className="min-h-10 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">Mark as completed</button><ConfirmButton disabled={updatingId === booking.id} onConfirm={() => void updateStatus(booking.id, bookingStatuses.CANCELLED)} message="Cancel this booking?" className="min-h-10 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">Cancel booking</ConfirmButton></> : null}
>>>>>>> 52157f26fbb1c1a795aaba6c581bd6ff15ae67d1
            </div>
            <dl id={`details-${booking.id}`} hidden={!expanded.includes(booking.id)} className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm">
              <div><dt className="font-medium text-slate-950">Booking reference</dt><dd className="mt-1 text-slate-600">{booking.id}</dd></div>
              <div><dt className="font-medium text-slate-950">Service address</dt><dd className="mt-1 break-words text-slate-600">{booking.address}</dd></div>
              <div><dt className="font-medium text-slate-950">Customer notes</dt><dd className="mt-1 break-words text-slate-600">{booking.notes || "No additional notes."}</dd></div>
            </dl>
          </article>
        ))}
      </div> : null}
    </DashboardShell>
  );
}
