"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { ButtonLink, EmptyState, RetryMessage, SectionHeader, inputClass } from "@/components/ui";
import { servicesApi, type Service } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function ServicesPage() {
  const searchParams = useSearchParams();
  const [services, setServices] = useState<Service[]>([]);
  const [query, setQuery] = useState(() => searchParams.get("query") ?? "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function loadServices() {
    setLoading(true);
    setError(null);
    servicesApi.list()
      .then(setServices)
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : "Unable to load services.");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    servicesApi.list()
      .then(setServices)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load services."))
      .finally(() => setLoading(false));
  }, []);

  const filteredServices = services.filter((service) =>
    `${service.name} ${service.description}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeader
          title="Service marketplace"
          description="Search, filter, and compare trusted local professionals."
        />
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
            <input className={`${inputClass} md:col-span-3`} placeholder="Search services" aria-label="Search services" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </div>
        {loading ? <p className="mt-8 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading services...</p> : null}
        {error ? <div className="mt-8"><RetryMessage message={error} onRetry={loadServices} /></div> : null}
        {!loading && !error && filteredServices.length === 0 ? <div className="mt-8"><EmptyState title="No services found." /></div> : null}
        {!loading && !error && filteredServices.length > 0 ? (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {filteredServices.map((service) => (
              <article key={service.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase text-emerald-700">Active service</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-950">{service.name}</h2>
                {service.provider?.user?.name ? <p className="mt-1 text-sm text-slate-600">{service.provider.user.name}</p> : null}
                <p className="mt-4 text-sm leading-6 text-slate-600">{service.description}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="font-semibold text-slate-950">{formatPrice(Number(service.price))}</span>
                  <span>{service.duration} minutes</span>
                </div>
                <div className="mt-5"><ButtonLink href={`/services/${service.id}`}>View Details</ButtonLink></div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </SiteShell>
  );
}
