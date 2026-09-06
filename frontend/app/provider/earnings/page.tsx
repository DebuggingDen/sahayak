"use client";

import { DashboardShell } from "@/components/dashboard-shell";
import { formatPrice } from "@/lib/mock-data";
import { useProviderBookings } from "@/lib/provider-bookings";

export default function ProviderEarningsPage() {
  const bookings = useProviderBookings();
  const completed = bookings.filter((booking) => booking.status === "Completed");
  const total = completed.reduce((sum, booking) => sum + booking.price, 0);
  const upcoming = bookings.filter((booking) => booking.status === "Upcoming")
    .reduce((sum, booking) => sum + booking.price, 0);

  return (
    <DashboardShell title="Earnings" mode="provider">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Completed service earnings", formatPrice(total)],
          ["Completed bookings", completed.length],
          ["Upcoming booking value", formatPrice(upcoming)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-600">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
          </div>
        ))}
      </div>
      <section className="mt-8">
        <h2 className="text-xl font-semibold text-slate-950">Completed services</h2>
        <p className="mt-2 text-sm text-slate-600">Sample booking amounts. Payouts and fees are not available yet.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-300 text-slate-600">
              <tr>{["Booking", "Service", "Customer", "Date", "Amount"].map((label) => <th key={label} scope="col" className="px-3 py-3 font-medium">{label}</th>)}</tr>
            </thead>
            <tbody>
              {completed.map((booking) => (
                <tr key={booking.id} className="border-b border-slate-200">
                  <td className="whitespace-nowrap px-3 py-4">{booking.id}</td>
                  <td className="px-3 py-4">{booking.service}</td>
                  <td className="px-3 py-4">{booking.customer}</td>
                  <td className="whitespace-nowrap px-3 py-4">{booking.date}</td>
                  <td className="whitespace-nowrap px-3 py-4 font-semibold">{formatPrice(booking.price)}</td>
                </tr>
              ))}
              {completed.length === 0 && <tr><td colSpan={5} className="px-3 py-6 text-slate-600">No completed bookings yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
}
