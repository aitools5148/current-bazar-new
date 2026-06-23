"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Protected } from "@/components/Protected";
import { api, money, type CartItem } from "@/lib/api";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/components/AuthProvider";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [coupon, setCoupon] = useState("");
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  async function load() {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await api.get("/api/cart");
      setItems(response.data.items || []);
      setSubtotal(response.data.summary?.subtotal || 0);
    } catch {
      setItems([]);
      setSubtotal(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (!authLoading) load(); }, [authLoading, user]);

  async function update(id: string, quantity: number) {
    try {
      await api.patch(`/api/cart/items/${id}`, { quantity });
      load();
    } catch {}
  }

  async function removeItem(id: string) {
    try {
      await api.delete(`/api/cart/items/${id}`);
      load();
    } catch {}
  }

  const discount = coupon.trim().toUpperCase() === "BAZAR10" ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal > 0 && subtotal - discount < 499 ? 49 : 0;
  const total = Math.max(0, subtotal - discount + shipping);

  return (
    <Protected>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-3">
          <div>
            <h1 className="text-2xl font-bold">Cart</h1>
            <p className="mt-1 text-sm text-slate-600">Review quantities, apply a coupon, and move into checkout when ready.</p>
          </div>

          {loading && (
            <div className="mt-6 flex items-center justify-center"><LoadingSpinner className="h-10 w-10 text-slate-500" /></div>
          )}

          {!loading && items.length === 0 && (
            <p className="mt-4 text-slate-600">Your cart is empty.</p>
          )}

          {!loading && items.length > 0 && (
            items.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-md bg-white p-4 shadow-sm">
                <div className="relative h-24 w-24 overflow-hidden rounded-md">
                  <Image
                    src={item.product.images?.[0]?.url || "https://placehold.co/200"}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
                <div className="flex-1">
                  <h2 className="font-semibold">{item.product.name}</h2>
                  <p className="text-pink-700">{money(item.product.price)}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button className="rounded border px-2" onClick={() => update(item.id, Math.max(1, item.quantity - 1))}>-</button>
                    <span>{item.quantity}</span>
                    <button className="rounded border px-2" onClick={() => update(item.id, item.quantity + 1)}>+</button>
                    <button className="ml-3 text-sm text-red-600" onClick={() => removeItem(item.id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>

        <aside className="sticky top-24 h-fit rounded-md bg-white p-5 shadow-sm">
          <h2 className="font-bold">Order summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <label className="block">
              <span className="font-medium text-slate-700">Coupon code</span>
              <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Try BAZAR10" value={coupon} onChange={(event) => setCoupon(event.target.value)} />
            </label>
            <p className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></p>
            <p className="flex justify-between text-emerald-700"><span>Discount</span><span>-{money(discount)}</span></p>
            <p className="flex justify-between"><span>Shipping</span><span>{shipping ? money(shipping) : "Free"}</span></p>
            <p className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold"><span>Total</span><span>{money(total)}</span></p>
          </div>
          <Link className={`mt-5 block rounded-md px-4 py-2 text-center font-semibold text-white ${items.length ? "bg-pink-700" : "pointer-events-none bg-slate-300"}`} href="/checkout">Proceed to checkout</Link>
        </aside>
      </div>
    </Protected>
  );
}
