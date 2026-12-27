"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Download, CheckCircle, Clock } from "lucide-react";
import { fetchOrders } from "@/lib/api";
import clsx from "clsx";

export default function OrdersPage() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders()
      .then(d => { setOrders(d.orders || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-north-text">Orders</h1>
        <p className="mt-1 text-sm text-north-text-2">Your full purchase history.</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({length:3}).map((_,i) => (
            <div key={i} className="h-28 rounded-2xl bg-north-border/[0.04] animate-pulse"/>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="No orders yet"
          desc="When you purchase assets, they'll appear here."
          cta="Browse Marketplace"
          href="/explore"
        />
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={order.status}/>
                    <span className="text-xs text-north-text-3 font-mono">#{order.id.slice(0,8).toUpperCase()}</span>
                  </div>
                  <p className="text-xs text-north-text-3 mt-1">
                    {new Date(order.created_at).toLocaleDateString("en-IN",{year:"numeric",month:"long",day:"numeric"})}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-display font-semibold text-north-text">
                    {Number(order.total) === 0 ? "Free" : `₹${Number(order.total).toLocaleString()}`}
                  </p>
                  <p className="text-xs text-north-text-3">{order.items?.length||0} item{order.items?.length!==1?"s":""}</p>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                {(order.items||[]).map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-north-border/[0.03] border border-north-border/[0.04]">
                    {item.thumbnail
                      ? <img src={item.thumbnail} alt={item.title} className="w-12 h-8 rounded-lg object-cover flex-shrink-0"/>
                      : <div className="w-12 h-8 rounded-lg bg-north-border/5 flex-shrink-0"/>}
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.slug}`} className="text-sm font-medium text-north-text hover:text-accent transition-colors truncate block">
                        {item.title}
                      </Link>
                      <p className="text-xs text-north-text-3">by {item.seller_name}</p>
                    </div>
                    <span className="text-xs font-semibold text-north-text flex-shrink-0">
                      {Number(item.price_paid) === 0 ? "Free" : `₹${Number(item.price_paid).toLocaleString()}`}
                    </span>
                  </div>
                ))}
              </div>

              {order.status === "completed" && (
                <div className="mt-3 flex justify-end">
                  <Link href="/dashboard/downloads"
                    className="flex items-center gap-1.5 text-xs text-accent hover:text-accent-600 font-medium transition-colors">
                    <Download className="w-3.5 h-3.5"/> View Downloads
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    completed: { label:"Completed", class:"bg-success/15 text-success",   icon:CheckCircle },
    pending:   { label:"Pending",   class:"bg-yellow-500/15 text-yellow-700 dark:text-yellow-400", icon:Clock },
    failed:    { label:"Failed",    class:"bg-red-500/15 text-red-700 dark:text-red-400",    icon:null },
    refunded:  { label:"Refunded",  class:"bg-slate-500/15 text-north-text-2", icon:null },
  };
  const { label, class:cls, icon:Icon } = map[status] || map.pending;
  return (
    <span className={clsx("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium", cls)}>
      {Icon && <Icon className="w-3 h-3"/>}{label}
    </span>
  );
}

function EmptyState({ icon:Icon, title, desc, cta, href }) {
  return (
    <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
      <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-north-text-3"/>
      </div>
      <h3 className="font-display font-semibold text-north-text">{title}</h3>
      <p className="text-sm text-north-text-2 mt-1 max-w-xs">{desc}</p>
      <Link href={href} className="mt-5 px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">{cta}</Link>
    </div>
  );
}
