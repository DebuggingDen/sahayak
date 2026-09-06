"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FormField, inputClass } from "@/components/ui";

export function ProviderAccountForm({ mode }: { mode: "profile" | "settings" }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [message, setMessage] = useState("");
  const storageKey = `sahayak:provider:${mode}`;

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (!stored) return;
      const values: unknown = JSON.parse(stored);
      if (!values || typeof values !== "object" || Array.isArray(values)) return;
      for (const [name, value] of Object.entries(values)) {
        const field = formRef.current?.elements.namedItem(name);
        if (field instanceof HTMLInputElement && field.type === "checkbox") {
          field.checked = value === true;
        } else if ((field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) && typeof value === "string") {
          field.value = value;
        }
      }
    } catch {
      // Keep the form usable when stored preferences cannot be read.
    }
  }, [storageKey]);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values: Record<string, string | boolean> = {};
    for (const field of Array.from(form.elements)) {
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) {
        if (field.name) values[field.name] = field instanceof HTMLInputElement && field.type === "checkbox" ? field.checked : field.value.trim();
      }
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(values));
      setMessage(`${mode === "profile" ? "Profile" : "Settings"} saved on this device.`);
    } catch {
      setMessage("Changes could not be saved. Please allow browser storage and try again.");
    }
  }

  return (
    <form ref={formRef} onSubmit={save} onChange={() => setMessage("")} className="grid max-w-2xl gap-5">
      <p className="text-sm text-slate-600">Changes are saved on this device only.</p>
      {mode === "profile" ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Full name"><input name="name" autoComplete="name" className={inputClass} required maxLength={100} /></FormField>
            <FormField label="Business name"><input name="business" autoComplete="organization" className={inputClass} required maxLength={120} /></FormField>
            <FormField label="Email"><input name="email" autoComplete="email" type="email" className={inputClass} required /></FormField>
            <FormField label="Phone"><input name="phone" autoComplete="tel" type="tel" className={inputClass} required maxLength={25} /></FormField>
          </div>
          <FormField label="Service area"><input name="area" className={inputClass} required maxLength={150} /></FormField>
          <FormField label="About your business"><textarea name="bio" className={`${inputClass} min-h-32`} maxLength={1000} /></FormField>
        </>
      ) : (
        <>
          <fieldset className="grid gap-4 border-b border-slate-200 pb-5">
            <legend className="mb-4 font-semibold text-slate-950">Notification preferences</legend>
            <label className="flex items-center gap-3 text-sm"><input name="bookingNotifications" type="checkbox" defaultChecked className="h-4 w-4 accent-sky-600" />Booking updates</label>
            <label className="flex items-center gap-3 text-sm"><input name="earningsNotifications" type="checkbox" defaultChecked className="h-4 w-4 accent-sky-600" />Earnings updates</label>
            <label className="flex items-center gap-3 text-sm"><input name="marketingNotifications" type="checkbox" className="h-4 w-4 accent-sky-600" />News and offers</label>
          </fieldset>
          <FormField label="Preferred contact method">
            <select name="contactMethod" className={inputClass} defaultValue="email"><option value="email">Email</option><option value="phone">Phone</option></select>
          </FormField>
        </>
      )}
      <div><button type="submit" className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">Save {mode === "profile" ? "profile" : "settings"}</button></div>
      <p role="status" className="min-h-5 text-sm text-slate-700">{message}</p>
    </form>
  );
}
