"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { api, money, toast, type Product } from "@/lib/api";

type Review = { id: string; rating: number; title?: string; comment?: string; user?: { name: string } };

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);

  const load = useCallback(() => {
    api
      .get(`/api/products/${params.id}`)
      .then((response) => setProduct(response.data.product))
      .catch(() => setProduct(null));
    api
      .get(`/api/products/${params.id}/reviews`)
      .then((response) => setReviews(response.data.reviews || []))
      .catch(() => setReviews([]));
  }, [params.id]);

  useEffect(load, [load]);

  async function addToCart() {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    try {
      await api.post("/api/cart/items", { productId: params.id, quantity: 1 });
      toast("Added to cart");
    } catch {}
  }

  async function addToWishlist() {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    try {
      await api.post("/api/wishlist/items", { productId: params.id });
      toast("Added to wishlist");
    } catch {}
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api.post(`/api/products/${params.id}/reviews`, {
        rating: Number(form.get("rating")),
        title: String(form.get("title") || ""),
        comment: String(form.get("comment") || ""),
      });
      event.currentTarget.reset();
      load();
    } catch {}
  }

  if (!product) {
    return <p>Loading product...</p>;
  }

  const image = product.images?.[0]?.url || "https://placehold.co/900x700?text=Current+Bazar";
  const gallery = product.images?.length ? product.images : [{ id: "placeholder", url: image, altText: product.name }];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <section className="space-y-3">
        <div className="relative h-[420px] w-full overflow-hidden rounded-md shadow-sm">
          <Image src={image} alt={product.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
        </div>
        <div className="grid grid-cols-4 gap-3">
          {gallery.slice(0, 4).map((item) => (
            <div key={item.id} className="relative h-20 overflow-hidden rounded-md border border-slate-200">
              <Image src={item.url} alt={item.altText || product.name} fill className="object-cover" sizes="80px" />
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-md bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">Home / {product.category?.name || "Products"}</p>
        <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>
        <p className="mt-3 text-slate-600">{product.description}</p>
        <p className="mt-5 text-3xl font-bold text-pink-700">{money(product.price)}</p>
        {product.mrp ? <p className="mt-1 text-sm text-slate-400 line-through">{money(product.mrp)}</p> : null}
        <p className="mt-1 text-sm text-slate-500">Rating {Number(product.averageRating || 0).toFixed(1)} from {product.reviewCount || 0} reviews</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Info label="Seller" value={product.seller?.storeName || "Current Bazar seller"} />
          <Info label="Availability" value={product.stock > 0 ? `${product.stock} units in stock` : "Out of stock"} />
          <Info label="Returns" value="7 day easy return" />
          <Info label="Delivery" value="Mock delivery estimate" />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {["S", "M", "L", "XL"].map((size) => (
            <button key={size} className="rounded-md border border-slate-300 px-3 py-2 text-sm">{size}</button>
          ))}
        </div>
        <div className="mt-6 flex gap-3">
          <button className="rounded-md bg-slate-950 px-4 py-2 text-white disabled:bg-slate-300" onClick={addToCart} disabled={product.stock <= 0}>Add to cart</button>
          <button className="rounded-md border border-slate-300 px-4 py-2" onClick={addToWishlist}>Wishlist</button>
        </div>
      </section>
      <section className="rounded-md bg-white p-6 shadow-sm lg:col-span-2">
        <h2 className="text-xl font-bold">Questions and answers</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Info label="Is this seller verified?" value="Seller information is attached to every product listing." />
          <Info label="Can I pay on delivery?" value="Checkout supports a COD mock flow for local testing." />
        </div>
      </section>
      <section className="rounded-md bg-white p-6 shadow-sm lg:col-span-2">
        <h2 className="text-xl font-bold">Reviews</h2>
        {user ? (
          <form className="mt-4 grid gap-3 md:grid-cols-[120px_1fr_1fr_auto]" onSubmit={submitReview}>
            <input name="rating" type="number" min="1" max="5" defaultValue="5" className="rounded-md border border-slate-300 px-3 py-2" />
            <input name="title" placeholder="Title" className="rounded-md border border-slate-300 px-3 py-2" />
            <input name="comment" placeholder="Comment" className="rounded-md border border-slate-300 px-3 py-2" />
            <button className="rounded-md bg-pink-700 px-4 py-2 text-white">Post</button>
          </form>
        ) : null}
        <div className="mt-5 space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-md border border-slate-200 p-3">
              <p className="font-semibold">{review.rating}/5 {review.title}</p>
              <p className="text-sm text-slate-600">{review.comment}</p>
              <p className="mt-1 text-xs text-slate-400">{review.user?.name}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-950">{value}</p>
    </div>
  );
}
