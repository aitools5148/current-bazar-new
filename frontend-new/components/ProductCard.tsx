"use client";

import Image from "next/image";
import Link from "next/link";
import { api, money, toast, type Product } from "@/lib/api";
import { useAuth } from "./AuthProvider";

export function ProductCard({ product }: { product: Product }) {
  const { user } = useAuth();
  const image = product.images?.[0]?.url || "https://placehold.co/600x600?text=Current+Bazar";
  const discount =
    product.mrp && Number(product.mrp) > Number(product.price)
      ? Math.round(((Number(product.mrp) - Number(product.price)) / Number(product.mrp)) * 100)
      : 0;

  async function addToCart() {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    try {
      await api.post("/api/cart/items", { productId: product.id, quantity: 1 });
      toast("Added to cart");
    } catch {}
  }

  async function addToWishlist() {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    try {
      await api.post("/api/wishlist/items", { productId: product.id });
      toast("Added to wishlist");
    } catch {}
  }

  return (
    <article className="group overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-md">
      <Link href={`/products/${product.id}`} className="relative block bg-slate-100">
        <div className="relative h-48 w-full overflow-hidden">
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 25vw"
          />
        </div>
        {discount ? <span className="absolute left-3 top-3 rounded bg-pink-700 px-2 py-1 text-xs font-bold text-white">{discount}% off</span> : null}
      </Link>
      <div className="space-y-2 p-4">
        <Link href={`/products/${product.id}`} className="line-clamp-2 min-h-12 font-semibold text-slate-950">
          {product.name}
        </Link>
        <p className="text-sm text-slate-500">{product.seller?.storeName || "Current Bazar seller"}</p>
        <p className="text-xs text-emerald-700">{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p>
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="font-bold text-pink-700">{money(product.price)}</p>
            {product.mrp ? <p className="text-xs text-slate-400 line-through">{money(product.mrp)}</p> : null}
          </div>
          <div className="flex gap-2">
            <button className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:border-pink-400" onClick={addToWishlist} aria-label="Add to wishlist">
              Heart
            </button>
            <button
              className="rounded-md bg-slate-950 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              onClick={addToCart}
              disabled={product.stock <= 0}
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
