"use client";

import { useSyncExternalStore } from "react";
import { bookings, type BookingStatus } from "@/lib/mock-data";

const storageKey = "sahayak:provider:booking-statuses";
const changeEvent = "sahayak:provider:bookings-changed";

function readSnapshot() {
  try {
    return localStorage.getItem(storageKey) ?? "{}";
  } catch {
    return "{}";
  }
}

function parseStatuses(raw: string): Record<string, BookingStatus> {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([id, status]) =>
      bookings.some((booking) => booking.id === id) &&
      ["Pending", "Upcoming", "Completed", "Cancelled"].includes(status),
    ));
  } catch {
    return {};
  }
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(changeEvent, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(changeEvent, notify);
  };
}

export function useProviderBookings() {
  const raw = useSyncExternalStore(subscribe, readSnapshot, () => "{}");
  const statuses = parseStatuses(raw);
  return bookings.map((booking) => ({ ...booking, status: statuses[booking.id] ?? booking.status }));
}

export function updateProviderBooking(id: string, next: BookingStatus) {
  const booking = bookings.find((item) => item.id === id);
  if (!booking) throw new Error("Booking not found.");
  const statuses = parseStatuses(readSnapshot());
  const current = statuses[id] ?? booking.status;
  const allowed = (current === "Pending" && (next === "Upcoming" || next === "Cancelled")) ||
    (current === "Upcoming" && next === "Completed");
  if (!allowed) throw new Error("This booking has changed. Please check its current status.");
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...statuses, [id]: next }));
  } catch {
    throw new Error("Could not save this change. Please allow browser storage and try again.");
  }
  window.dispatchEvent(new Event(changeEvent));
}
