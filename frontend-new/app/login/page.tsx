"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("buyer@currentbazar.local");
  const [password, setPassword] = useState("Password@123");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await login(email, password);
      router.push("/");
    } catch {
      setError("Unable to login. Check your email and password.");
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">Login</h1>
      <form className="mt-5 space-y-4" onSubmit={submit}>
        <input className="w-full rounded-md border border-slate-300 px-3 py-2" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
        <input className="w-full rounded-md border border-slate-300 px-3 py-2" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="w-full rounded-md bg-pink-700 px-4 py-2 font-semibold text-white">Login</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        New here? <Link className="font-semibold text-pink-700" href="/register">Create an account</Link>
      </p>
    </div>
  );
}
