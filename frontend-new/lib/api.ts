"use client";

import axios from "axios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000";

export const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    // prefer the simple 'token' key, fall back to the older 'current_bazar_token'
    const token = window.localStorage.getItem("token") || window.localStorage.getItem("current_bazar_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err?.response?.data?.message || err?.message || "An error occurred";
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("app:toast", { detail: { message } }));
    }
    return Promise.reject(err);
  }
);

export type Role = "BUYER" | "SELLER" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  sellerProfile?: { id: string; storeName: string; slug: string } | null;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string | number;
  mrp?: string | number | null;
  stock: number;
  status: string;
  averageRating?: string | number;
  reviewCount?: number;
  category?: { id: string; name: string; slug: string };
  seller?: { id: string; storeName: string; slug?: string };
  images?: { id: string; url: string; altText?: string | null }[];
};

export type CartItem = {
  id: string;
  quantity: number;
  product: Product;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string | number;
  createdAt: string;
  items: { id: string; name: string; quantity: number; total: string | number; product?: Product }[];
};

export type OrderItem = {
  id: string;
  orderNumber?: string;
  order?: { orderNumber: string };
  product: Product;
  quantity?: number;
  total?: string | number;
  status: string;
};

export function money(value: string | number | null | undefined) {
  return `Rs ${Number(value || 0).toLocaleString("en-IN")}`;
}

export function toast(message: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("app:toast", { detail: { message } }));
  }
}
