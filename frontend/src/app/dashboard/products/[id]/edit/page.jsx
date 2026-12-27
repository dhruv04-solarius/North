"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductForm from "@/components/seller/ProductForm";
import { apiFetch } from "@/lib/api";

export default function EditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    if (!id) return;
    // Fetch the product directly by ID for the seller's own product
    apiFetch(`/api/products/by-id/${id}`)
      .then(d => { setProduct(d); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4 max-w-2xl">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-north-border/[0.04] animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-700 dark:text-red-400 mb-4">{error}</p>
        <Link href="/dashboard/products" className="text-accent hover:underline text-sm">← Back to Products</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <Link href="/dashboard/products"
          className="flex items-center gap-1.5 text-sm text-north-text-2 hover:text-north-text transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
        <h1 className="font-display text-2xl font-semibold text-north-text">Edit Product</h1>
        <p className="mt-1 text-sm text-north-text-2 truncate">{product?.title}</p>
      </div>
      {product && <ProductForm mode="edit" initialData={product} />}
    </div>
  );
}
