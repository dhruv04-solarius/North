"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Boxes, Plus, X, Trash2, Check } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { fetchMyBundles, createBundle, deleteBundle, fetchSellerProducts } from "@/lib/api";
import clsx from "clsx";

export default function BundlesPage() {
  const [bundles, setBundles] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [selected, setSelected] = useState([]);
  const [creating, setCreating] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    Promise.all([fetchMyBundles(), fetchSellerProducts({ status: "published", limit: 100 })])
      .then(([b, p]) => { setBundles(b.bundles || []); setProducts((p.products || []).filter(x => x.product_type !== "bundle")); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  function toggleSelect(id) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  const selectedTotal = products.filter(p => selected.includes(p.id)).reduce((sum, p) => sum + Number(p.price), 0);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true); setFormErr("");
    try {
      const bundle = await createBundle({ title, description, productIds: selected, price });
      setBundles(prev => [{ ...bundle, item_count: selected.length }, ...prev]);
      setTitle(""); setDescription(""); setPrice(""); setSelected([]);
      setShowForm(false);
    } catch (err) {
      setFormErr(err.message || "Something went wrong.");
    }
    setCreating(false);
  }

  async function handleDelete(id) {
    setBusyId(id);
    try {
      await deleteBundle(id);
      setBundles(prev => prev.filter(b => b.id !== id));
    } catch {}
    setBusyId(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text">Bundles</h1>
          <p className="mt-1 text-sm text-north-text-2">Combine your products into a single discounted listing.</p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {showForm ? "Cancel" : "New Bundle"}
        </button>
      </div>

      {showForm && (
        products.length < 2 ? (
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 mb-6 text-sm text-north-text-2">
            You need at least 2 published products to create a bundle.
          </div>
        ) : (
        <form onSubmit={handleCreate} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 mb-6 space-y-4">
          {formErr && <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{formErr}</div>}
          <Input id="title" label="Bundle title" placeholder='e.g. "Cinematic Editor Starter Pack"' value={title} onChange={e => setTitle(e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-north-text-2 mb-1.5">Description (optional)</label>
            <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)}
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-north-text-2 mb-1.5">Select products ({selected.length} selected)</label>
            <div className="max-h-64 overflow-y-auto space-y-1.5 border border-north-border/10 rounded-xl p-2">
              {products.map(p => (
                <button key={p.id} type="button" onClick={() => toggleSelect(p.id)}
                  className={clsx("w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
                    selected.includes(p.id) ? "bg-accent/10 border border-accent/30" : "hover:bg-north-border/[0.04] border border-transparent")}>
                  <div className={clsx("w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border",
                    selected.includes(p.id) ? "bg-accent border-accent" : "border-north-border/20")}>
                    {selected.includes(p.id) && <Check className="w-3 h-3 text-north-text" />}
                  </div>
                  <span className="text-sm text-north-text flex-1 truncate">{p.title}</span>
                  <span className="text-xs text-north-text-3 flex-shrink-0">₹{Number(p.price).toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>

          {selected.length >= 2 && (
            <p className="text-xs text-north-text-2">Combined price: <span className="text-north-text font-medium">₹{selectedTotal.toLocaleString()}</span> — set your bundle price below it.</p>
          )}

          <Input id="price" label="Bundle price (₹)" type="number" min="0" placeholder="999" value={price} onChange={e => setPrice(e.target.value)} />

          <Button type="submit" isLoading={creating} disabled={selected.length < 2} className="w-full">Create Bundle</Button>
        </form>
        )
      )}

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : bundles.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Boxes className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No bundles yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Package a few of your products together at a discount.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bundles.map(b => (
            <div key={b.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <Link href={`/products/${b.slug}`} className="font-medium text-north-text hover:text-accent transition-colors">{b.title}</Link>
                <p className="text-xs text-north-text-2 mt-0.5">
                  {b.item_count} product{Number(b.item_count) !== 1 ? "s" : ""} · ₹{Number(b.price).toLocaleString()}
                  {b.compare_price && ` (was ₹${Number(b.compare_price).toLocaleString()})`}
                </p>
              </div>
              <button onClick={() => handleDelete(b.id)} disabled={busyId === b.id}
                className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-700 dark:text-red-400 transition-colors disabled:opacity-50 flex-shrink-0">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
