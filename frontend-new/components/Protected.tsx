"use client";

import Link from "next/link";
import { type Role } from "@/lib/api";
import { useAuth } from "./AuthProvider";

export function Protected({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="rounded-md border border-slate-200 bg-white p-6">Loading your account...</div>;
  }

  if (!user) {
    return (
      <div className="rounded-md border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold">Login required</h1>
        <p className="mt-2 text-slate-600">Please sign in to continue.</p>
        <Link className="mt-4 inline-block rounded-md bg-pink-700 px-4 py-2 text-white" href="/login">
          Login
        </Link>
      </div>
    );
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="rounded-md border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold">Access denied</h1>
        <p className="mt-2 text-slate-600">Your account does not have access to this area.</p>
      </div>
    );
  }

  return children;
}
