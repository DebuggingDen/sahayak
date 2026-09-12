import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/ui";
import { bookings, formatPrice } from "@/lib/mock-data";

export default function MyBookingsPage() {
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
          {bookings.map((booking) => (
            <Link key={booking.id} href={`/dashboard/bookings/${booking.id}`} className="grid gap-3 px-5 py-4 text-sm hover:bg-slate-50 md:grid-cols-[1.4fr_1fr_1fr_1fr_110px] md:items-center">
              <span className="font-semibold text-slate-950">{booking.service}</span>
              <span className="text-slate-600">{booking.provider}</span>
              <span className="text-slate-600">{booking.date} at {booking.time}</span>
              <span className="font-medium">{formatPrice(booking.price)}</span>
              <StatusBadge status={booking.status} />
            </Link>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
