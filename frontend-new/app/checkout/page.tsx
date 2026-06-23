"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Protected } from "@/components/Protected";
import { api } from "@/lib/api";

export default function CheckoutPage() {
  const router = useRouter();
  const [payment, setPayment] = useState("COD");
  const [placing, setPlacing] = useState(false);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPlacing(true);
    try {
      const response = await api.post("/api/orders", { paymentMethod: payment });
      router.push(`/orders?placed=${response.data.order.orderNumber}`);
    } catch {
      setPlacing(false);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <Protected roles={["BUYER", "ADMIN"]}>
      <form className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_340px]" onSubmit={placeOrder}>
        <section className="space-y-4 rounded-md bg-white p-6 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold">Checkout</h1>
            <p className="mt-1 text-sm text-slate-600">Use a saved-style mock address and payment method for local testing.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <input className="rounded-md border border-slate-300 px-3 py-2" placeholder="Full name" required />
            <input className="rounded-md border border-slate-300 px-3 py-2" placeholder="Phone number" required />
            <input className="rounded-md border border-slate-300 px-3 py-2 md:col-span-2" placeholder="House number, street, area" required />
            <input className="rounded-md border border-slate-300 px-3 py-2" placeholder="City" required />
            <input className="rounded-md border border-slate-300 px-3 py-2" placeholder="PIN code" required />
          </div>
        </section>
        <aside className="h-fit rounded-md bg-white p-6 shadow-sm">
          <h2 className="font-bold">Payment</h2>
          <div className="mt-4 space-y-2">
            {["COD", "UPI", "Card"].map((method) => (
              <label key={method} className="flex cursor-pointer items-center gap-3 rounded-md border border-slate-200 p-3">
                <input type="radio" name="payment" value={method} checked={payment === method} onChange={() => setPayment(method)} />
                <span className="font-medium">{method}</span>
              </label>
            ))}
          </div>
          <button className="mt-5 w-full rounded-md bg-pink-700 px-4 py-2 font-semibold text-white disabled:bg-slate-300" disabled={placing}>
            {placing ? "Placing order..." : "Place order"}
          </button>
        </aside>
      </form>
    </Protected>
  );
}
