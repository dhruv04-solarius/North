"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star, Download } from "lucide-react";
import { fetchWishlist, toggleWishlist } from "@/lib/api";
import clsx from "clsx";

export default function WishlistPage() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    fetchWishlist()
      .then(d => { setItems(d.wishlist||[]); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function handleRemove(productId) {
    setRemoving(productId);
    try {
      await toggleWishlist(productId);
      setItems(prev => prev.filter(i => i.id !== productId));
    } catch {}
    setRemoving(null);
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-north-text">Wishlist</h1>
        <p className="mt-1 text-sm text-north-text-2">{items.length} saved item{items.length !== 1 ? "s" : ""}.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({length:6}).map((_,i) => (
            <div key={i} className="h-56 rounded-2xl bg-north-border/[0.04] animate-pulse"/>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Heart className="w-7 h-7 text-north-text-3"/>
          </div>
          <h3 className="font-display font-semibold text-north-text">Your wishlist is empty</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Save assets you're interested in by tapping the heart icon.</p>
          <Link href="/explore" className="mt-5 px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
            Browse Assets
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => {
            const isFree = Number(item.price) === 0;
            return (
              <div key={item.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden hover:border-north-border/[0.12] transition-colors">
                <div className="relative aspect-video bg-north-border/[0.03] overflow-hidden">
                  {item.thumbnail_url
                    ? <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover"/>
                    : <div className="w-full h-full flex items-center justify-center text-north-text-3 text-xs">No preview</div>}
                  <button onClick={() => handleRemove(item.id)} disabled={removing===item.id}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 hover:bg-red-500/80 transition-colors disabled:opacity-50">
                    <Heart className="w-3.5 h-3.5 text-red-700 dark:text-red-400 fill-red-400"/>
                  </button>
                </div>
                <div className="p-4">
                  <Link href={`/products/${item.slug}`} className="text-sm font-semibold text-north-text hover:text-accent transition-colors line-clamp-1 block">
                    {item.title}
                  </Link>
                  <p className="text-xs text-north-text-2 mt-0.5 mb-3">by {item.seller_name}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-north-text-3">
                      {Number(item.average_rating) > 0 && (
                        <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-700 dark:text-yellow-400 fill-yellow-400"/>{Number(item.average_rating).toFixed(1)}</span>
                      )}
                      <span className="flex items-center gap-1"><Download className="w-3 h-3"/>{item.download_count||0}</span>
                    </div>
                    <span className={clsx("text-sm font-semibold", isFree ? "text-success" : "text-north-text")}>
                      {isFree ? "Free" : `₹${Number(item.price).toLocaleString()}`}
                    </span>
                  </div>
                  <Link href={`/products/${item.slug}`}
                    className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-accent/10 hover:bg-accent/20 text-accent text-xs font-medium transition-colors">
                    <ShoppingCart className="w-3.5 h-3.5"/>
                    {isFree ? "Get for Free" : "Buy Now"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
