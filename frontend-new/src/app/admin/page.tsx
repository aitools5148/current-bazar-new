"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
const API = "http://localhost:5000";

export default function AdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({users:0,products:0,orders:0});
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token")||"";

  useEffect(() => {
    if(!user || (user as any).role!=="admin") { router.push("/login"); return; }
    fetch(API+"/api/admin/stats", { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d=>setStats(d.data)).finally(()=>setLoading(false));
  }, [user]);

  if(loading) return <p style={{padding:40}}>Loading...</p>;

  return (
    <div style={{maxWidth:1100,margin:"30px auto",padding:20}}>
      <h1 style={{fontSize:24,fontWeight:"bold"}}>🛡️ Admin Dashboard</h1>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,marginTop:20}}>
        <div style={{background:"#667eea",color:"white",borderRadius:12,padding:25,textAlign:"center"}}><p style={{fontSize:36,margin:0}}>{stats.users}</p><p>Users</p></div>
        <div style={{background:"#f5576c",color:"white",borderRadius:12,padding:25,textAlign:"center"}}><p style={{fontSize:36,margin:0}}>{stats.products}</p><p>Products</p></div>
        <div style={{background:"#4facfe",color:"white",borderRadius:12,padding:25,textAlign:"center"}}><p style={{fontSize:36,margin:0}}>{stats.orders}</p><p>Orders</p></div>
      </div>
    </div>
  );
}