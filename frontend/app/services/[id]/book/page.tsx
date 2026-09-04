import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { FormField, inputClass } from "@/components/ui";
import { formatPrice, getService } from "@/lib/mock-data";

export default async function BookingPage(props: PageProps<"/services/[id]/book">) {
  const { id } = await props.params;
  const service = getService(id);

  if (!service) {
    notFound();
  }

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold text-slate-950">Book {service.name}</h1>
        <p className="mt-2 text-slate-600">Review your details and confirm the request. Payment can be added after backend support exists.</p>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <form className="grid gap-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <FormField label="Selected service">
              <input className={inputClass} value={service.name} readOnly />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Date">
                <input className={inputClass} type="date" required />
              </FormField>
              <FormField label="Time">
                <input className={inputClass} type="time" required />
              </FormField>
            </div>
            <FormField label="Address">
              <textarea className={`${inputClass} min-h-24`} placeholder="House number, street, locality" required />
            </FormField>
            <FormField label="Additional notes">
              <textarea className={`${inputClass} min-h-24`} placeholder="Share anything the provider should know" />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Contact name">
                <input className={inputClass} placeholder="Your name" required />
              </FormField>
              <FormField label="Phone">
                <input className={inputClass} placeholder="+91..." required />
              </FormField>
            </div>
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              Success state preview: after confirmation, show a booking confirmation with booking ID and next steps.
            </div>
            <button className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700" type="submit">
              Confirm Booking
            </button>
          </form>
          <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">Booking summary</h2>
            <dl className="mt-5 grid gap-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Service</dt><dd className="font-medium">{service.name}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Provider</dt><dd className="font-medium">{service.provider}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Price</dt><dd className="font-medium">{formatPrice(service.price)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Booking date</dt><dd className="font-medium">Select a date</dd></div>
              <div className="border-t border-slate-200 pt-4 flex justify-between gap-4 text-base"><dt className="font-semibold">Total</dt><dd className="font-semibold">{formatPrice(service.price)}</dd></div>
            </dl>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
