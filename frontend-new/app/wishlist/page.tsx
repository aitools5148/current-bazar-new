"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { Protected } from "@/components/Protected";
import { api, money, toast, type Product } from "@/lib/api";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/components/AuthProvider";

type WishlistItem = { id: string; product: Product };

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get("/api/wishlist")
      .then((response) => setItems(response.data.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [authLoading, user]);

  async function removeItem(id: string) {
    try {
      await api.delete(`/api/wishlist/items/${id}`);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {}
  }

  async function moveToCart(id: string) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    try {
      await api.post(`/api/cart/items`, { productId: item.product.id, quantity: 1 });
      await api.delete(`/api/wishlist/items/${id}`);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast("Moved to cart");
    } catch {}
  }

  return (
    <Protected>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Wishlist</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading && (
            <div className="col-span-full flex justify-center py-6"><LoadingSpinner className="h-10 w-10 text-slate-500" /></div>
          )}

          {!loading && items.length === 0 && (
            <p className="col-span-full text-slate-600">Your wishlist is empty.</p>
          )}

          {!loading && items.length > 0 && (
            items.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-md border border-slate-200 bg-white p-4 shadow-sm">
                <div className="relative h-40 w-full overflow-hidden rounded-md">
                  <Image
                    src={item.product.images?.[0]?.url || "https://placehold.co/400"}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{item.product.name}</h3>
                    <p className="text-sm text-pink-700">{money(item.product.price)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button className="rounded-md bg-slate-950 px-3 py-1 text-white" onClick={() => moveToCart(item.id)}>Move to cart</button>
                    <button className="text-sm text-red-600" onClick={() => removeItem(item.id)}>Remove</button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </Protected>
  );
}
