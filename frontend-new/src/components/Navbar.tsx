"use client";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [s, setS] = useState("");

  return (
    <nav style={{background:"white",boxShadow:"0 1px 3px rgba(0,0,0,0.1)",padding:"12px 20px",position:"sticky",top:0,zIndex:100}}>
      <div style={{maxWidth:1200,margin:"0 auto",display:"flex",alignItems:"center",gap:20}}>
        <Link href="/" style={{fontSize:22,fontWeight:"bold",color:"#e91e63",textDecoration:"none"}}>Current Bazar</Link>
        <form onSubmit={e=>{e.preventDefault();if(s.trim())window.location.href="/?search="+s;}} style={{flex:1}}>
          <input type="text" placeholder="Search products..." value={s} onChange={e=>setS(e.target.value)} style={{width:"100%",padding:"8px 12px",border:"1px solid #ddd",borderRadius:6}} />
        </form>
        <div style={{display:"flex",gap:15,fontSize:14,alignItems:"center"}}>
          <Link href="/cart">Cart</Link>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/orders">Orders</Link>
          {user ? (
            <>
              {user.role==="seller"&&<Link href="/seller">Sell</Link>}
              {user.role==="admin"&&<Link href="/admin">Admin</Link>}
              <span>Hi, {user.name}</span>
              <button onClick={logout} style={{color:"red",background:"none",border:"none",cursor:"pointer"}}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}