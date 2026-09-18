"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteShell } from "@/components/site-shell";
import { ButtonLink, RetryMessage } from "@/components/ui";
import { servicesApi, type Service } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function ServiceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function loadService() {
    setLoading(true);
    setError(null);
    servicesApi.get(id)
      .then((loadedService) => {
        if (!loadedService) {
          setError("Service not found.");
          return;
        }
        setService(loadedService);
      })
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : "Unable to load service.");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    servicesApi.get(id)
      .then((loadedService) => {
        if (!loadedService) {
          setError("Service not found.");
          return;
        }
        setService(loadedService);
      })
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load service."))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/services" className="text-sm font-semibold text-sky-700">
          Back to services
        </Link>
        {loading ? <p className="mt-6 rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading service...</p> : null}
        {error ? <div className="mt-6"><RetryMessage message={error} onRetry={loadService} /></div> : null}
        {!loading && !error && service ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div>
              <p className="text-sm font-semibold uppercase text-emerald-700">Active service</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">{service.name}</h1>
              {service.provider?.user?.name ? <p className="mt-3 text-lg text-slate-600">Provided by {service.provider.user.name}</p> : null}
              <p className="mt-6 max-w-3xl text-base leading-7 text-slate-700">{service.description}</p>
            </div>
            <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
              <p className="text-sm text-slate-600">Price</p>
              <p className="mt-1 text-3xl font-semibold text-slate-950">{formatPrice(Number(service.price))}</p>
              <dl className="mt-5 grid gap-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Duration</dt><dd className="font-medium">{service.duration} minutes</dd></div>
              </dl>
              <div className="mt-6 grid gap-3">
                <ButtonLink href={`/services/${service.id}/book`}>Book Now</ButtonLink>
                <ButtonLink href="/services" variant="secondary">Compare services</ButtonLink>
              </div>
            </aside>
          </div>
        ) : null}
      </section>
    </SiteShell>
  );
}
