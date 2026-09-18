"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-bold text-slate-950">
          Sahayak
        </Link>
        <div className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <Link href="/about" className="hover:text-sky-700">
            About
          </Link>
          <Link href="/services" className="hover:text-sky-700">
            Services
          </Link>
          <Link href="/#how-it-works" className="hover:text-sky-700">
            How it works
          </Link>
          {loading ? null : user ? (
            <>
              <Link
                href={user.role === "PROVIDER" ? "/provider" : "/dashboard"}
                className="rounded-md bg-slate-100 px-3 py-1.5 font-semibold text-slate-900 hover:bg-slate-200"
              >
                {user.name}
              </Link>
              <button type="button" onClick={handleLogout} className="hover:text-sky-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-sky-700">
                Login
              </Link>
              <Link href="/register" className="hover:text-sky-700">
                Sign Up
              </Link>
            </>
          )}
          <ButtonLink href="/services">Book a Service</ButtonLink>
        </div>
        <details className="md:hidden">
          <summary className="cursor-pointer rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800">
            Menu
          </summary>
          <div className="absolute left-4 right-4 top-16 rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
            <div className="grid gap-3 text-sm font-medium text-slate-700">
              <Link href="/about">About</Link>
              <Link href="/services">Services</Link>
              <Link href="/#how-it-works">How it works</Link>
              {loading ? null : user ? (
                <>
                  <Link
                    href={user.role === "PROVIDER" ? "/provider" : "/dashboard"}
                    className="font-semibold text-slate-950"
                  >
                    {user.name}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left hover:text-sky-700"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login">Login</Link>
                  <Link href="/register">Sign Up</Link>
                </>
              )}
              <ButtonLink href="/services">Book a Service</ButtonLink>
            </div>
          </div>
        </details>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-semibold text-slate-950">Sahayak</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/services" className="hover:text-sky-700">Services</Link>
            <span className="text-slate-400" title="This page is not available yet">Help</span>
            <span className="text-slate-400" title="This page is not available yet">Contact</span>
            <span className="text-slate-400" title="This page is not available yet">Terms</span>
            <span className="text-slate-400" title="This page is not available yet">Privacy</span>
          </div>
        </div>
        <p>Book local services with verified professionals.</p>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}