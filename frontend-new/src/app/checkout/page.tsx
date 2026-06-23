"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/api";
const API = "http://localhost:5000";

export default function Checkout() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const placeOrder = async () => {
    setLoading(true);
    const token = localStorage.getItem("token")||"";
    const r = await fetch(API+"/api/orders", { method:"POST", headers: { "Content-Type":"application/json", Authorization: `Bearer ${token}` } });
    if(r.ok) { toast("Order placed!"); router.push("/orders"); }
    else { setError("Failed. Cart empty?"); }
    setLoading(false);
  };

  return (
    <div style={{maxWidth:500,margin:"60px auto",padding:30,background:"white",borderRadius:12,textAlign:"center"}}>
      <h1>💳 Checkout</h1>
      <p>Mock payment - click below</p>
      {error && <p style={{color:"red"}}>{error}</p>}
      <button onClick={placeOrder} disabled={loading} style={{padding:"14px 40px",background:loading?"#ccc":"#4caf50",color:"white",border:"none",borderRadius:6,fontSize:18,cursor:"pointer",fontWeight:"bold"}}>{loading?"Placing...":"Place Order"}</button>
    </div>
  );
}