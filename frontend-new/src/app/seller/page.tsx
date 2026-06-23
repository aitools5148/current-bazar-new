"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
const API = "http://localhost:5000";

export default function SellerDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token")||"";

  useEffect(() => {
    if(!user || (user as any).role!=="SELLER") { router.push("/login"); return; }
    fetch(API+"/api/seller/products", { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d=>setProducts(d.data||[])).finally(()=>setLoading(false));
  }, [user]);

  if(loading) return <p style={{padding:40}}>Loading...</p>;

  return (
    <div style={{maxWidth:1100,margin:"30px auto",padding:20}}>
      <h1 style={{fontSize:24,fontWeight:"bold"}}>🏪 Seller Dashboard</h1>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:15,marginTop:20}}>
        {products.map((p:any)=>(
          <div key={p.id} style={{background:"white",borderRadius:12,padding:15}}>
            <p style={{fontWeight:"bold"}}>{p.name}</p>
            <p style={{color:"#e91e63"}}>₹{p.price}</p>
            <p style={{fontSize:12,color:"#999"}}>Stock: {p.stock}</p>
          </div>
        ))}
      </div>
    </div>
  );
}