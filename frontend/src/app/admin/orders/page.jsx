"use client";
import { useEffect, useState } from "react";
import { fetchAdminOrders } from "@/lib/api";
import clsx from "clsx";

const STATUS_STYLE = {
  completed: "bg-success/15 text-success",
  pending:   "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400",
  refunded:  "bg-orange-400/15 text-orange-700 dark:text-orange-400",
  failed:    "bg-red-400/15 text-red-700 dark:text-red-400",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminOrders({ limit: 50 }).then(d => { setOrders(d.orders || []); setTotal(d.total || 0); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-north-text">Orders</h1>
        <p className="mt-1 text-sm text-north-text-2">{loading ? "Loading…" : `${total} order${total !== 1 ? "s" : ""} platform-wide`}</p>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : orders.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-10 text-center text-north-text-2 text-sm">No orders yet.</div>
      ) : (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-north-border/[0.06] text-left text-xs text-north-text-3">
                <th className="px-5 py-3 font-medium">Buyer</th>
                <th className="px-5 py-3 font-medium">Items</th>
                <th className="px-5 py-3 font-medium">Coupon</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id} className="border-b border-north-border/[0.04] last:border-0">
                  <td className="px-5 py-3.5">
                    <p className="text-north-text font-medium">{o.buyer_name}</p>
                    <p className="text-xs text-north-text-3">@{o.buyer_username}</p>
                  </td>
                  <td className="px-5 py-3.5 text-north-text-2">{o.item_count}</td>
                  <td className="px-5 py-3.5 text-north-text-2 text-xs font-mono">{o.coupon_code || "—"}</td>
                  <td className="px-5 py-3.5">
                    <p className="text-north-text font-medium">₹{Number(o.total).toLocaleString()}</p>
                    {Number(o.discount) > 0 && <p className="text-xs text-north-text-3">-₹{Number(o.discount).toLocaleString()} off</p>}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={clsx("px-2 py-0.5 rounded-full text-[11px] font-medium capitalize", STATUS_STYLE[o.status] || "bg-north-border/5 text-north-text-2")}>{o.status}</span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-north-text-2">
                    {new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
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
