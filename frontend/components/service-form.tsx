"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FormField, inputClass } from "@/components/ui";
import { getStoredToken } from "@/lib/auth-context";
import { servicesApi, type Service, type ServicePayload } from "@/lib/api";

export function ServiceForm({ service }: { service?: Service }) {
  const router = useRouter();
  const [name, setName] = useState(service?.name ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [price, setPrice] = useState(service ? String(service.price) : "");
  const [duration, setDuration] = useState(service ? String(service.duration) : "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const numericPrice = Number(price);
    const numericDuration = Number(duration);
    if (!name.trim() || !description.trim()) {
      setError("Service name and description are required.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Price must be greater than 0.");
      return;
    }
    if (!Number.isInteger(numericDuration) || numericDuration < 1) {
      setError("Duration must be a whole number of minutes.");
      return;
    }

    const token = getStoredToken();
    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    const payload: ServicePayload = {
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      duration: numericDuration,
    };

    setSubmitting(true);
    try {
      if (service) {
        await servicesApi.update(service.id, payload, token);
        setSuccess("Service updated successfully.");
      } else {
        await servicesApi.create(payload, token);
        setSuccess("Service created successfully.");
        setName("");
        setDescription("");
        setPrice("");
        setDuration("");
      }
      window.setTimeout(() => router.push("/provider/services"), 700);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save service.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="grid gap-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
      {error ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {success ? <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}
      <FormField label="Service name">
        <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Home Deep Cleaning" required />
      </FormField>
      <FormField label="Description">
        <textarea className={`${inputClass} min-h-28`} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe what customers will receive" required />
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Price">
          <input className={inputClass} value={price} onChange={(event) => setPrice(event.target.value)} type="number" min="0.01" step="0.01" placeholder="499" required />
        </FormField>
        <FormField label="Duration (minutes)">
          <input className={inputClass} value={duration} onChange={(event) => setDuration(event.target.value)} type="number" min="1" step="1" placeholder="90" required />
        </FormField>
      </div>
      <div className="flex flex-wrap gap-3">
        <button className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : service ? "Update Service" : "Create Service"}
        </button>
      </div>
    </form>
  );
}
