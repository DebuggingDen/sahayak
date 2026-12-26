"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ButtonLink, ConfirmButton, StatusBadge } from "@/components/ui";
import { bookingStatusLabel, bookingStatuses, bookingsApi, paymentsApi, type Booking } from "@/lib/api";
import { formatPrice } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void };
  }
}

export default function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    bookingsApi.get(id)
      .then((loadedBooking) => { if (!cancelled) setBooking(loadedBooking); })
      .catch((requestError) => { if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Unable to load booking."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  async function cancelBooking() {
    setWorking(true);
    setError(null);
    try {
      setBooking(await bookingsApi.cancel(id));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to cancel booking.");
    } finally {
      setWorking(false);
    }
  }

  async function payBooking() {
    setWorking(true);
    setError(null);
    setPaymentMessage(null);
    try {
      const order = await paymentsApi.createOrder(id);
      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Unable to load Razorpay Checkout."));
          document.body.appendChild(script);
        });
      }
      if (!window.Razorpay) throw new Error("Razorpay Checkout is unavailable.");
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Sahayak",
        description: booking?.service?.name ?? "Service booking",
        order_id: order.orderId,
        modal: {
          ondismiss: () => {
            setWorking(false);
            setPaymentMessage("Payment was cancelled. You can try again.");
          },
        },

        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const result = await paymentsApi.verify({ razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature });
            setPaymentMessage(result.message);
            setBooking(await bookingsApi.get(id));
          } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : "Payment verification failed.");
          } finally {
            setWorking(false);
          }
        },
      });
      checkout.on("payment.failed", (response) => {
        setWorking(false);
        setError(response.error?.description ?? "Payment failed. Please try again.");
      });
      checkout.open();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to start payment.");
      setWorking(false);
    }
  }

  return (
    <DashboardShell title={booking ? `Booking ${booking.id}` : "Booking details"}>
      {loading ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading booking...</p> : null}
      {error && !booking ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {booking ? <>
      {error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {paymentMessage ? <p className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{paymentMessage}</p> : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-950">{booking.service?.name ?? "Service"}</h2>
            <StatusBadge status={bookingStatusLabel(booking.status)} />
          </div>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Provider</dt><dd className="mt-1 font-medium text-slate-950">{booking.provider?.businessName ?? "Provider"}</dd></div>
            <div><dt className="text-slate-500">Customer</dt><dd className="mt-1 font-medium text-slate-950">{booking.customer?.name ?? "Customer"}</dd></div>
            <div><dt className="text-slate-500">Date</dt><dd className="mt-1 font-medium text-slate-950">{booking.bookingDate}</dd></div>
            <div><dt className="text-slate-500">Time</dt><dd className="mt-1 font-medium text-slate-950">{booking.startTime.slice(0, 5)} to {booking.endTime.slice(0, 5)}</dd></div>
            <div><dt className="text-slate-500">Price</dt><dd className="mt-1 font-medium text-slate-950">{formatPrice(Number(booking.service?.price ?? 0))}</dd></div>
          </dl>
          <div className="mt-6 rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-700">
            Booking details are managed by the service provider.
          </div>
        </section>
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Actions</h2>
          <div className="mt-4 grid gap-3">
            {booking.status === bookingStatuses.PENDING || booking.status === bookingStatuses.CONFIRMED ? <ConfirmButton disabled={working} onConfirm={() => void cancelBooking()} message="Cancel this booking?" className="min-h-11 rounded-md border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60">{working ? "Updating..." : "Cancel Booking"}</ConfirmButton> : null}
            {booking.status === bookingStatuses.PENDING || booking.status === bookingStatuses.CONFIRMED ? <button disabled={working} onClick={() => void payBooking()} className="min-h-11 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60">Pay securely</button> : null}
            <Link href="/services" className="min-h-11 rounded-md border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50">Browse services</Link>
            <ButtonLink href="/dashboard/bookings" variant="secondary">Back to bookings</ButtonLink>
          </div>
        </aside>
      </div>
      </> : null}
    </DashboardShell>
  );
}
