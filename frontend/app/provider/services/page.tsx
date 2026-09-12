"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, EmptyState, StatusBadge } from "@/components/ui";
import { servicesApi, type Service } from "@/lib/api";
import { formatPrice } from "@/lib/mock-data";

export default function ProviderServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    servicesApi.list()
      .then(setServices)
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
      {error ? <p className="mb-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading services...</p> : null}
      {!loading && !error && services.length === 0 ? <EmptyState title="No active services found." action={{ href: "/provider/services/new", label: "Add your first service" }} /> : null}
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
