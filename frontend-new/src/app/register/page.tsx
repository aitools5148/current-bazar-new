"use client";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Register() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await register({ name, email, password, role: 'BUYER' }); setOk("Done! Redirecting..."); setTimeout(() => router.push("/login"), 1500); }
    catch (err: any) { setError(err.message); }
  };

  return (
    <div style={{maxWidth:400,margin:"60px auto",padding:30,background:"white",borderRadius:12,boxShadow:"0 2px 10px rgba(0,0,0,0.1)"}}>
      <h1 style={{fontSize:24,fontWeight:"bold",textAlign:"center",marginBottom:20}}>Register</h1>
      {error && <p style={{color:"red"}}>{error}</p>}
      {ok && <p style={{color:"green"}}>{ok}</p>}
      <form onSubmit={handle} style={{display:"flex",flexDirection:"column",gap:12}}>
        <input type="text" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} required style={{padding:10,border:"1px solid #ddd",borderRadius:6}} />
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required style={{padding:10,border:"1px solid #ddd",borderRadius:6}} />
        <input type="password" placeholder="Password (min 6)" value={password} onChange={e=>setPassword(e.target.value)} required style={{padding:10,border:"1px solid #ddd",borderRadius:6}} />
        <button type="submit" style={{padding:12,background:"#e91e63",color:"white",border:"none",borderRadius:6,fontSize:16,cursor:"pointer"}}>Register</button>
      </form>
      <p style={{textAlign:"center",marginTop:15,fontSize:14}}>Have account? <Link href="/login" style={{color:"#e91e63"}}>Login</Link></p>
    </div>
  );
}