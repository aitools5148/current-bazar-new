"use client";
import { useEffect, useState } from "react";
const API = "http://localhost:5000";

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token")||"";
    fetch(API+"/api/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d=>setOrders(d.data||[])).finally(()=>setLoading(false));
  }, []);

  if(loading) return <p style={{padding:40,textAlign:"center"}}>Loading...</p>;

  return (
    <div style={{maxWidth:700,margin:"30px auto",padding:20,background:"white",borderRadius:12}}>
      <h1 style={{fontSize:22,fontWeight:"bold"}}>📦 Orders</h1>
      {orders.length===0 ? <p>No orders yet.</p> : orders.map((o:any)=>(
        <div key={o.id} style={{border:"1px solid #eee",borderRadius:8,padding:15,marginBottom:12}}>
          <p style={{fontWeight:"bold"}}>Order #{o.id?.slice(0,8)}</p>
          <p style={{fontSize:18,color:"#e91e63",fontWeight:"bold"}}>₹{o.total}</p>
          <p style={{color:"#999",fontSize:12}}>{new Date(o.createdAt).toLocaleDateString("en-IN")}</p>
          <span style={{padding:"4px 12px",borderRadius:12,fontSize:12,background:"#e8f5e9",color:"#2e7d32",fontWeight:"bold"}}>{o.status}</span>
        </div>
      ))}
    </div>
  );
}