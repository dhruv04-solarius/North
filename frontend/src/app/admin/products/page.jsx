"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Star, Trash2, ExternalLink } from "lucide-react";
import { fetchAdminProducts, updateAdminProductStatus, toggleAdminProductFeatured, deleteAdminProduct } from "@/lib/api";
import clsx from "clsx";

const STATUSES = ["draft", "published", "archived"];
const STATUS_STYLE = {
  published: "bg-success/15 text-success",
  draft:     "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400",
  archived:  "bg-slate-500/15 text-north-text-2",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [total, setTotal]       = useState(0);
  const [q, setQ]               = useState("");
  const [status, setStatus]     = useState("");
  const [loading, setLoading]   = useState(true);
  const [busyId, setBusyId]     = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchAdminProducts({ q: q || undefined, status: status || undefined, limit: 50 })
      .then(d => { setProducts(d.products || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [q, status]);

  async function handleStatusChange(id, newStatus) {
    setBusyId(id);
    try {
      await updateAdminProductStatus(id, newStatus);
      setProducts(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
    } catch {}
    setBusyId(null);
  }

  async function handleFeaturedToggle(p) {
    setBusyId(p.id);
    try {
      await toggleAdminProductFeatured(p.id, !p.is_featured);
      setProducts(prev => prev.map(x => x.id === p.id ? { ...x, is_featured: !p.is_featured } : x));
    } catch {}
    setBusyId(null);
  }

  async function handleDelete(id) {
    if (!confirm("Permanently delete this product? This can't be undone.")) return;
    setBusyId(id);
    try {
      await deleteAdminProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      setTotal(t => t - 1);
    } catch {}
    setBusyId(null);
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-north-text">Products</h1>
        <p className="mt-1 text-sm text-north-text-2">{loading ? "Loading…" : `${total} product${total !== 1 ? "s" : ""}`}</p>
      </div>

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="flex items-center gap-2 bg-north-border/5 border border-north-border/10 rounded-xl px-3.5 py-2.5 text-sm flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-north-text-3 flex-shrink-0" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search title…"
            className="bg-transparent outline-none text-north-text placeholder:text-north-text-3 w-full" />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="rounded-xl px-3.5 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text outline-none">
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : products.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-10 text-center text-north-text-2 text-sm">No products found.</div>
      ) : (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-north-border/[0.06] text-left text-xs text-north-text-3">
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Seller</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-b border-north-border/[0.04] last:border-0">
                  <td className="px-5 py-3.5">
                    <Link href={`/products/${p.slug}`} target="_blank" className="flex items-center gap-1.5 text-north-text font-medium hover:text-accent transition-colors">
                      {p.title} <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </Link>
                    <p className="text-xs text-north-text-3 capitalize">{p.product_type?.replace(/_/g, " ")} · ₹{Number(p.price).toLocaleString()}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-north-text-2">{p.seller_name}<br/>@{p.seller_username}</td>
                  <td className="px-5 py-3.5">
                    <select value={p.status} disabled={busyId === p.id}
                      onChange={e => handleStatusChange(p.id, e.target.value)}
                      className={clsx("rounded-lg px-2.5 py-1.5 text-xs border outline-none disabled:opacity-50 capitalize bg-north-border/5 border-north-border/10 text-north-text")}>
                      {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => handleFeaturedToggle(p)} disabled={busyId === p.id}
                        title={p.is_featured ? "Unfeature" : "Feature"}
                        className={clsx("p-2 rounded-lg border transition-colors disabled:opacity-50",
                          p.is_featured ? "bg-yellow-400/10 border-yellow-400/20 text-yellow-700 dark:text-yellow-400" : "bg-north-border/[0.04] border-north-border/10 text-north-text-2 hover:text-yellow-400")}>
                        <Star className={clsx("w-3.5 h-3.5", p.is_featured && "fill-current")} />
                      </button>
                      <button onClick={() => handleDelete(p.id)} disabled={busyId === p.id}
                        title="Delete"
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-700 dark:text-red-400 transition-colors disabled:opacity-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
