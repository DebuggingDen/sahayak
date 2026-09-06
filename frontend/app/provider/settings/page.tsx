import { DashboardShell } from "@/components/dashboard-shell";
import { ProviderAccountForm } from "@/components/provider-account-form";

export default function ProviderSettingsPage() {
  return <DashboardShell title="Settings" mode="provider"><ProviderAccountForm mode="settings" /></DashboardShell>;
}
