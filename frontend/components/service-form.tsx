import { FormField, inputClass } from "@/components/ui";
import { categories, type Service } from "@/lib/mock-data";

export function ServiceForm({ service }: { service?: Service }) {
  return (
    <form className="grid gap-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Service name">
          <input className={inputClass} defaultValue={service?.name} placeholder="Home Deep Cleaning" required />
        </FormField>
        <FormField label="Category">
          <select className={inputClass} defaultValue={service?.category ?? ""} required>
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField label="Description">
        <textarea className={`${inputClass} min-h-28`} defaultValue={service?.description} placeholder="Describe what customers will receive" required />
      </FormField>
      <div className="grid gap-5 sm:grid-cols-3">
        <FormField label="Price">
          <input className={inputClass} defaultValue={service?.price} type="number" min="0" required />
        </FormField>
        <FormField label="Duration">
          <input className={inputClass} defaultValue={service?.duration} placeholder="90 minutes" required />
        </FormField>
        <FormField label="Location/service area">
          <input className={inputClass} defaultValue={service?.location} placeholder="Indore" required />
        </FormField>
      </div>
      <FormField label="Images" hint="UI placeholder only; upload integration can be added later.">
        <input className={inputClass} type="file" multiple />
      </FormField>
      <FormField label="Availability">
        <textarea className={`${inputClass} min-h-24`} defaultValue={service?.availability.join("\n")} placeholder="Monday 10 AM - 6 PM" required />
      </FormField>
      <div className="flex flex-wrap gap-3">
        <button className="min-h-11 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50" type="button">
          Save Draft
        </button>
        <button className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700" type="submit">
          Publish Service
        </button>
      </div>
    </form>
  );
}
