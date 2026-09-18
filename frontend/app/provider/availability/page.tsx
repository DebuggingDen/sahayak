"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ConfirmButton, EmptyState, FormField, inputClass, RetryMessage } from "@/components/ui";
import { availabilityApi, providersApi, type Availability } from "@/lib/api";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function ProviderAvailabilityPage() {
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [dayOfWeek, setDayOfWeek] = useState("1");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadAvailability() {
    setLoading(true);
    setError(null);
    try {
      const provider = await providersApi.me();
      setAvailability(await availabilityApi.list(provider.id));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load availability.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    providersApi.me()
      .then((provider) => availabilityApi.list(provider.id))
      .then((items) => {
        if (!cancelled) setAvailability(items);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Unable to load availability.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = { dayOfWeek: Number(dayOfWeek), startTime, endTime };
      if (endTime <= startTime) {
        throw new Error("End time must be after start time.");
      }
      if (editingId) {
        await availabilityApi.update(editingId, payload);
      } else {
        await availabilityApi.create(payload);
      }
      setEditingId(null);
      setDayOfWeek("1");
      setStartTime("09:00");
      setEndTime("17:00");
      await loadAvailability();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save availability.");
    } finally {
      setSaving(false);
    }
  }

  function edit(item: Availability) {
    setEditingId(item.id);
    setDayOfWeek(String(item.dayOfWeek));
    setStartTime(item.startTime.slice(0, 5));
    setEndTime(item.endTime.slice(0, 5));
  }

  async function remove(id: string) {
    setError(null);
    try {
      await availabilityApi.remove(id);
      setAvailability((current) => current.filter((item) => item.id !== id));
      if (editingId === id) setEditingId(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to deactivate availability.");
    }
  }

  return (
    <DashboardShell title="Availability" mode="provider">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <form onSubmit={handleSubmit} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">{editingId ? "Edit schedule" : "Add schedule"}</h2>
          <FormField label="Day">
            <select className={inputClass} value={dayOfWeek} onChange={(event) => setDayOfWeek(event.target.value)}>
              {days.map((day, index) => <option key={day} value={index}>{day}</option>)}
            </select>
          </FormField>
          <FormField label="Start time"><input className={inputClass} type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required /></FormField>
          <FormField label="End time"><input className={inputClass} type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} required /></FormField>
          <button className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60" disabled={saving} type="submit">
            {saving ? "Saving..." : editingId ? "Update schedule" : "Add schedule"}
          </button>
          {editingId ? <button type="button" className="text-sm font-semibold text-slate-600" onClick={() => setEditingId(null)}>Cancel edit</button> : null}
        </form>
        <section>
          {error ? <div className="mb-4"><RetryMessage message={error} onRetry={loadAvailability} /></div> : null}
          {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading availability...</p> : null}
          {!loading && availability.length === 0 ? <EmptyState title="No availability added yet." /> : null}
          {!loading && availability.length > 0 ? <div className="grid gap-3">{availability.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"><div><p className="font-semibold text-slate-950">{days[item.dayOfWeek]}</p><p className="text-sm text-slate-600">{item.startTime.slice(0, 5)} to {item.endTime.slice(0, 5)}</p></div><div className="flex gap-3"><button type="button" className="text-sm font-semibold text-sky-700" onClick={() => edit(item)}>Edit</button><ConfirmButton onConfirm={() => void remove(item.id)} message="Deactivate this availability?" className="text-sm font-semibold text-red-700">Deactivate</ConfirmButton></div></article>)}</div> : null}
        </section>
      </div>
    </DashboardShell>
  );
}