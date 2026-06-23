"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import type { Role } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [role, setRole] = useState<Role>("BUYER");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await register({
        name: String(form.get("name")),
        email: String(form.get("email")),
        password: String(form.get("password")),
        role,
        storeName: role === "SELLER" ? String(form.get("storeName")) : undefined,
      });
      // After successful registration, redirect user to the login page
      router.push("/login");
    } catch {
      // Better error handling: prefer server message when available
      const err = (arguments[0] as any) || null;
      const message = err?.response?.data?.message || "Unable to register. Try another email or check the form.";
      setError(message);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">Create account</h1>
      <form className="mt-5 space-y-4" onSubmit={submit}>
        <input name="name" className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Full name" required />
        <input name="email" className="w-full rounded-md border border-slate-300 px-3 py-2" type="email" placeholder="Email" required />
        <input name="password" className="w-full rounded-md border border-slate-300 px-3 py-2" type="password" placeholder="Password" required minLength={8} />
        <select className="w-full rounded-md border border-slate-300 px-3 py-2" value={role} onChange={(event) => setRole(event.target.value as Role)}>
          <option value="BUYER">Buyer</option>
          <option value="SELLER">Seller</option>
        </select>
        {role === "SELLER" ? <input name="storeName" className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Store name" required /> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="w-full rounded-md bg-pink-700 px-4 py-2 font-semibold text-white">Register</button>
      </form>
    </div>
  );
}
