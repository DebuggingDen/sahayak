"use client";

import { useEffect, useState, type FormEvent } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { FormField, inputClass, RetryMessage } from "@/components/ui";
import { ApiError, providersApi, type Provider, type ProviderPayload } from "@/lib/api";

const emptyProfile: ProviderPayload = {
  businessName: "",
  description: "",
  phone: "",
  address: "",
};

export default function ProviderProfilePage() {
  const [profile, setProfile] = useState<Provider | null>(null);
  const [form, setForm] = useState<ProviderPayload>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function loadProfile() {
    setLoading(true);
    setError(null);
    providersApi.me()
      .then((provider) => {
        setProfile(provider);
        setForm({
          businessName: provider.businessName,
          description: provider.description ?? "",
          phone: provider.phone,
          address: provider.address,
        });
      })
      .catch((requestError) => {
        if (requestError instanceof ApiError && requestError.status === 404) {
          setProfile(null);
          return;
        }
        setError(requestError instanceof Error ? requestError.message : "Unable to load provider profile.");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    providersApi.me()
      .then((provider) => {
        setProfile(provider);
        setForm({
          businessName: provider.businessName,
          description: provider.description ?? "",
          phone: provider.phone,
          address: provider.address,
        });
      })
      .catch((requestError) => {
        if (requestError instanceof ApiError && requestError.status === 404) return;
        setError(requestError instanceof Error ? requestError.message : "Unable to load provider profile.");
      })
      .finally(() => setLoading(false));
  }, []);

  function updateField(field: keyof ProviderPayload, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const saved = profile ? await providersApi.update(form) : await providersApi.create(form);
      setProfile(saved);
      setSuccess(profile ? "Provider profile updated." : "Provider profile created.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save provider profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell title={profile ? "Provider profile" : "Set up your provider profile"} mode="provider">
      {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading profile...</p> : null}
      {!loading && error ? <RetryMessage message={error} onRetry={loadProfile} /> : null}
      {!loading && !error ? (
        <form onSubmit={submit} className="grid gap-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-600">Add the business details customers will see before creating services or availability.</p>
          {success ? <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}
          <FormField label="Business name"><input className={inputClass} value={form.businessName} onChange={(event) => updateField("businessName", event.target.value)} autoComplete="organization" required /></FormField>
          <FormField label="Description"><textarea className={`${inputClass} min-h-24`} value={form.description} onChange={(event) => updateField("description", event.target.value)} placeholder="Tell customers about your services" /></FormField>
          <FormField label="Phone"><input className={inputClass} value={form.phone} onChange={(event) => updateField("phone", event.target.value)} type="tel" autoComplete="tel" required /></FormField>
          <FormField label="Address"><textarea className={`${inputClass} min-h-24`} value={form.address} onChange={(event) => updateField("address", event.target.value)} autoComplete="street-address" required /></FormField>
          {error ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <button className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={saving}>{saving ? "Saving..." : profile ? "Update profile" : "Create profile"}</button>
        </form>
      ) : null}
    </DashboardShell>
  );
}
