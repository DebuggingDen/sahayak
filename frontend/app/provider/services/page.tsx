import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, StatusBadge } from "@/components/ui";
import { formatPrice, services } from "@/lib/mock-data";

export default function ProviderServicesPage() {
  return (
    <DashboardShell title="My services" mode="provider">
      <div className="mb-5 flex justify-end">
        <ButtonLink href="/provider/services/new">+ Add Service</ButtonLink>
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[1.3fr_1fr_1fr_100px_120px_130px] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-600 lg:grid">
          <span>Name</span>
          <span>Category</span>
          <span>Price</span>
          <span>Status</span>
          <span>Created</span>
          <span>Actions</span>
        </div>
        <div className="divide-y divide-slate-200">
          {services.map((service) => (
            <div key={service.id} className="grid gap-3 px-5 py-4 text-sm lg:grid-cols-[1.3fr_1fr_1fr_100px_120px_130px] lg:items-center">
              <span className="font-semibold text-slate-950">{service.name}</span>
              <span className="text-slate-600">{service.category}</span>
              <span className="font-medium">{formatPrice(service.price)}</span>
              <StatusBadge status={service.status} />
              <span className="text-slate-600">{service.createdAt}</span>
              <span className="flex gap-2">
                <Link className="font-semibold text-sky-700" href={`/provider/services/${service.id}/edit`}>Edit</Link>
                <button className="font-semibold text-rose-700">Delete</button>
              </span>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
