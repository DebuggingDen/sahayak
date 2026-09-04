import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { FormField, inputClass } from "@/components/ui";

export default function LoginPage() {
  return (
    <SiteShell>
      <section className="mx-auto flex max-w-md flex-1 px-4 py-12 sm:px-6">
        <form className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">Login</h1>
          <p className="mt-2 text-sm text-slate-600">Access your customer or provider workspace.</p>
          <div className="mt-6 grid gap-5">
            <FormField label="Email">
              <input className={inputClass} type="email" placeholder="you@example.com" required />
            </FormField>
            <FormField label="Password">
              <input className={inputClass} type="password" required minLength={8} />
            </FormField>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <label className="flex items-center gap-2 text-slate-700">
                <input className="h-4 w-4 rounded border-slate-300" type="checkbox" />
                Remember me
              </label>
              <a href="#" className="font-semibold text-sky-700">Forgot password?</a>
            </div>
            <button className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700" type="submit">
              Login
            </button>
          </div>
          <p className="mt-6 text-sm text-slate-600">
            New here? <Link className="font-semibold text-sky-700" href="/register">Create an account</Link>
          </p>
        </form>
      </section>
    </SiteShell>
  );
}
