import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { ButtonLink, ServiceMark, StatusBadge } from "@/components/ui";
import { formatPrice, getService } from "@/lib/mock-data";

export default async function ServiceDetailsPage(props: PageProps<"/services/[id]">) {
  const { id } = await props.params;
  const service = getService(id);

  if (!service) {
    notFound();
  }

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/services" className="text-sm font-semibold text-sky-700">
          Back to services
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <ServiceMark service={service} size="lg" />
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <StatusBadge status={service.status} />
              <span className="text-sm font-medium text-slate-600">Rating {service.rating} from {service.reviews} reviews</span>
            </div>
            <h1 className="mt-4 text-3xl font-semibold text-slate-950 sm:text-4xl">{service.name}</h1>
            <p className="mt-3 text-lg text-slate-600">{service.provider} in {service.location}</p>
            <p className="mt-6 max-w-3xl text-base leading-7 text-slate-700">{service.description}</p>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <section className="rounded-lg border border-slate-200 bg-white p-5">
                <h2 className="text-lg font-semibold text-slate-950">What is included</h2>
                <ul className="mt-4 grid gap-3 text-sm text-slate-700">
                  {service.included.map((item) => (
                    <li key={item} className="rounded-md bg-slate-50 px-3 py-2">{item}</li>
                  ))}
                </ul>
              </section>
              <section className="rounded-lg border border-slate-200 bg-white p-5">
                <h2 className="text-lg font-semibold text-slate-950">Availability</h2>
                <ul className="mt-4 grid gap-3 text-sm text-slate-700">
                  {service.availability.map((slot) => (
                    <li key={slot} className="rounded-md bg-slate-50 px-3 py-2">{slot}</li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-semibold text-slate-950">Reviews</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {["Professional and on time.", "Clear pricing and good communication."].map((review) => (
                  <blockquote key={review} className="rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                    &quot;{review}&quot;
                  </blockquote>
                ))}
              </div>
            </section>
          </div>

          <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <p className="text-sm text-slate-600">Starting price</p>
            <p className="mt-1 text-3xl font-semibold text-slate-950">{formatPrice(service.price)}</p>
            <dl className="mt-5 grid gap-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Duration</dt><dd className="font-medium">{service.duration}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Location</dt><dd className="font-medium">{service.location}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Provider</dt><dd className="font-medium">{service.provider}</dd></div>
            </dl>
            <div className="mt-6 grid gap-3">
              <ButtonLink href={`/services/${service.id}/book`}>Book Now</ButtonLink>
              <ButtonLink href="/services" variant="secondary">Compare services</ButtonLink>
            </div>
            <div className="mt-6 rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              {service.providerBio}
            </div>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
