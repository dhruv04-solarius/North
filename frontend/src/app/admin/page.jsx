"use client";
import { useEffect, useState } from "react";
import { Users, Package, ShoppingCart, Briefcase, TrendingUp } from "lucide-react";
import { fetchAdminOverview } from "@/lib/api";
import clsx from "clsx";

export default function AdminOverviewPage() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminOverview().then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton />;
  if (!data) return null;

  const { totalUsers, usersByRole, totalProducts, productsByStatus, totalOrders, totalRevenue, totalJobListings, signupTrend } = data;
  const maxSignups = Math.max(1, ...signupTrend.map(d => d.signups));
  const signups30d = signupTrend.reduce((s, d) => s + d.signups, 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-north-text">Admin Overview</h1>
        <p className="mt-1 text-sm text-north-text-2">Platform-wide stats across North.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: "Total Users",     value: totalUsers.toLocaleString(),               icon: Users,       color: "text-accent" },
          { label: "Total Products",  value: totalProducts.toLocaleString(),             icon: Package,     color: "text-purple-700 dark:text-purple-400" },
          { label: "Orders",          value: totalOrders.toLocaleString(),               icon: ShoppingCart,color: "text-orange-700 dark:text-orange-400" },
          { label: "Revenue",         value: `₹${totalRevenue.toLocaleString()}`,        icon: TrendingUp,  color: "text-success" },
          { label: "Job Listings",    value: totalJobListings.toLocaleString(),          icon: Briefcase,   color: "text-yellow-700 dark:text-yellow-400" },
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
          <h2 className="font-display font-semibold text-north-text mb-5">Users by Role</h2>
          <div className="space-y-3">
            {["buyer", "seller", "agency", "admin"].map(role => (
              <div key={role} className="flex items-center justify-between">
                <span className="text-sm text-north-text-2 capitalize">{role}</span>
                <span className="text-sm text-north-text font-medium">{(usersByRole[role] || 0).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
          <h2 className="font-display font-semibold text-north-text mb-5">Products by Status</h2>
          <div className="space-y-3">
            {["published", "draft", "archived"].map(status => (
              <div key={status} className="flex items-center justify-between">
                <span className="text-sm text-north-text-2 capitalize">{status}</span>
                <span className="text-sm text-north-text font-medium">{(productsByStatus[status] || 0).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-semibold text-north-text">Signups — last 30 days</h2>
          <span className="text-xs text-north-text-2">{signups30d} new user{signups30d !== 1 ? "s" : ""}</span>
        </div>
        {signups30d === 0 ? (
          <div className="h-32 flex items-center justify-center text-sm text-north-text-3">No signups in the last 30 days.</div>
        ) : (
          <SignupBarChart data={signupTrend} max={maxSignups} />
        )}
      </div>
    </div>
  );
}

function SignupBarChart({ data, max }) {
  const width = 700, height = 160;
  const barGap = 3;
  const barWidth = (width / data.length) - barGap;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full min-w-[600px]" preserveAspectRatio="none">
        {data.map((d, i) => {
          const barHeight = d.signups > 0 ? Math.max(4, (d.signups / max) * height) : 1;
          const x = i * (barWidth + barGap);
          const y = height - barHeight;
          const showLabel = i === 0 || i === data.length - 1 || i % 6 === 0;
          return (
            <g key={d.day}>
              <rect x={x} y={y} width={barWidth} height={barHeight} rx={2} className={d.signups > 0 ? "fill-accent" : "fill-white/[0.06]"}>
                <title>{`${new Date(d.day).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}: ${d.signups} signup${d.signups !== 1 ? "s" : ""}`}</title>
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

function LoadingSkeleton() {
  return (
    <div>
      <div className="h-8 w-52 bg-north-border/[0.06] rounded-lg animate-pulse mb-8" />
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-24 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="h-40 rounded-2xl bg-north-border/[0.04] animate-pulse" />
        <div className="h-40 rounded-2xl bg-north-border/[0.04] animate-pulse" />
      </div>
      <div className="h-56 rounded-2xl bg-north-border/[0.04] animate-pulse" />
    </div>
  );
}
