"use client";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await login(email, password); router.push("/"); }
    catch (err: any) { setError(err.message); }
  };

  return (
    <div style={{maxWidth:400,margin:"60px auto",padding:30,background:"white",borderRadius:12,boxShadow:"0 2px 10px rgba(0,0,0,0.1)"}}>
      <h1 style={{fontSize:24,fontWeight:"bold",textAlign:"center",marginBottom:20}}>Login</h1>
      {error && <p style={{color:"red",marginBottom:10}}>{error}</p>}
      <form onSubmit={handle} style={{display:"flex",flexDirection:"column",gap:12}}>
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required style={{padding:10,border:"1px solid #ddd",borderRadius:6}} />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required style={{padding:10,border:"1px solid #ddd",borderRadius:6}} />
        <button type="submit" style={{padding:12,background:"#e91e63",color:"white",border:"none",borderRadius:6,fontSize:16,cursor:"pointer",fontWeight:"bold"}}>Login</button>
      </form>
      <p style={{textAlign:"center",marginTop:15,fontSize:14}}>No account? <Link href="/register" style={{color:"#e91e63"}}>Register</Link></p>
    </div>
  );
}