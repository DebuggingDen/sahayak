"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteShell } from "@/components/site-shell";
import { ButtonLink, FormField, inputClass } from "@/components/ui";
import { bookingsApi, servicesApi, type Booking, type Service } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const [service, setService] = useState<Service | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    servicesApi.get(id)
      .then((loadedService) => { if (!cancelled) setService(loadedService); })
      .catch((requestError) => { if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Unable to load service."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  async function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!service) return;
    setSaving(true);
    setError(null);
    try {
      setBooking(await bookingsApi.create({ serviceId: service.id, bookingDate: date, startTime: time }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to create booking.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading service...</p> : null}
        {error && !service ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        {service ? <><h1 className="text-3xl font-semibold text-slate-950">Book {service.name}</h1>
        <p className="mt-2 text-slate-600">Choose a date and start time. The provider will confirm availability.</p>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <form onSubmit={submitBooking} className="grid gap-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <FormField label="Selected service">
              <input className={inputClass} value={service.name} readOnly />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Date">
                <input className={inputClass} type="date" min={new Date().toLocaleDateString("en-CA")} value={date} onChange={(event) => setDate(event.target.value)} required />
              </FormField>
              <FormField label="Time">
                <input className={inputClass} type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
              </FormField>
            </div>
            {error ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
            {booking ? <div className="grid gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><p>Booking created. Your booking ID is <strong>{booking.id}</strong>.</p><ButtonLink href={`/dashboard/bookings/${booking.id}`} variant="secondary">View booking</ButtonLink></div> : null}
            <button disabled={saving || Boolean(booking)} className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60" type="submit">
              {saving ? "Creating booking..." : booking ? "Booking created" : "Confirm Booking"}
            </button>
          </form>
          <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">Booking summary</h2>
            <dl className="mt-5 grid gap-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Service</dt><dd className="font-medium">{service.name}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Provider</dt><dd className="font-medium">{service.provider?.businessName ?? service.provider?.user?.name ?? "Provider"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Price</dt><dd className="font-medium">{formatPrice(service.price)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Booking date</dt><dd className="font-medium">{date || "Select a date"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Start time</dt><dd className="font-medium">{time || "Select a time"}</dd></div>
              <div className="border-t border-slate-200 pt-4 flex justify-between gap-4 text-base"><dt className="font-semibold">Total</dt><dd className="font-semibold">{formatPrice(service.price)}</dd></div>
            </dl>
          </aside>
        </div>
        </> : null}
      </section>
    </SiteShell>
  );
}
