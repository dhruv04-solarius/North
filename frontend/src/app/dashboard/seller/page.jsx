"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp, Download, Eye, Package,
  Star, ArrowUpRight, ShoppingCart, Users,
} from "lucide-react";
import { fetchSellerStats } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [notSeller, setNotSeller] = useState(false);

  useEffect(() => {
    if (user && user.role !== "seller" && user.role !== "admin") {
      setNotSeller(true); setLoading(false); return;
    }
    fetchSellerStats()
      .then(d => { setStats(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  if (notSeller) {
    return (
      <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-10 text-center">
        <p className="text-north-text-2 mb-4">This section is for sellers only.</p>
        <Link href="/register"
          className="px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
          Become a Seller
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text">Seller Dashboard</h1>
          <p className="mt-1 text-sm text-north-text-2">Your sales performance at a glance.</p>
        </div>
        <Link href="/dashboard/products/new"
          className="px-4 py-2 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors flex items-center gap-2">
          <Package className="w-4 h-4" /> New Product
        </Link>
      </div>

      {loading ? <LoadingStats /> : stats ? (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label:"Total Revenue",   value:`₹${Number(stats.revenue).toLocaleString()}`,       icon:TrendingUp,  color:"text-accent" },
              { label:"Total Sales",     value:stats.totalSales,                                    icon:ShoppingCart,color:"text-success" },
              { label:"Total Downloads", value:Number(stats.totalDownloads).toLocaleString(),       icon:Download,    color:"text-purple-700 dark:text-purple-400" },
              { label:"Total Views",     value:Number(stats.totalViews).toLocaleString(),            icon:Eye,         color:"text-orange-700 dark:text-orange-400" },
            ].map(({ label, value, icon:Icon, color }) => (
              <div key={label} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs text-north-text-3 font-medium uppercase tracking-wide">{label}</p>
                  <Icon className={clsx("w-4 h-4 opacity-60", color)} />
                </div>
                <p className="font-display text-2xl font-semibold text-north-text">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Top products */}
            <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-semibold text-north-text">Top Products</h2>
                <Link href="/dashboard/products" className="text-xs text-accent hover:text-accent-600 transition-colors flex items-center gap-1">
                  View all <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
              {stats.topProducts.length === 0 ? (
                <p className="text-north-text-3 text-sm text-center py-6">No products yet.</p>
              ) : (
                <div className="space-y-3">
                  {stats.topProducts.map((p, i) => (
                    <div key={p.id} className="flex items-center gap-3">
                      <span className="text-xs font-bold text-north-text-3 w-4 flex-shrink-0">{i + 1}</span>
                      {p.thumbnail_url
                        ? <img src={p.thumbnail_url} alt={p.title} className="w-10 h-7 rounded-lg object-cover flex-shrink-0" />
                        : <div className="w-10 h-7 rounded-lg bg-north-border/5 flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${p.slug}`}
                          className="text-sm font-medium text-north-text hover:text-accent transition-colors truncate block">
                          {p.title}
                        </Link>
                        <div className="flex items-center gap-2 text-xs text-north-text-3 mt-0.5">
                          <span className="flex items-center gap-1"><Download className="w-3 h-3" />{p.download_count}</span>
                          {Number(p.average_rating) > 0 && (
                            <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-700 dark:text-yellow-400" />{Number(p.average_rating).toFixed(1)}</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold text-north-text">₹{Number(p.revenue).toLocaleString()}</p>
                        <p className="text-xs text-north-text-3">{p.sales} sales</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent sales */}
            <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
              <h2 className="font-display font-semibold text-north-text mb-5">Recent Sales</h2>
              {stats.recentSales.length === 0 ? (
                <p className="text-north-text-3 text-sm text-center py-6">No sales yet. Share your products!</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentSales.map((sale) => (
                    <div key={sale.order_id} className="flex items-center gap-3 p-3 rounded-xl bg-north-border/[0.03]">
                      <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-semibold text-sm flex-shrink-0">
                        {sale.buyer_name?.[0]?.toUpperCase() || "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-north-text font-medium truncate">{sale.buyer_name}</p>
                        <p className="text-xs text-north-text-2 truncate">bought <span className="text-north-text-2">{sale.product_title}</span></p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold text-success">
                          {Number(sale.price_paid) === 0 ? "Free" : `₹${Number(sale.price_paid).toLocaleString()}`}
                        </p>
                        <p className="text-xs text-north-text-3">
                          {new Date(sale.created_at).toLocaleDateString("en-IN", { month:"short", day:"numeric" })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick stats row */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label:"Published",    value:stats.published,    icon:Package, href:"/dashboard/products?status=published" },
              { label:"Drafts",       value:stats.drafts,       icon:Package, href:"/dashboard/products?status=draft" },
              { label:"Unique Buyers",value:stats.uniqueBuyers, icon:Users,   href:"/dashboard/orders" },
            ].map(({ label, value, icon:Icon, href }) => (
              <Link key={label} href={href}
                className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-4 hover:border-north-border/[0.12] transition-colors text-center">
                <p className="font-display text-xl font-semibold text-north-text">{value}</p>
                <p className="text-xs text-north-text-2 mt-1">{label}</p>
              </Link>
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-20 text-north-text-3">Failed to load stats.</div>
      )}
    </div>
  );
}

function LoadingStats() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-north-border/[0.04] animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-72 rounded-2xl bg-north-border/[0.04] animate-pulse" />
        <div className="h-72 rounded-2xl bg-north-border/[0.04] animate-pulse" />
      </div>
    </div>
  );
}
