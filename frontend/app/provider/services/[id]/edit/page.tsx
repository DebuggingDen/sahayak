import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { ServiceForm } from "@/components/service-form";
import { getService } from "@/lib/mock-data";

export default async function EditServicePage(props: PageProps<"/provider/services/[id]/edit">) {
  const { id } = await props.params;
  const service = getService(id);

  if (!service) {
    notFound();
  }

  return (
    <DashboardShell title={`Edit ${service.name}`} mode="provider">
      <ServiceForm service={service} />
    </DashboardShell>
  );
}
