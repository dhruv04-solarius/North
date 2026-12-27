"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, X, Tag, CheckCircle2, Package } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import { fetchCart, removeFromCart, validateCoupon, createOrder } from "@/lib/api";
import { notifyCartUpdated } from "@/lib/cartEvents";
import { useAuth } from "@/context/AuthContext";

export default function CartPage() {
  const { user, isPending } = useAuth();
  const router = useRouter();

  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponApplying, setCouponApplying] = useState(false);
  const [couponErr, setCouponErr]   = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutErr, setCheckoutErr] = useState("");
  const [purchased, setPurchased]   = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!user) { setLoading(false); return; }
    fetchCart().then(d => { setItems(d.items || []); setLoading(false); }).catch(() => setLoading(false));
  }, [user, isPending]);

  const subtotal = items.reduce((sum, i) => sum + Number(i.price), 0);
  const total = appliedCoupon ? appliedCoupon.total : subtotal;

  async function handleRemove(productId) {
    setRemovingId(productId);
    try {
      await removeFromCart(productId);
      setItems(prev => prev.filter(i => i.id !== productId));
      notifyCartUpdated();
      // A removed item may have been the reason a coupon was valid — re-check.
      if (appliedCoupon) { setAppliedCoupon(null); setCouponInput(""); }
    } catch {}
    setRemovingId(null);
  }

  async function handleApplyCoupon(e) {
    e.preventDefault();
    if (!couponInput.trim() || !items.length) return;
    setCouponApplying(true); setCouponErr("");
    try {
      const d = await validateCoupon(couponInput.trim(), items.map(i => i.id));
      setAppliedCoupon(d);
    } catch (err) {
      setCouponErr(err.message || "Invalid coupon.");
      setAppliedCoupon(null);
    }
    setCouponApplying(false);
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponErr("");
  }

  async function handleCheckout() {
    if (!items.length || checkingOut) return;
    setCheckingOut(true); setCheckoutErr("");
    try {
      await createOrder({ product_ids: items.map(i => i.id), coupon_code: appliedCoupon?.code });
      setPurchased(true);
      setItems([]);
      notifyCartUpdated();
    } catch (err) {
      setCheckoutErr(err.message || "Checkout failed. Please try again.");
    }
    setCheckingOut(false);
  }

  return (
    <div className="min-h-screen bg-north-bg flex flex-col">
      <Header />
      <div className="mx-auto max-w-4xl w-full px-6 py-10 flex-1">
        <h1 className="font-display text-2xl font-semibold text-north-text mb-8">Your Cart</h1>

        {isPending || loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}
          </div>
        ) : !user ? (
          <EmptyState
            icon={ShoppingCart}
            title="Sign in to view your cart"
            body="Your cart is saved to your account so it's there whenever you come back."
            action={{ href: "/login", label: "Sign in" }}
          />
        ) : purchased ? (
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-success/10 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-7 h-7 text-success" />
            </div>
            <h3 className="font-display font-semibold text-north-text text-lg">Purchase successful!</h3>
            <p className="text-sm text-north-text-2 mt-1 max-w-xs mb-6">Your downloads are ready in your dashboard.</p>
            <div className="flex gap-3">
              <Link href="/dashboard/downloads" className="px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
                View Downloads
              </Link>
              <Link href="/explore" className="px-5 py-2.5 rounded-xl border border-north-border/10 text-sm text-north-text-2 hover:bg-north-border/[0.06] transition-colors">
                Keep Browsing
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            body="Browse the marketplace and add presets, templates, or courses to get started."
            action={{ href: "/explore", label: "Explore Products" }}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-3">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-4 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-4">
                  <Link href={`/products/${item.slug}`} className="w-20 h-14 rounded-xl overflow-hidden bg-north-border/5 flex-shrink-0">
                    {item.thumbnail_url
                      ? <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center"><Package className="w-5 h-5 text-north-text-3" /></div>}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.slug}`} className="text-sm font-medium text-north-text hover:text-accent transition-colors truncate block">{item.title}</Link>
                    <p className="text-xs text-north-text-3 truncate">by {item.seller_name} · @{item.seller_username}</p>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <span className="text-sm font-medium text-north-text">₹{Number(item.price).toLocaleString()}</span>
                    <button onClick={() => handleRemove(item.id)} disabled={removingId === item.id}
                      className="p-2 rounded-lg text-north-text-2 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5 sticky top-24">
                <h2 className="font-display font-semibold text-north-text mb-4">Order Summary</h2>

                {/* Coupon */}
                <div className="mb-4">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-success/10 border border-success/20">
                      <span className="text-xs text-success font-medium flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" /> {appliedCoupon.code}
                      </span>
                      <button onClick={handleRemoveCoupon} className="text-xs text-north-text-2 hover:text-north-text transition-colors">Remove</button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input type="text" placeholder="Coupon code" value={couponInput}
                        onChange={e => { setCouponInput(e.target.value); setCouponErr(""); }}
                        className="flex-1 min-w-0 rounded-xl px-3.5 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors uppercase placeholder:normal-case" />
                      <button type="submit" disabled={couponApplying || !couponInput.trim()}
                        className="px-4 py-2.5 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-xs font-medium text-north-text transition-colors disabled:opacity-50 flex-shrink-0">
                        {couponApplying ? "…" : "Apply"}
                      </button>
                    </form>
                  )}
                  {couponErr && <p className="text-xs text-red-700 dark:text-red-400 mt-1.5">{couponErr}</p>}
                </div>

                <div className="space-y-2 text-sm mb-4 pb-4 border-b border-north-border/[0.06]">
                  <div className="flex justify-between text-north-text-2">
                    <span>Subtotal ({items.length} item{items.length !== 1 ? "s" : ""})</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-success">
                      <span>Discount</span>
                      <span>-₹{Number(appliedCoupon.discount).toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-baseline mb-5">
                  <span className="text-sm text-north-text-2">Total</span>
                  <span className="font-display text-2xl font-bold text-north-text">₹{Number(total).toLocaleString()}</span>
                </div>

                {checkoutErr && <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-700 dark:text-red-400">{checkoutErr}</div>}

                <Button onClick={handleCheckout} isLoading={checkingOut} className="w-full">Checkout</Button>
                <p className="text-[11px] text-north-text-3 text-center mt-3">Demo payment flow — no card required.</p>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
      <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-north-text-3" />
      </div>
      <h3 className="font-display font-semibold text-north-text">{title}</h3>
      <p className="text-sm text-north-text-2 mt-1 max-w-xs mb-6">{body}</p>
      <Link href={action.href} className="px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
        {action.label}
      </Link>
    </div>
  );
}
