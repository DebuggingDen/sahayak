"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ServiceForm } from "@/components/service-form";
import { servicesApi, type Service } from "@/lib/api";

export default function EditServicePage() {
  const params = useParams<{ id: string }>();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    servicesApi.get(params.id)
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
  }, [params.id]);

  return (
    <DashboardShell title={service ? `Edit ${service.name}` : "Edit service"} mode="provider">
      {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading service...</p> : null}
      {error ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {!loading && !error && service ? <ServiceForm service={service} /> : null}
    </DashboardShell>
  );
}
