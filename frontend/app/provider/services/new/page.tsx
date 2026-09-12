import { DashboardShell } from "@/components/dashboard-shell";
import { ServiceForm } from "@/components/service-form";

export default function NewServicePage() {
  return (
    <DashboardShell title="Add service" mode="provider">
      <ServiceForm />
    </DashboardShell>
  );
}
