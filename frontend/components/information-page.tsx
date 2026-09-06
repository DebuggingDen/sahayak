import type { ReactNode } from "react";
import { SiteShell } from "@/components/site-shell";

export function InformationPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold text-slate-950">{title}</h1>
        <div className="mt-6 max-w-3xl space-y-5 leading-7 text-slate-600">{children}</div>
      </section>
    </SiteShell>
  );
}
