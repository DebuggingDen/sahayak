import { DashboardShell } from "@/components/dashboard-shell";
import { ProviderAccountForm } from "@/components/provider-account-form";

export default function ProviderProfilePage() {
  return <DashboardShell title="Profile" mode="provider"><ProviderAccountForm mode="profile" /></DashboardShell>;
}
