"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/Protected";
import { api, money, type Order, type Product, type User } from "@/lib/api";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/components/AuthProvider";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

type Analytics = { users: number; sellers: number; products: number; activeProducts: number; orders: number; revenue: number };
type SalesPoint = { date: string; sales: number };

export default function AdminPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [salesStats, setSalesStats] = useState<SalesPoint[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  async function load() {
    if (!user || user.role !== "ADMIN") {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [analyticsRes, statsRes, usersRes, productsRes, ordersRes] = await Promise.all([
        api.get("/api/admin/analytics"),
        api.get("/api/admin/stats"),
        api.get("/api/admin/users"),
        api.get("/api/admin/products"),
        api.get("/api/admin/orders"),
      ]);
      setAnalytics(analyticsRes.data.analytics);
      setSalesStats(statsRes.data.stats || []);
      setUsers(usersRes.data.users || []);
      setProducts(productsRes.data.products || []);
      setOrders(ordersRes.data.orders || []);
    } catch {
      setAnalytics(null);
      setSalesStats([]);
      setUsers([]);
      setProducts([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (!authLoading) load(); }, [authLoading, user]);

  async function updateStatus(orderId: string, status: string) {
    try {
      await api.patch(`/api/admin/orders/${orderId}/status`, { status });
      load();
    } catch {}
  }

  return (
    <Protected roles={["ADMIN"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        {loading ? (
          <div className="rounded-md bg-white p-5 shadow-sm"><div className="flex justify-center py-6"><LoadingSpinner className="h-10 w-10 text-slate-500" /></div></div>
        ) : (
        <section className="grid gap-4 md:grid-cols-6">
          <Metric label="Users" value={analytics?.users || 0} />
          <Metric label="Sellers" value={analytics?.sellers || 0} />
          <Metric label="Products" value={analytics?.products || 0} />
          <Metric label="Active" value={analytics?.activeProducts || 0} />
          <Metric label="Orders" value={analytics?.orders || 0} />
          <Metric label="Revenue" value={money(analytics?.revenue || 0)} />
        </section>
        )}

        <Panel title="Sales trend (last 7 days)">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => money(Number(value || 0))} />
                <Line type="monotone" dataKey="sales" stroke="#e91e63" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Users">
          <Table rows={users.map((user) => [user.name, user.email, user.role])} />
        </Panel>

        <Panel title="Products">
          <Table rows={products.map((product) => [product.name, product.status, money(product.price)])} />
        </Panel>

        <Panel title="Orders">
          <div className="space-y-2">
            {orders.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
                <span>{order.orderNumber} - {money(order.total)} - {order.status}</span>
                <select className="rounded-md border px-3 py-2" value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)}>
                  {["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"].map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </Protected>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-md bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-xl font-bold">{value}</p></div>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-md bg-white p-5 shadow-sm"><h2 className="text-lg font-bold">{title}</h2><div className="mt-4">{children}</div></section>;
}

function Table({ rows }: { rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <tbody>{rows.map((row, index) => <tr key={index} className="border-b">{row.map((cell, cellIndex) => <td key={cellIndex} className="py-2 pr-3">{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
