"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const API = "http://localhost:5000";
export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cat, setCat] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(API+"/api/categories").then(r=>r.json()).then(d=>setCategories(d.data||[])).catch(()=>{});
  }, []);
  useEffect(() => {
    setLoading(true);
    const p = new URLSearchParams();
    if(cat) p.append("category", cat);
    fetch(API+"/api/products?"+p.toString()).then(r=>r.json()).then(d=>setProducts(d.data||[])).catch(()=>{}).finally(()=>setLoading(false));
  }, [cat]);
  return (
    <div style={{maxWidth:1200,margin:"0 auto",padding:20}}>
      <div style={{display:"flex",gap:10,marginBottom:20,flexWrap:"wrap"}}>
        <button onClick={()=>setCat("")} style={{padding:"8px 16px",borderRadius:20,border:"none",cursor:"pointer",background:!cat?"#e91e63":"#eee",color:!cat?"white":"black"}}>All</button>
        {categories.map((c:any)=>(<button key={c.id} onClick={()=>setCat(c.id)} style={{padding:"8px 16px",borderRadius:20,border:"none",cursor:"pointer",background:cat===c.id?"#e91e63":"#eee",color:cat===c.id?"white":"black"}}>{c.name}</button>))}
      </div>
      {loading?<p style={{textAlign:"center",padding:40}}>Loading...</p>:products.length===0?<p style={{textAlign:"center",padding:40}}>No products found.</p>:(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:20}}>
          {products.map((p:any)=>(<Link key={p.id} href={"/products/"+p.id} style={{background:"white",borderRadius:12,padding:15,textDecoration:"none",color:"inherit",boxShadow:"0 2px 8px rgba(0,0,0,0.1)"}}><div style={{height:150,background:"#f5f5f5",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:40}}>📦</div><h3 style={{margin:"10px 0 5px",fontSize:15}}>{p.name}</h3><p style={{color:"#e91e63",fontWeight:"bold",fontSize:18,margin:0}}>₹{p.price}</p><p style={{color:"#888",fontSize:12,margin:0}}>{p.category?.name}</p></Link>))}
        </div>
      )}
    </div>
  );
}