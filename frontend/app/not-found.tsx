import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-slate-950">Page not found</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">The service or booking you are looking for is not available.</p>
        <Link
          href="/services"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
        >
          Browse Services
        </Link>
      </div>
    </div>
  );
}
