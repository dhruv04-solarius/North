"use client";
import { useEffect, useState } from "react";
import { Tag, Plus, X, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { fetchMyCoupons, createCoupon, updateCoupon, deleteCoupon, fetchSellerProducts } from "@/lib/api";
import clsx from "clsx";

const emptyForm = { code: "", discountType: "percentage", discountValue: "", productId: "", minPurchase: "", maxUses: "", expiresAt: "" };

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    Promise.all([fetchMyCoupons(), fetchSellerProducts({ limit: 100 })])
      .then(([c, p]) => { setCoupons(c.coupons || []); setProducts(p.products || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  function set(key) { return (e) => setForm(f => ({ ...f, [key]: e.target.value })); }

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true); setFormErr("");
    try {
      const coupon = await createCoupon(form);
      setCoupons(prev => [coupon, ...prev]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setFormErr(err.message || "Something went wrong.");
    }
    setCreating(false);
  }

  async function toggleActive(coupon) {
    setBusyId(coupon.id);
    try {
      const updated = await updateCoupon(coupon.id, { isActive: !coupon.is_active });
      setCoupons(prev => prev.map(c => c.id === coupon.id ? updated : c));
    } catch {}
    setBusyId(null);
  }

  async function handleDelete(id) {
    setBusyId(id);
    try {
      await deleteCoupon(id);
      setCoupons(prev => prev.filter(c => c.id !== id));
    } catch {}
    setBusyId(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text">Coupons</h1>
          <p className="mt-1 text-sm text-north-text-2">Discount codes for your products.</p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {showForm ? "Cancel" : "New Coupon"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 mb-6 space-y-4">
          {formErr && <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{formErr}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="code" label="Code" placeholder="SUMMER25" value={form.code} onChange={set("code")}
              className="uppercase placeholder:normal-case" />
            <div>
              <label className="block text-sm font-medium text-north-text-2 mb-1.5">Applies to</label>
              <select value={form.productId} onChange={set("productId")}
                className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors">
                <option value="">All my products</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-north-text-2 mb-1.5">Discount type</label>
              <div className="flex gap-2">
                {[{ v: "percentage", l: "% off" }, { v: "fixed", l: "₹ off" }].map(t => (
                  <button key={t.v} type="button" onClick={() => setForm(f => ({ ...f, discountType: t.v }))}
                    className={clsx("flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors",
                      form.discountType === t.v ? "border-accent bg-accent/10 text-accent" : "border-north-border/10 bg-north-border/[0.03] text-north-text-2 hover:bg-north-border/[0.06]")}>
                    {t.l}
                  </button>
                ))}
              </div>
            </div>
            <Input id="discountValue" label={form.discountType === "percentage" ? "Percent off" : "Amount off (₹)"}
              type="number" min="0" max={form.discountType === "percentage" ? "100" : undefined}
              placeholder={form.discountType === "percentage" ? "25" : "500"}
              value={form.discountValue} onChange={set("discountValue")} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input id="minPurchase" label="Min purchase (₹, optional)" type="number" min="0" placeholder="0" value={form.minPurchase} onChange={set("minPurchase")} />
            <Input id="maxUses" label="Max uses (optional)" type="number" min="1" placeholder="Unlimited" value={form.maxUses} onChange={set("maxUses")} />
            <Input id="expiresAt" label="Expires (optional)" type="date" value={form.expiresAt} onChange={set("expiresAt")} />
          </div>

          <Button type="submit" isLoading={creating} className="w-full">Create Coupon</Button>
        </form>
      )}

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : coupons.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Tag className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No coupons yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Create a discount code to boost sales on your products.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {coupons.map(c => (
            <div key={c.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-mono text-sm font-semibold text-north-text bg-north-border/[0.06] px-2.5 py-1 rounded-lg">{c.code}</span>
                  <span className={clsx("px-2 py-0.5 rounded-full text-[11px] font-medium", c.is_active ? "bg-success/15 text-success" : "bg-slate-500/15 text-north-text-2")}>
                    {c.is_active ? "Active" : "Paused"}
                  </span>
                </div>
                <p className="text-xs text-north-text-2">
                  {c.discount_type === "percentage" ? `${Number(c.discount_value)}% off` : `₹${Number(c.discount_value)} off`}
                  {" · "}{c.product_title ? c.product_title : "All products"}
                  {" · "}{c.used_count} use{c.used_count !== 1 ? "s" : ""}{c.max_uses ? ` / ${c.max_uses}` : ""}
                  {c.expires_at && ` · expires ${new Date(c.expires_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}`}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => toggleActive(c)} disabled={busyId === c.id}
                  className="px-3 py-1.5 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-xs font-medium text-north-text transition-colors disabled:opacity-50">
                  {c.is_active ? "Pause" : "Resume"}
                </button>
                <button onClick={() => handleDelete(c.id)} disabled={busyId === c.id}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-700 dark:text-red-400 transition-colors disabled:opacity-50">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
