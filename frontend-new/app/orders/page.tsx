"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/Protected";
import { api, money, type Order } from "@/lib/api";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/components/AuthProvider";
import { io, type Socket } from "socket.io-client";
import { API_URL } from "@/lib/api";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  const loadOrders = () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get("/api/orders")
      .then((response) => {
        const orders = response.data.orders || [];
        setOrders(
          orders.map((order: Order) => ({
            ...order,
            items: order.items || [],
          }))
        );
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    loadOrders();
  }, [authLoading, user]);

  useEffect(() => {
    if (!user) return;

    const socket: Socket = io(API_URL, { auth: { userId: user.id } });
    socket.on("order:updated", (payload: { orderId?: string; orderNumber?: string; status?: string }) => {
      setOrders((current) =>
        current.map((order) => (order.id === payload.orderId ? { ...order, status: payload.status || order.status } : order))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const statuses = ["ALL", "PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"];
  const steps = ["PLACED", "PACKED", "SHIPPED", "DELIVERED"];
  const filteredOrders = status === "ALL" ? orders : orders.filter((order) => order.status === status);

  return (
    <Protected>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="mt-1 text-sm text-slate-600">Track current orders, review item history, and reorder from completed purchases.</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {statuses.map((item) => (
            <button
              key={item}
              className={`rounded-md border px-3 py-2 text-sm font-medium ${status === item ? "border-pink-600 bg-pink-50 text-pink-700" : "border-slate-200 bg-white text-slate-700"}`}
              onClick={() => setStatus(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex justify-center py-6"><LoadingSpinner className="h-10 w-10 text-slate-500" /></div>
        )}

        {!loading && filteredOrders.length === 0 && (
          <p className="text-slate-600">No orders yet.</p>
        )}

        {!loading && filteredOrders.length > 0 && (
          filteredOrders.map((order) => (
            <article key={order.id} className="rounded-md bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{order.orderNumber}</h2>
                  <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-pink-700">{money(order.total)}</p>
                  <p className="text-sm text-slate-600">{order.status} / {order.paymentStatus}</p>
                </div>
              </div>
              <ul className="mt-3 list-disc pl-5 text-sm text-slate-600">
                {(order.items || []).map((item) => (
                  <li key={item.id}>{item.name} x {item.quantity}</li>
                ))}
              </ul>
              <div className="mt-4">
                <div className="flex items-center gap-2">
                  {steps.map((step, index) => {
                    const currentIndex = steps.indexOf(String(order.status).toUpperCase());
                    const isCompleted = index < (currentIndex >= 0 ? currentIndex : 0);
                    const isActive = index === (currentIndex >= 0 ? currentIndex : 0);
                    const label = step === "PLACED" ? "Placed" : step;
                    return (
                      <div key={step} className="flex flex-1 items-center">
                        <div className={`flex-1 rounded-md border px-3 py-2 text-center text-xs font-semibold ${isCompleted ? "border-emerald-600 bg-emerald-50 text-emerald-700" : isActive ? "border-pink-600 bg-pink-50 text-pink-700" : "border-slate-200 bg-white text-slate-500"}`}>
                          {label}
                        </div>
                        {index < steps.length - 1 ? <div className={`mx-1 h-1 flex-1 ${isCompleted ? "bg-emerald-500" : "bg-slate-200"}`} /> : null}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="rounded-md border border-slate-300 px-3 py-2 text-sm">Download invoice</button>
                <button className="rounded-md bg-slate-950 px-3 py-2 text-sm text-white">Reorder</button>
              </div>
            </article>
          ))
        )}

      </div>
    </Protected>
  );
}
