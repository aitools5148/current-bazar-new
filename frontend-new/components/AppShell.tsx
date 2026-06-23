"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { API_URL } from "@/lib/api";
import { useAuth } from "./AuthProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [toast, setToast] = useState("");
  const socketRef = useRef<Socket | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => setToast(""), 4500);
  };

  useEffect(() => {
    if (!user) {
      return;
    }

    if (socketRef.current) {
      return;
    }

    const socket = io(API_URL, { auth: { userId: user.id } });
    socketRef.current = socket;

    socket.on("notification:new", (payload: { title?: string; message?: string }) => {
      showToast(`${payload.title || "Notification"}: ${payload.message || ""}`);
    });
    socket.on("order:updated", (payload: { orderNumber?: string; status?: string }) => {
      showToast(`Order ${payload.orderNumber || ""} updated to ${payload.status || "new status"}`);
    });

    return () => {
      socket.off("notification:new");
      socket.off("order:updated");
      socket.disconnect();
      socketRef.current = null;
      if (toastTimeoutRef.current) {
        window.clearTimeout(toastTimeoutRef.current);
        toastTimeoutRef.current = null;
      }
    };
  }, [user?.id]);

  useEffect(() => {
    function onAppToast(e: any) {
      const message = e?.detail?.message || "";
      if (!message) return;
      showToast(message);
    }
    window.addEventListener("app:toast", onAppToast as EventListener);
    return () => window.removeEventListener("app:toast", onAppToast as EventListener);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" className="text-xl font-bold text-pink-700">
            Current Bazar
          </Link>
          <nav className="flex flex-1 flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
            <Link href="/">Shop</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/wishlist">Wishlist</Link>
            <Link href="/orders">Orders</Link>
            {user?.role === "SELLER" || user?.role === "ADMIN" ? <Link href="/seller">Seller</Link> : null}
            {user?.role === "ADMIN" ? <Link href="/admin">Admin</Link> : null}
          </nav>
          <div className="flex items-center gap-2 text-sm">
            {user ? (
              <>
                <span className="hidden text-slate-600 sm:inline">{user.name}</span>
                <button className="rounded-md border border-slate-300 px-3 py-2" onClick={logout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="rounded-md border border-slate-300 px-3 py-2" href="/login">
                  Login
                </Link>
                <Link className="rounded-md bg-pink-700 px-3 py-2 text-white" href="/register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6">{children}</main>
      {toast ? <div className="fixed bottom-4 right-4 z-30 max-w-sm rounded-md bg-slate-950 px-4 py-3 text-sm text-white shadow-lg">{toast}</div> : null}
    </div>
  );
}
