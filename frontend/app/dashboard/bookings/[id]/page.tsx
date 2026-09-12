import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, StatusBadge } from "@/components/ui";
import { formatPrice, getBooking } from "@/lib/mock-data";

export default async function BookingDetailsPage(props: PageProps<"/dashboard/bookings/[id]">) {
  const { id } = await props.params;
  const booking = getBooking(id);

  if (!booking) {
    notFound();
  }

  const actions =
    booking.status === "Completed"
      ? ["Contact Provider", "Leave Review"]
      : booking.status === "Cancelled"
        ? ["Contact Provider"]
        : ["Cancel Booking", "Reschedule", "Contact Provider"];

  return (
    <DashboardShell title={`Booking ${booking.id}`}>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-950">{booking.service}</h2>
            <StatusBadge status={booking.status} />
          </div>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Provider</dt><dd className="mt-1 font-medium text-slate-950">{booking.provider}</dd></div>
            <div><dt className="text-slate-500">Customer</dt><dd className="mt-1 font-medium text-slate-950">{booking.customer}</dd></div>
            <div><dt className="text-slate-500">Date</dt><dd className="mt-1 font-medium text-slate-950">{booking.date}</dd></div>
            <div><dt className="text-slate-500">Time</dt><dd className="mt-1 font-medium text-slate-950">{booking.time}</dd></div>
            <div><dt className="text-slate-500">Price</dt><dd className="mt-1 font-medium text-slate-950">{formatPrice(booking.price)}</dd></div>
            <div><dt className="text-slate-500">Address</dt><dd className="mt-1 font-medium text-slate-950">{booking.address}</dd></div>
          </dl>
          <div className="mt-6 rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-700">
            <strong>Notes:</strong> {booking.notes}
          </div>
        </section>
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Actions</h2>
          <div className="mt-4 grid gap-3">
            {actions.map((action) => (
              <button key={action} className="min-h-11 rounded-md border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                {action}
              </button>
            ))}
            <details className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <summary className="cursor-pointer font-semibold">Confirmation dialog preview</summary>
              <p className="mt-2">Destructive actions should ask for confirmation before changing status.</p>
            </details>
            <ButtonLink href="/dashboard/bookings" variant="secondary">Back to bookings</ButtonLink>
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
