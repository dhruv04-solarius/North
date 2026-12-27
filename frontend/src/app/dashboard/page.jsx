"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Users, ShoppingCart, ArrowRight, Heart, Upload, TrendingUp, Compass, MessageCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { fetchOrders, fetchDownloads, fetchWishlist, fetchFollowers, fetchMyGamification } from "@/lib/api";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ orders:0, downloads:0, wishlist:0, followers:0 });
  const [gamification, setGamification] = useState(null);

  useEffect(() => {
    Promise.all([
      fetchOrders().catch(()=>({ orders:[] })),
      fetchDownloads().catch(()=>({ downloads:[] })),
      fetchWishlist().catch(()=>({ wishlist:[] })),
      fetchFollowers().catch(()=>({ followers:[] })),
    ]).then(([o, d, w, f]) => {
      setStats({ orders: o.orders?.length||0, downloads: d.downloads?.length||0, wishlist: w.wishlist?.length||0, followers: f.followers?.length||0 });
    });
    fetchMyGamification().then(setGamification).catch(() => {});
  }, []);

  const STATS = [
    ["Orders", stats.orders, ShoppingCart, "/dashboard/orders"],
    ["Downloads", stats.downloads, Download, "/dashboard/downloads"],
    ["Wishlist", stats.wishlist, Heart, "/dashboard/wishlist"],
    ["Followers", stats.followers, Users, "/dashboard/followers"],
  ];
  const ACTIONS = [
    ["Upload a product", "Add presets, templates or a course to your store.", Upload, "/dashboard/products/new"],
    ["Seller dashboard", "See how your store is performing.", TrendingUp, "/dashboard/seller"],
    ["Browse the marketplace", "Find presets, LUTs, sound effects and more.", Compass, "/explore"],
    ["Messages", "Reply to buyers and collaborators.", MessageCircle, "/dashboard/messages"],
  ];
  const card = "card !rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1";

  return (
    <div className="space-y-6">
      <section className="rounded-[32px] bg-neutral-950 text-white p-8 md:p-10 bg-[radial-gradient(ellipse_at_top_right,rgb(79_70_229/0.55),transparent_60%)]">
        <h1 className="font-display text-3xl md:text-4xl">Welcome back, {user?.name?.split(" ")[0]}</h1>
        {gamification ? (
          <Link href={`/u/${user?.username}`} className="block mt-6 max-w-md">
            <p className="text-sm text-white/80">Level {gamification.level}, {gamification.title}. {gamification.xp.toLocaleString()} XP</p>
            <div className="mt-3 h-2 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${Math.max(4, gamification.progress)}%` }} />
            </div>
          </Link>
        ) : <p className="mt-3 text-white/75">Here is your account at a glance.</p>}
      </section>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map(([label, value, Icon, href]) => (
          <Link key={label} href={href} className={card}>
            <Icon className="w-5 h-5 text-north-accent" />
            <p className="mt-6 font-display text-4xl text-north-text">{value}</p>
            <p className="mt-1 text-sm text-north-text-2">{label}</p>
          </Link>
        ))}
      </div>

      <h2 className="font-display text-2xl text-north-text pt-2">Quick actions</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {ACTIONS.map(([title, desc, Icon, href]) => (
          <Link key={href} href={href} className={`${card} group flex items-center gap-4`}>
            <span className="w-12 h-12 shrink-0 rounded-full bg-north-text text-north-bg flex items-center justify-center"><Icon className="w-5 h-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-north-text">{title}</span>
              <span className="block text-sm text-north-text-2">{desc}</span>
            </span>
            <ArrowRight className="w-4 h-4 text-north-text transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </div>
    </div>
  );
}
