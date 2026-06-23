"use client";

import Image from "next/image";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

const API_URL = "http://localhost:5000";

export default function SellerImageUploadPage() {
  const [product, setProduct] = useState({
    name: "",
    price: "",
    stock: "1",
    description: "",
    category: "",
    image: "",
  });
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== "SELLER")) {
      router.push("/");
    }
  }, [user, loading, router]);

  useEffect(() => {
    api
      .get("/api/categories")
      .then((response) => setCategories(response.data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);
    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      if (data.url) {
        setProduct((prev) => ({ ...prev, image: data.url }));
      } else {
        throw new Error("Upload did not return a URL");
      }
    } catch (uploadError) {
      console.error("Error uploading image:", uploadError);
      setError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (field: keyof typeof product, value: string) => {
    setProduct((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!product.name.trim()) {
      setError("Product name is required.");
      return false;
    }
    if (!product.price || Number(product.price) <= 0) {
      setError("Price must be a positive number.");
      return false;
    }
    if (!product.stock || Number(product.stock) < 1) {
      setError("Stock must be at least 1.");
      return false;
    }
    if (!product.description.trim()) {
      setError("Description is required.");
      return false;
    }
    if (!product.category) {
      setError("Please select a category.");
      return false;
    }
    if (!product.image) {
      setError("Please upload a product image before submitting.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user) {
      setError("Please login to add products.");
      return;
    }

    if (user.role !== "SELLER") {
      setError("Access denied: seller only.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/api/seller/products", {
        name: product.name.trim(),
        price: Number(product.price),
        stock: Number(product.stock),
        description: product.description.trim(),
        categoryId: product.category,
        image: product.image,
      });

      setSuccess("Product added successfully.");
      setProduct({ name: "", price: "", stock: "1", description: "", category: "", image: "" });
    } catch (submitError: any) {
      console.error("Error submitting product:", submitError);
      const msg = submitError?.response?.data?.message || submitError?.message || "Failed to add product. Please try again.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 700, margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, marginBottom: 16 }}>Add New Product</h1>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8 }}>Product Name</label>
          <input
            type="text"
            value={product.name}
            onChange={(e) => handleChange("name", e.target.value)}
            style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8 }}>Price</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={product.price}
            onChange={(e) => handleChange("price", e.target.value)}
            style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8 }}>Stock</label>
          <input
            type="number"
            min="1"
            value={product.stock}
            onChange={(e) => handleChange("stock", e.target.value)}
            style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8 }}>Description</label>
          <textarea
            value={product.description}
            onChange={(e) => handleChange("description", e.target.value)}
            rows={5}
            style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8 }}>Category</label>
          <select
            value={product.category}
            onChange={(e) => handleChange("category", e.target.value)}
            style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8 }}>
            Upload product image
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              disabled={uploading}
              style={{ display: "block", marginTop: 8 }}
            />
          </label>
          {uploading && <p>Uploading image...</p>}
        </div>

        {product.image && (
          <div style={{ marginBottom: 16, position: "relative", minHeight: 240 }}>
            <p>Image uploaded successfully:</p>
            <div className="relative mt-3 h-60 w-full overflow-hidden rounded-lg">
              <Image src={product.image} alt="Uploaded product" fill className="object-cover" />
            </div>
          </div>
        )}

        {error && <p style={{ color: "red", marginBottom: 16 }}>{error}</p>}
        {success && <p style={{ color: "green", marginBottom: 16 }}>{success}</p>}

        <button
          type="submit"
          disabled={submitting || uploading}
          style={{
            padding: "12px 20px",
            borderRadius: 8,
            border: "none",
            backgroundColor: "#0070f3",
            color: "white",
            cursor: "pointer",
          }}
        >
          {submitting ? "Submitting..." : "Add Product"}
        </button>
      </form>
    </div>
  );
}
