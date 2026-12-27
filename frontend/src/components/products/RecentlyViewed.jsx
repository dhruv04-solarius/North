"use client";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { getRecent } from "@/lib/recent";

export default function RecentlyViewed() {
  const [items, setItems] = useState([]);
  useEffect(() => setItems(getRecent()), []);
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-[1440px] px-5 md:px-12 py-12">
      <h2 className="font-display text-2xl text-north-text mb-6">Recently viewed</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {items.map(p => <ProductCard key={p.slug} product={p} />)}
      </div>
    </section>
  );
}
