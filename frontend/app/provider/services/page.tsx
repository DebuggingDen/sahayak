"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, EmptyState, RetryMessage, StatusBadge } from "@/components/ui";
import { providersApi, servicesApi, type Service } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export default function ProviderServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ownershipKnown, setOwnershipKnown] = useState(false);

  useEffect(() => {
    Promise.all([providersApi.me(), servicesApi.list()])
      .then(([provider, loadedServices]) => {
        const hasOwnershipData = loadedServices.every((service) => Boolean(service.provider?.id));
        setOwnershipKnown(hasOwnershipData);
        setServices(hasOwnershipData ? loadedServices.filter((service) => service.provider?.id === provider.id) : []);
      })
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : "Unable to load services.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="My services" mode="provider">
      <div className="mb-5 flex justify-end">
        <ButtonLink href="/provider/services/new">+ Add Service</ButtonLink>
      </div>
      {error ? <div className="mb-5"><RetryMessage message={error} onRetry={() => window.location.reload()} /></div> : null}
      {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading services...</p> : null}
      {!loading && !error && !ownershipKnown ? <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-800">The service list does not include ownership information, so unrelated services are hidden. You can still create a new service.</p> : null}
      {!loading && !error && ownershipKnown && services.length === 0 ? <EmptyState title="No active services found." action={{ href: "/provider/services/new", label: "Add your first service" }} /> : null}
      {!loading && !error && services.length > 0 ? (
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[1.3fr_1fr_1fr_100px_120px_130px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-600 lg:grid">
          <span>Name</span>
          <span>Description</span>
          <span>Price</span>
          <span>Status</span>
          <span>Created</span>
          <span>Actions</span>
        </div>
        <div className="divide-y divide-slate-200">
          {services.map((service) => (
            <div key={service.id} className="grid gap-3 px-5 py-4 text-sm lg:grid-cols-[1.3fr_1fr_1fr_100px_120px_130px] lg:items-center">
              <span className="font-semibold text-slate-950">{service.name}</span>
              <span className="line-clamp-2 text-slate-600">{service.description}</span>
              <span className="font-medium">{formatPrice(service.price)}</span>
              <StatusBadge status={service.status ? "Active" : "Paused"} />
              <span className="text-slate-600">{new Date(service.createdAt).toLocaleDateString("en-IN")}</span>
              <span className="flex gap-2">
                <Link className="font-semibold text-sky-700" href={`/provider/services/${service.id}/edit`}>Edit</Link>
              </span>
            </div>
          ))}
        </div>
      </div>
      ) : null}
    </DashboardShell>
  );
}
