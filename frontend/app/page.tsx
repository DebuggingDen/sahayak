"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteShell } from "@/components/site-shell";
import { SectionHeader, ServiceCard } from "@/components/ui";
import { servicesApi, type Service } from "@/lib/api";
import { formatPrice } from "@/lib/format";

const categories = [
  "Cleaning",
  "Plumbing",
  "Electrical",
  "AC Repair",
  "Painting",
  "Appliance Repair",
  "Home Maintenance",
  "Other Services",
];

export default function Home() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    servicesApi.list()
      .then((items) => { if (!cancelled) setServices(items); })
      .catch((requestError) => { if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Unable to load services."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <SiteShell>
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-20">
          <div>
            <p className="text-sm font-semibold uppercase text-sky-700">Trusted local services</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-slate-950 sm:text-5xl">
              Find trusted professionals for your everyday needs.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Compare active services and transparent pricing in one simple booking flow.
            </p>
            <form onSubmit={(event) => { event.preventDefault(); router.push(query.trim() ? `/services?query=${encodeURIComponent(query.trim())}` : "/services"); }} className="mt-8 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_auto]">
              <input className="min-h-12 rounded-md border border-slate-300 px-3 text-sm" placeholder="Search services" aria-label="Search services" value={query} onChange={(event) => setQuery(event.target.value)} />
              <button type="submit" className="min-h-12 rounded-md bg-sky-600 px-4 text-sm font-semibold text-white hover:bg-sky-700">Search</button>
            </form>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
            <div className="grid gap-4">
              {loading ? <p className="p-4 text-sm text-slate-600">Loading services...</p> : null}
              {error ? <p className="p-4 text-sm text-red-700">{error}</p> : null}
              {!loading && !error && services.slice(0, 3).map((service) => (
                <Link key={service.id} href={`/services/${service.id}`} className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-sky-200">
                  <p className="text-sm font-semibold text-slate-950">{service.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{service.provider?.businessName ?? service.provider?.user?.name ?? "Provider"}</p>
                  <p className="mt-2 text-sm font-medium text-sky-700">From {formatPrice(Number(service.price))}</p>
                </Link>
              ))}
              {!loading && !error && services.length === 0 ? <p className="p-4 text-sm text-slate-600">No services available.</p> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeader title="Popular services" description="Start with the most requested home and maintenance categories." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Link key={category} href="/services" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-sky-200">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-sky-50 text-sm font-bold text-sky-700">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-semibold text-slate-950">{category}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHeader title="How it works" description="A short path from search to confirmed service." />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {["Find a service", "Book a professional", "Get the job done"].map((step, index) => (
              <div key={step} className="rounded-lg border border-slate-200 p-6">
                <p className="text-sm font-semibold text-sky-700">Step {index + 1}</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-950">{step}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Choose a trusted provider, review details, and reserve a time that works for you.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeader title="Featured services" description="Explore services from verified local professionals." />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {services.slice(0, 3).map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
