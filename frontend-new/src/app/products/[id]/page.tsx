"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "@/lib/api";
const API = "http://localhost:5000";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);

  useEffect(() => {
    fetch(`${API}/api/products/${id}`).then(r=>r.json()).then(d=>setProduct(d.data));
    fetch(`${API}/api/reviews/${id}`).then(r=>r.json()).then(d=>setReviews(d.data||[]));
  }, [id]);

  const addToCart = async () => {
    await fetch(`${API}/api/cart`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${localStorage.getItem("token")}`},body:JSON.stringify({productId:id,quantity:1})});
    toast("Added to cart!");
  };

  const addToWishlist = async () => {
    await fetch(`${API}/api/wishlist`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${localStorage.getItem("token")}`},body:JSON.stringify({productId:id})});
    toast("Added to wishlist!");
  };

  const submitReview = async () => {
    await fetch(`${API}/api/reviews`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${localStorage.getItem("token")}`},body:JSON.stringify({productId:id,rating,comment})});
    setComment("");
    fetch(`${API}/api/reviews/${id}`).then(r=>r.json()).then(d=>setReviews(d.data||[]));
  };

  if(!product) return <p style={{padding:40,textAlign:"center"}}>Loading...</p>;

  return (
    <div style={{maxWidth:900,margin:"30px auto",padding:20,background:"white",borderRadius:12}}>
      <div style={{display:"flex",gap:30,flexWrap:"wrap"}}>
        <div style={{width:280,height:280,background:"#eee",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:50}}>📦</div>
        <div style={{flex:1}}>
          <h1 style={{fontSize:22,fontWeight:"bold"}}>{product.name}</h1>
          <p style={{fontSize:28,color:"#e91e63",fontWeight:"bold"}}>₹{product.price}</p>
          <p style={{color:"#666"}}>{product.description}</p>
          <p style={{fontSize:13,color:"#999"}}>Stock: {product.stock} | {product.category?.name}</p>
          <div style={{display:"flex",gap:10,marginTop:20}}>
            <button onClick={addToCart} style={{padding:"10px 24px",background:"#e91e63",color:"white",border:"none",borderRadius:6,cursor:"pointer",fontWeight:"bold"}}>🛒 Add to Cart</button>
            <button onClick={addToWishlist} style={{padding:"10px 24px",border:"2px solid #e91e63",color:"#e91e63",background:"white",borderRadius:6,cursor:"pointer"}}>❤️ Wishlist</button>
          </div>
        </div>
      </div>
      <div style={{marginTop:40}}>
        <h2>Reviews ({reviews.length})</h2>
        {user && (
          <div style={{display:"flex",gap:10,marginBottom:20}}>
            <select value={rating} onChange={e=>setRating(+e.target.value)} style={{padding:8,borderRadius:6}}>{[5,4,3,2,1].map(r=><option key={r} value={r}>{r}⭐</option>)}</select>
            <input placeholder="Write review..." value={comment} onChange={e=>setComment(e.target.value)} style={{flex:1,padding:8,borderRadius:6,border:"1px solid #ddd"}} />
            <button onClick={submitReview} style={{padding:"8px 16px",background:"#e91e63",color:"white",border:"none",borderRadius:6,cursor:"pointer"}}>Submit</button>
          </div>
        )}
        {reviews.map((r:any)=>(<div key={r.id} style={{borderBottom:"1px solid #eee",padding:"10px 0"}}><p style={{fontWeight:"bold"}}>{r.user?.name}</p><p>{"⭐".repeat(r.rating)}</p><p>{r.comment}</p></div>))}
      </div>
    </div>
  );
}