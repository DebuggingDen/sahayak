import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/ui";
import { bookings, formatPrice } from "@/lib/mock-data";

export default function ProviderBookingsPage() {
  return (
    <DashboardShell title="Provider bookings" mode="provider">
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
              {["Accept booking", "Reject booking", "Mark as completed", "View details"].map((action) => (
                <button key={action} className="min-h-10 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                  {action}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </DashboardShell>
  );
}
