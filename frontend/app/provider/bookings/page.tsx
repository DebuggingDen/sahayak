"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/ui";
import { formatPrice, type BookingStatus } from "@/lib/mock-data";
import { useProviderBookings, updateProviderBooking } from "@/lib/provider-bookings";

export default function ProviderBookingsPage() {
  const bookings = useProviderBookings();
  const [expanded, setExpanded] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const buttonClass = "min-h-10 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  function update(id: string, status: BookingStatus) {
    try {
      updateProviderBooking(id, status);
      const action = status === "Upcoming" ? "accepted" : status === "Cancelled" ? "rejected" : "marked as completed";
      setMessage(`${id} ${action}. Saved on this device.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update booking.");
    }
  }

  return (
    <DashboardShell title="Provider bookings" mode="provider">
      <p role="status" className="mb-4 min-h-5 text-sm text-slate-700">{message}</p>
      <div className="grid gap-4">
        {bookings.map((booking) => (
          <article key={booking.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_110px] lg:items-start">
              <div>
                <p className="text-sm text-slate-500">Customer</p>
                <h2 className="mt-1 font-semibold text-slate-950">{booking.customer}</h2>
              </div>
              <div>
                <p className="text-sm text-slate-500">Service</p>
                <p className="mt-1 font-medium text-slate-950">{booking.service}</p>
                <p className="mt-1 text-sm text-slate-600">{booking.date} at {booking.time}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Amount</p>
                <p className="mt-1 font-semibold text-slate-950">{formatPrice(booking.price)}</p>
              </div>
              <StatusBadge status={booking.status} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" className={buttonClass} disabled={booking.status !== "Pending"} onClick={() => update(booking.id, "Upcoming")}>Accept booking</button>
              <button type="button" className={buttonClass} disabled={booking.status !== "Pending"} onClick={() => update(booking.id, "Cancelled")}>Reject booking</button>
              <button type="button" className={buttonClass} disabled={booking.status !== "Upcoming"} onClick={() => update(booking.id, "Completed")}>Mark as completed</button>
              <button type="button" className={buttonClass} aria-expanded={expanded.includes(booking.id)} aria-controls={`details-${booking.id}`} onClick={() => setExpanded((current) => current.includes(booking.id) ? current.filter((id) => id !== booking.id) : [...current, booking.id])}>{expanded.includes(booking.id) ? "Hide details" : "View details"}</button>
            </div>
            <dl id={`details-${booking.id}`} hidden={!expanded.includes(booking.id)} className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm">
              <div><dt className="font-medium text-slate-950">Booking reference</dt><dd className="mt-1 text-slate-600">{booking.id}</dd></div>
              <div><dt className="font-medium text-slate-950">Service address</dt><dd className="mt-1 break-words text-slate-600">{booking.address}</dd></div>
              <div><dt className="font-medium text-slate-950">Customer notes</dt><dd className="mt-1 break-words text-slate-600">{booking.notes || "No additional notes."}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </DashboardShell>
  );
}
