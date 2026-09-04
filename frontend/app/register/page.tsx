import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { FormField, inputClass } from "@/components/ui";

export default function RegisterPage() {
  return (
    <SiteShell>
      <section className="mx-auto flex max-w-2xl flex-1 px-4 py-12 sm:px-6">
        <form className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">Create account</h1>
          <p className="mt-2 text-sm text-slate-600">Register as a customer or provider. Authentication wiring can connect to the backend later.</p>
          <div className="mt-6 grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Name">
                <input className={inputClass} placeholder="Full name" required />
              </FormField>
              <FormField label="Phone">
                <input className={inputClass} placeholder="+91..." required />
              </FormField>
            </div>
            <FormField label="Email">
              <input className={inputClass} type="email" placeholder="you@example.com" required />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Password">
                <input className={inputClass} type="password" required minLength={8} />
              </FormField>
              <FormField label="Confirm password">
                <input className={inputClass} type="password" required minLength={8} />
              </FormField>
            </div>
            <FormField label="Role">
              <select className={inputClass} defaultValue="customer">
                <option value="customer">Customer</option>
                <option value="provider">Provider</option>
              </select>
            </FormField>
            <button className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700" type="submit">
              Sign Up
            </button>
          </div>
          <p className="mt-6 text-sm text-slate-600">
            Already have an account? <Link className="font-semibold text-sky-700" href="/login">Login</Link>
          </p>
        </form>
      </section>
    </SiteShell>
  );
}
