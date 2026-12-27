"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { TrendingUp, Eye, Download, Percent, BarChart3 } from "lucide-react";
import { fetchSellerAnalytics } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const STATUS_STYLE = {
  completed: "bg-success/15 text-success",
  pending:   "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400",
  refunded:  "bg-orange-400/15 text-orange-700 dark:text-orange-400",
  failed:    "bg-red-400/15 text-red-700 dark:text-red-400",
};

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [notSeller, setNotSeller] = useState(false);

  useEffect(() => {
    if (user && user.role !== "seller" && user.role !== "admin") {
      setNotSeller(true); setLoading(false); return;
    }
    fetchSellerAnalytics()
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  if (notSeller) {
    return (
      <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-10 text-center">
        <p className="text-north-text-2 mb-4">Analytics are available to sellers only.</p>
        <Link href="/register"
          className="px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
          Become a Seller
        </Link>
      </div>
    );
  }

  if (loading) return <LoadingAnalytics />;
  if (!data) return null;

  const { dailyRevenue, categoryBreakdown, statusBreakdown, totalViews, totalDownloads, conversionRate } = data;
  const revenue30d = dailyRevenue.reduce((sum, d) => sum + d.revenue, 0);
  const maxCategory = Math.max(1, ...categoryBreakdown.map(c => c.revenue));

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-north-text">Analytics</h1>
        <p className="mt-1 text-sm text-north-text-2">Trends and breakdowns for your store, last 30 days.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Revenue (30d)",     value: `₹${revenue30d.toLocaleString()}`, icon: TrendingUp, color: "text-accent" },
          { label: "Total Views",       value: totalViews.toLocaleString(),        icon: Eye,         color: "text-orange-700 dark:text-orange-400" },
          { label: "Total Downloads",   value: totalDownloads.toLocaleString(),    icon: Download,    color: "text-purple-700 dark:text-purple-400" },
          { label: "Conversion Rate",   value: `${conversionRate}%`,               icon: Percent,     color: "text-success" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
            <div className={clsx("w-9 h-9 rounded-xl flex items-center justify-center mb-3 bg-north-border/5", color)}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-display font-semibold text-north-text">{value}</p>
            <p className="text-xs text-north-text-2 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Revenue trend chart */}
      <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-semibold text-north-text flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-accent" /> Revenue — last 30 days
          </h2>
        </div>
        {revenue30d === 0 ? (
          <EmptyChart message="No sales in the last 30 days yet." />
        ) : (
          <RevenueBarChart data={dailyRevenue} />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown */}
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
          <h2 className="font-display font-semibold text-north-text mb-5">Revenue by Category</h2>
          {categoryBreakdown.length === 0 ? (
            <EmptyChart message="No category sales yet." />
          ) : (
            <div className="space-y-4">
              {categoryBreakdown.map(c => (
                <div key={c.category}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-north-text-2 font-medium">{c.category}</span>
                    <span className="text-north-text-3">₹{c.revenue.toLocaleString()} · {c.sales} sale{c.sales !== 1 ? "s" : ""}</span>
                  </div>
                  <div className="h-2 rounded-full bg-north-border/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-500"
                      style={{ width: `${(c.revenue / maxCategory) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order status mix */}
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
          <h2 className="font-display font-semibold text-north-text mb-5">Order Status</h2>
          {statusBreakdown.length === 0 ? (
            <EmptyChart message="No orders yet." />
          ) : (
            <div className="flex flex-wrap gap-3">
              {statusBreakdown.map(s => (
                <div key={s.status} className={clsx("flex items-center gap-2 px-4 py-3 rounded-xl flex-1 min-w-[120px]", STATUS_STYLE[s.status] || "bg-north-border/5 text-north-text-2")}>
                  <div>
                    <p className="text-lg font-display font-semibold">{s.count}</p>
                    <p className="text-[11px] capitalize opacity-80">{s.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RevenueBarChart({ data }) {
  const max = Math.max(1, ...data.map(d => d.revenue));
  const width = 700, height = 200, barGap = 3;
  const barWidth = (width / data.length) - barGap;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full min-w-[600px]" preserveAspectRatio="none">
        {data.map((d, i) => {
          const barHeight = d.revenue > 0 ? Math.max(4, (d.revenue / max) * height) : 1;
          const x = i * (barWidth + barGap);
          const y = height - barHeight;
          const showLabel = i === 0 || i === data.length - 1 || i % 6 === 0;
          return (
            <g key={d.day}>
              <rect
                x={x} y={y} width={barWidth} height={barHeight} rx={2}
                className={d.revenue > 0 ? "fill-accent" : "fill-white/[0.06]"}
              >
                <title>{`${new Date(d.day).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}: ₹${d.revenue.toLocaleString()} (${d.sales} sale${d.sales !== 1 ? "s" : ""})`}</title>
              </rect>
              {showLabel && (
                <text x={x + barWidth / 2} y={height + 16} textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {new Date(d.day).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="h-32 flex items-center justify-center text-sm text-north-text-3">
      {message}
    </div>
  );
}

function LoadingAnalytics() {
  return (
    <div>
      <div className="h-8 w-40 bg-north-border/[0.06] rounded-lg animate-pulse mb-8" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-north-border/[0.04] animate-pulse" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-north-border/[0.04] animate-pulse mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-56 rounded-2xl bg-north-border/[0.04] animate-pulse" />
        <div className="h-56 rounded-2xl bg-north-border/[0.04] animate-pulse" />
      </div>
    </div>
  );
}
