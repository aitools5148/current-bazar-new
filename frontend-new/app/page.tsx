"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { api, money, type Product } from "@/lib/api";

type Category = { id: string; name: string; slug: string };

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/categories")
      .then((response) => setCategories(response.data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get("/api/products", { params: { q: q || undefined, category: category || undefined } })
      .then((response) => setProducts(response.data.items || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [q, category]);

  const featured = products.slice(0, 4);
  const dealProducts = products.filter((product) => product.mrp && Number(product.mrp) > Number(product.price)).slice(0, 4);
  const trending = products.slice(4, 12);

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
          <div className="p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-wide text-pink-700">Fresh drops from local sellers</p>
            <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">Current Bazar</h1>
            <p className="mt-4 max-w-2xl text-base text-slate-600">
              Shop daily essentials, fashion, home goods and electronics with seller-direct prices, quick discovery, and buyer-first order tracking.
            </p>
            <div className="mt-6 grid gap-3 md:grid-cols-[1fr_220px]">
              <input
                className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-pink-600 focus:ring-2 focus:ring-pink-100"
                placeholder="Search sarees, headphones, kitchen..."
                value={q}
                onChange={(event) => setQ(event.target.value)}
              />
              <select
                className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-pink-600 focus:ring-2 focus:ring-pink-100"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
              <TrustPill label="COD ready" value="Mock payments" />
              <TrustPill label="Seller network" value={`${categories.length || 6}+ categories`} />
              <TrustPill label="Live updates" value="Socket alerts" />
            </div>
          </div>
          <div className="bg-slate-950 p-5 text-white">
            <div className="grid h-full min-h-72 grid-cols-2 gap-3">
              {featured.length ? (
                featured.map((product) => (
                  <div key={product.id} className="overflow-hidden rounded-md bg-white/10">
                    <div className="relative h-32 w-full overflow-hidden">
                      <Image
                        src={product.images?.[0]?.url || "https://placehold.co/500x500?text=Current+Bazar"}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 25vw"
                      />
                    </div>
                    <div className="p-3">
                      <p className="line-clamp-1 text-sm font-semibold">{product.name}</p>
                      <p className="text-sm text-pink-200">{money(product.price)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 flex h-full items-center justify-center rounded-md border border-white/10 text-sm text-slate-300">
                  Product highlights appear here when the catalog is loaded.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.slice(0, 8).map((item) => (
          <button
            key={item.id}
            className={`rounded-md border px-4 py-3 text-left text-sm font-semibold transition ${
              category === item.slug ? "border-pink-600 bg-pink-50 text-pink-700" : "border-slate-200 bg-white hover:border-pink-300"
            }`}
            onClick={() => setCategory((current) => (current === item.slug ? "" : item.slug))}
          >
            {item.name}
          </button>
        ))}
      </section>

      {dealProducts.length > 0 ? (
        <section className="space-y-4">
          <SectionTitle title="Flash Deals" subtitle="Discounted products with visible MRP savings." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <SectionTitle title={q || category ? "Search Results" : "Trending Products"} subtitle="Browse reliable picks from Current Bazar sellers." />
        {loading ? <p className="rounded-md bg-white p-5 text-slate-600 shadow-sm">Loading products...</p> : null}
        {!loading && products.length === 0 ? <p className="rounded-md bg-white p-5 text-slate-600 shadow-sm">No products found.</p> : null}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(q || category ? products : trending.length ? trending : products).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <InfoCard title="For buyers" text="Wishlist items, move them to cart, place mock COD/Card/UPI orders, and track every order from one page." />
        <InfoCard title="For sellers" text="Create catalog items, upload images, monitor orders, and update fulfillment statuses from the dashboard." />
        <InfoCard title="For admins" text="Review platform revenue, users, products, and order operations from a central command view." />
      </section>
    </div>
  );
}

function TrustPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
    </div>
  );
}

function InfoCard({ title, text }: { title: string; text: string }) {
  return (
    <article className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-bold text-slate-950">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
    </article>
  );
}
