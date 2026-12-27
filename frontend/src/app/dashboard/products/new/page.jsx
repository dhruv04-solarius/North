"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import ProductForm from "@/components/seller/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <div className="mb-8">
        <Link href="/dashboard/products"
          className="flex items-center gap-1.5 text-sm text-north-text-2 hover:text-north-text transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
        <h1 className="font-display text-2xl font-semibold text-north-text">Upload New Product</h1>
        <p className="mt-1 text-sm text-north-text-2">Fill in the details below to list your product on North.</p>
      </div>
      <ProductForm mode="create" />
    </div>
  );
}
