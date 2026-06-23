"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const API = "http://localhost:5000";

export default function Wishlist() {
  const [items, setItems] = useState<any[]>([]);

  const fetchWishlist = async () => {
    const token = localStorage.getItem("token")||"";
    const r = await fetch(API+"/api/wishlist", { headers: { Authorization: `Bearer ${token}` } });
    const d = await r.json();
    setItems(d.data||[]);
  };

  useEffect(() => { fetchWishlist(); }, []);

  const remove = async (id:string) => {
    const token = localStorage.getItem("token")||"";
    await fetch(`${API}/api/wishlist/${id}`, { method:"DELETE", headers: { Authorization: `Bearer ${token}` } });
    fetchWishlist();
  };

  return (
    <div style={{maxWidth:700,margin:"30px auto",padding:20,background:"white",borderRadius:12}}>
      <h1 style={{fontSize:22,fontWeight:"bold"}}>❤️ Wishlist</h1>
      {items.length===0 ? <p>Empty. <Link href="/">Browse</Link></p> : items.map((item:any)=>(
        <div key={item.id} style={{display:"flex",justifyContent:"space-between",borderBottom:"1px solid #eee",padding:"12px 0"}}>
          <Link href={`/products/${item.productId}`} style={{fontWeight:"bold",textDecoration:"none",color:"inherit"}}>{item.product?.name}</Link>
          <button onClick={()=>remove(item.id)} style={{color:"red",background:"none",border:"none",cursor:"pointer"}}>❌</button>
        </div>
      ))}
    </div>
  );
}