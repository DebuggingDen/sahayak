export type UserRole = "CUSTOMER" | "PROVIDER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginResponse {
  accessToken: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  status: boolean;
  createdAt: string;
  updatedAt: string;
  provider?: {
    id?: string;
    businessName?: string;
    user?: {
      name?: string;
    };
  };
}

export interface Provider {
  id: string;
  businessName: string;
  description?: string;
  phone: string;
  address: string;
  status: boolean;
}

export interface Availability {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  status: boolean;
}

export const bookingStatuses = {
  PENDING: 1,
  CONFIRMED: 2,
  CANCELLED: 3,
  COMPLETED: 4,
} as const;

export type BookingStatusLabel = "Pending" | "Confirmed" | "Cancelled" | "Completed" | "Unknown";
export type ServiceStatusLabel = "Active" | "Paused";

export function bookingStatusLabel(status: number): BookingStatusLabel {
  return {
    [bookingStatuses.PENDING]: "Pending",
    [bookingStatuses.CONFIRMED]: "Confirmed",
    [bookingStatuses.CANCELLED]: "Cancelled",
    [bookingStatuses.COMPLETED]: "Completed",
  }[status] as BookingStatusLabel | undefined ?? "Unknown";
}

export interface Booking {
  id: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  status: number;
  service?: Service;
  provider?: Provider;
  customer?: User;
}

export interface CreateBookingPayload {
  serviceId: string;
  bookingDate: string;
  startTime: string;
}

export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface ServicePayload {
  name: string;
  description: string;
  price: number;
  duration: number;
}

export interface ProviderPayload {
  businessName: string;
  description: string;
  phone: string;
  address: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";
const TOKEN_KEY = "sahayak_token";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string;
}

function getStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage.getItem(TOKEN_KEY) ?? window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function getErrorMessage(data: unknown, status: number): string {
  const fallback = `Request failed with status ${status}`;

  if (!data || typeof data !== "object") {
    return fallback;
  }

  const payload = data as { message?: unknown; error?: unknown };

  if (typeof payload.message === "string") {
    return payload.message;
  }

  if (Array.isArray(payload.message) && payload.message.every((item) => typeof item === "string")) {
    return payload.message.join(", ");
  }

  return typeof payload.error === "string" ? payload.error : fallback;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, token, headers, ...rest } = options;

  const requestHeaders = new Headers(headers);

  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const authToken = token ?? getStoredToken();
  if (authToken) {
    requestHeaders.set("Authorization", `Bearer ${authToken}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const responseText = await response.text();
  let responseData: unknown;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = undefined;
    }
  }

  if (!response.ok) {
    throw new ApiError(getErrorMessage(responseData, response.status), response.status);
  }

  if (!responseText) {
    return undefined as T;
  }

  return responseData as T;
}

export const authApi = {
  login(email: string, password: string) {
    return apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
  },

  register(payload: RegisterPayload) {
    return apiFetch<User>("/auth/register", {
      method: "POST",
      body: payload,
    });
  },

  me(token: string) {
    return apiFetch<User>("/auth/me", { token });
  },
};

export const servicesApi = {
  list() {
    return apiFetch<Service[]>('/services');
  },

  get(id: string) {
    return apiFetch<Service>(`/services/${id}`);
  },

  create(payload: ServicePayload, token: string) {
    return apiFetch<Service>('/services', {
      method: 'POST',
      body: payload,
      token,
    });
  },

  update(id: string, payload: ServicePayload, token: string) {
    return apiFetch<Service>(`/services/${id}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },
};

export const providersApi = {
  create(payload: ProviderPayload) {
    return apiFetch<Provider>('/providers', { method: 'POST', body: payload });
  },

  me() {
    return apiFetch<Provider>('/providers/me');
  },

  update(payload: Partial<ProviderPayload>) {
    return apiFetch<Provider>('/providers/me', { method: 'PATCH', body: payload });
  },
};

export const availabilityApi = {
  list(providerId: string) {
    return apiFetch<Availability[]>(`/availability/provider/${providerId}`);
  },

  create(payload: Omit<Availability, 'id' | 'status'>) {
    return apiFetch<Availability>('/availability', {
      method: 'POST',
      body: payload,
    });
  },

  update(id: string, payload: Partial<Omit<Availability, 'id' | 'status'>>) {
    return apiFetch<Availability>(`/availability/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  remove(id: string) {
    return apiFetch<Availability>(`/availability/${id}`, { method: 'DELETE' });
  },
};

export const bookingsApi = {
  create(payload: CreateBookingPayload) {
    return apiFetch<Booking>('/bookings', { method: 'POST', body: payload });
  },

  mine() {
    return apiFetch<Booking[]>('/bookings/my');
  },

  provider() {
    return apiFetch<Booking[]>('/bookings/provider');
  },

  get(id: string) {
    return apiFetch<Booking>(`/bookings/${id}`);
  },

  cancel(id: string) {
    return apiFetch<Booking>(`/bookings/${id}/cancel`, { method: 'PATCH' });
  },

  updateStatus(id: string, status: number) {
    return apiFetch<Booking>(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },
};

export const paymentsApi = {
  createOrder(bookingId: string) {
    return apiFetch<PaymentOrder>(`/payments/order/${bookingId}`, { method: 'POST' });
  },

  verify(payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    return apiFetch<{ message: string; paymentId: string; status: number }>('/payments/verify', {
      method: 'POST',
      body: payload,
    });
  },
};