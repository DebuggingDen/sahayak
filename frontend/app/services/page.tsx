import { SiteShell } from "@/components/site-shell";
import { SectionHeader, ServiceCard, inputClass } from "@/components/ui";
import { categories, services } from "@/lib/mock-data";

export default function ServicesPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeader
          title="Service marketplace"
          description="Search, filter, and compare trusted local professionals."
        />
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
            <input className={`${inputClass} lg:col-span-2`} placeholder="Search services" aria-label="Search services" />
            <select className={inputClass} aria-label="Category filter" defaultValue="">
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
            <input className={inputClass} placeholder="Location" aria-label="Location filter" />
            <select className={inputClass} aria-label="Price filter" defaultValue="">
              <option value="">Any price</option>
              <option>Under Rs. 800</option>
              <option>Rs. 800 - Rs. 1500</option>
              <option>Above Rs. 1500</option>
            </select>
            <select className={inputClass} aria-label="Rating filter" defaultValue="">
              <option value="">Any rating</option>
              <option>4.5 and above</option>
              <option>4.0 and above</option>
            </select>
            <select className={`${inputClass} md:col-span-3 lg:col-span-1`} aria-label="Sort services" defaultValue="recommended">
              <option value="recommended">Recommended</option>
              <option>Price: low to high</option>
              <option>Price: high to</option>
              <option>Top rated</option>
            </select>
          </div>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
