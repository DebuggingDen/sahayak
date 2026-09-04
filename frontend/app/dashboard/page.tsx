import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, EmptyState, StatusBadge } from "@/components/ui";
import { bookings } from "@/lib/mock-data";

export default function DashboardPage() {
  const upcoming = bookings.filter((booking) => booking.status === "Upcoming" || booking.status === "Pending");
  const completed = bookings.filter((booking) => booking.status === "Completed");
  const cancelled = bookings.filter((booking) => booking.status === "Cancelled");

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
        <div className="mt-4 grid gap-4">
          {upcoming.length ? (
            upcoming.map((booking) => (
              <Link key={booking.id} href={`/dashboard/bookings/${booking.id}`} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm hover:border-sky-200">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-slate-950">{booking.service}</h3>
                    <p className="mt-1 text-sm text-slate-600">{booking.provider} | {booking.date} at {booking.time}</p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
              </Link>
            ))
          ) : (
            <EmptyState title="No bookings yet" action={{ href: "/services", label: "Browse Services" }} />
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold text-slate-950">Recent bookings</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {bookings.slice(0, 4).map((booking) => (
            <div key={booking.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-950">{booking.service}</p>
                  <p className="mt-1 text-sm text-slate-600">{booking.date} at {booking.time}</p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </DashboardShell>
  );
}
