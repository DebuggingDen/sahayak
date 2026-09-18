import Link from "next/link";
import type { ReactNode } from "react";
import type { Service, ServiceStatusLabel } from "@/lib/api";
import { formatPrice } from "@/lib/format";

type Status = "Upcoming" | "Pending" | "Confirmed" | "Completed" | "Cancelled" | "Unknown" | ServiceStatusLabel;

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
}) {
  const variants = {
    primary: "bg-sky-600 text-white hover:bg-sky-700",
    secondary: "border border-slate-200 bg-white text-slate-900 hover:bg-slate-100",
    ghost: "text-slate-700 hover:bg-slate-100",
  };

  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center rounded-md px-4 py-2 text-sm font-semibold transition ${variants[variant]}`}
    >
      {children}
    </Link>
  );
}

export function SectionHeader({
  label,
  title,
  description,
}: {
  label?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      {label ? <p className="text-sm font-semibold uppercase text-sky-700">{label}</p> : null}
      <h2 className="mt-2 text-2xl font-semibold text-slate-950 sm:text-3xl">{title}</h2>
      {description ? <p className="mt-3 text-base leading-7 text-slate-600">{description}</p> : null}
    </div>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  const tone: Record<string, string> = {
    Upcoming: "bg-sky-100 text-sky-800",
    Pending: "bg-amber-100 text-amber-800",
    Confirmed: "bg-sky-100 text-sky-800",
    Completed: "bg-emerald-100 text-emerald-800",
    Cancelled: "bg-slate-200 text-slate-700",
    Unknown: "bg-slate-200 text-slate-700",
    Active: "bg-emerald-100 text-emerald-800",
    Draft: "bg-slate-200 text-slate-700",
    Paused: "bg-amber-100 text-amber-800",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone[status]}`}>
      {status}
    </span>
  );
}

export function ServiceMark({ service, size = "md" }: { service: Service; size?: "md" | "lg" }) {
  const initials = service.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2);

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-800 ${
        size === "lg" ? "h-24 w-full text-2xl" : "h-14 w-14 text-base"
      } font-bold`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex gap-4">
        <ServiceMark service={service} />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase text-slate-500">Service</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-950">{service.name}</h3>
            <p className="mt-1 text-sm text-slate-600">{service.provider?.businessName ?? service.provider?.user?.name ?? "Provider"}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{service.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
        <span>{service.duration} minutes</span>
        <span>{service.status ? "Active" : "Paused"}</span>
        <span className="font-semibold text-slate-950">From {formatPrice(service.price)}</span>
        <span />
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <ButtonLink href={`/services/${service.id}`} variant="secondary">
          View Details
        </ButtonLink>
        <ButtonLink href={`/services/${service.id}/book`}>Book Now</ButtonLink>
      </div>
    </article>
  );
}

export function EmptyState({
  title,
  action,
}: {
  title: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="text-base font-semibold text-slate-950">{title}</p>
      {action ? (
        <div className="mt-4">
          <ButtonLink href={action.href}>{action.label}</ButtonLink>
        </div>
      ) : null}
    </div>
  );
}

export function RetryMessage({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-md border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
      <p>{message}</p>
      <button type="button" onClick={onRetry} className="mt-2 font-semibold text-red-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
        Try again
      </button>
    </div>
  );
}

export function ConfirmButton({
  children,
  message,
  onConfirm,
  className,
  disabled = false,
}: {
  children: ReactNode;
  message: string;
  onConfirm: () => void;
  className: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={className}
      onClick={() => {
        if (window.confirm(message)) onConfirm();
      }}
    >
      {children}
    </button>
  );
}

export function FormField({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="mt-2">{children}</div>
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  "min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:cursor-not-allowed disabled:bg-slate-100";
