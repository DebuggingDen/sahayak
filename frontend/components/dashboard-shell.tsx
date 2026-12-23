"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth-context";

const customerLinks = [
  ["Dashboard", "/dashboard"],
  ["My Bookings", "/dashboard/bookings"],
  ["Browse Services", "/services"],
];

const providerLinks = [
  ["Overview", "/provider"],
  ["Profile", "/provider/profile"],
  ["My Services", "/provider/services"],
  ["Availability", "/provider/availability"],
  ["Bookings", "/provider/bookings"],
];

export function DashboardShell({
  children,
  title,
  mode = "customer",
}: {
  children: ReactNode;
  title: string;
  mode?: "customer" | "provider";
}) {
  const { logout, user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const expectedRole = mode === "provider" ? "PROVIDER" : "CUSTOMER";

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== expectedRole) {
      router.replace(user.role === "PROVIDER" ? "/provider/profile" : user.role === "CUSTOMER" ? "/dashboard" : "/");
    }
  }, [expectedRole, loading, pathname, router, user]);

  if (loading || !user || user.role !== expectedRole) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-12 text-center text-sm text-slate-600">
        Checking your account...
      </div>
    );
  }
  const links = mode === "provider" ? providerLinks : customerLinks;

  function handleLogout() {
    logout();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-xl font-bold text-slate-950">
            Sahayak
          </Link>
          <Link href="/services" className="text-sm font-semibold text-sky-700">
            Browse services
          </Link>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm lg:min-h-[calc(100vh-120px)]">
          <p className="px-3 py-2 text-xs font-semibold uppercase text-slate-500">
            {mode === "provider" ? "Provider" : "Customer"}
          </p>
          <nav className="grid gap-1">
            {links.map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950"
              >
                {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            >
              Logout
            </button>
          </nav>
        </aside>
        <main>
          <h1 className="text-2xl font-semibold text-slate-950 sm:text-3xl">{title}</h1>
          <div className="mt-6">{children}</div>
        </main>
      </div>
    </div>
  );
}