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
    user?: {
      name?: string;
    };
  };
}

export interface ServicePayload {
  name: string;
  description: string;
  price: number;
  duration: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";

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

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, token, headers, ...rest } = options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string> | undefined),
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      if (typeof data.message === "string") {
        message = data.message;
      } else if (Array.isArray(data.message)) {
        message = data.message.join(", ");
      } else if (typeof data.error === "string") {
        message = data.error;
      }
    } catch {
      // ignore response body parsing errors
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const authApi = {
  login(email: string, password: string) {
    return apiFetch<{ accessToken: string }>("/auth/login", {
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