"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authApi, type User } from "@/lib/api";

const TOKEN_KEY = "sahayak_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(TOKEN_KEY);
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: "CUSTOMER" | "PROVIDER";
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
  document.cookie = `${TOKEN_KEY}=; Path=/; Max-Age=0`;
}

function persistToken(token: string, remember: boolean) {
  window.localStorage.setItem(TOKEN_KEY, token);
  const maxAge = remember ? "; Max-Age=2592000" : "";
  document.cookie = `${TOKEN_KEY}=${token}; Path=/; SameSite=Lax${maxAge}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      await Promise.resolve();
      const token = getStoredToken();

      if (token) {
        try {
          const me = await authApi.me(token);
          if (!cancelled) setUser(me);
        } catch {
          clearToken();
        }
      }

      if (!cancelled) setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string, remember = false): Promise<User> => {
      const { accessToken } = await authApi.login(email, password);
      persistToken(accessToken, remember);
      const me = await authApi.me(accessToken);
      setUser(me);
      return me;
    },
    [],
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<User> => {
      await authApi.register(input);
      return login(input.email, input.password);
    },
    [login],
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}