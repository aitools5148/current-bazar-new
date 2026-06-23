"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, type Role, type User } from "@/lib/api";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { name: string; email: string; password: string; role: Role; storeName?: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = window.localStorage.getItem("current_bazar_token");
    if (!savedToken) {
      setLoading(false);
      return;
    }

    setToken(savedToken);
    api
      .get("/api/auth/me")
      .then((response) => setUser(response.data.user))
      .catch(() => window.localStorage.removeItem("current_bazar_token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const response = await api.post("/api/auth/login", { email, password });
    window.localStorage.setItem("current_bazar_token", response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
  }

  async function register(input: { name: string; email: string; password: string; role: Role; storeName?: string }) {
    const response = await api.post("/api/auth/register", input);
    window.localStorage.setItem("current_bazar_token", response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
  }

  function logout() {
    window.localStorage.removeItem("current_bazar_token");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(() => ({ user, token, loading, login, register, logout }), [user, token, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
