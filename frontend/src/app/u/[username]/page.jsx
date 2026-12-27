"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Download, Star, Package, Calendar, MessageCircle, UserPlus, UserCheck, Users, Sparkles, TrendingUp, Trophy, Layers, Heart, GraduationCap } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/products/ProductCard";
import ProductCardSkeleton from "@/components/products/ProductCardSkeleton";
import { fetchCreatorProfile, startConversation, toggleFollow, checkFollow, fetchUserGamification } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const BADGE_ICONS = { Sparkles, TrendingUp, Trophy, Layers, Download, Star, ShieldCheck, Heart, GraduationCap, Users };

export default function CreatorProfilePage() {
  const { username } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [gamification, setGamification] = useState(null);

  useEffect(() => {
    if (!username) return;
    fetchCreatorProfile(username)
      .then(d => { setData(d); setFollowerCount(d.stats.followerCount); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [username]);

  useEffect(() => {
    if (!data?.creator?.id) return;
    fetchUserGamification(data.creator.id).then(setGamification).catch(() => {});
  }, [data]);

  useEffect(() => {
    if (!data || !user || user.id === data.creator.id) return;
    checkFollow(data.creator.id).then(d => setFollowing(d.following)).catch(() => {});
  }, [data, user]);

  if (loading) return <LoadingSkeleton />;
  if (notFound) return <NotFound username={username} />;
  if (!data) return null;

  const { creator, products, stats } = data;

  async function handleMessage() {
    if (!user) { window.location.href = "/login"; return; }
    if (messaging) return;
    setMessaging(true);
    try {
      const d = await startConversation({ recipientId: creator.id });
      router.push(`/dashboard/messages/${d.conversationId}`);
    } catch {
      setMessaging(false);
    }
  }

  async function handleFollow() {
    if (!user) { window.location.href = "/login"; return; }
    if (followBusy) return;
    setFollowBusy(true);
    try {
      const d = await toggleFollow(creator.id);
      setFollowing(d.following);
      setFollowerCount(c => c + (d.following ? 1 : -1));
    } catch {}
    setFollowBusy(false);
  }

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />

      {/* Cover photo */}
      <div className="relative h-48 bg-gradient-to-br from-accent/20 via-north-bg to-north-bg">
        {creator.cover_url && (
          <img src={creator.cover_url} alt="Cover" className="w-full h-full object-cover opacity-40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-north-bg via-transparent to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-6">
        {/* Profile header */}
        <div className="relative -mt-16 mb-8 flex items-end gap-5 flex-wrap">
          {/* Avatar */}
          <div className="w-28 h-28 rounded-2xl bg-accent/20 border-4 border-surface-dark flex items-center justify-center text-accent font-display font-bold text-4xl flex-shrink-0 overflow-hidden">
            {creator.avatar_url
              ? <img src={creator.avatar_url} alt={creator.name} className="w-full h-full object-cover" />
              : creator.name?.[0]?.toUpperCase()}
          </div>

          <div className="flex-1 min-w-0 pb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl font-bold text-north-text">{creator.name}</h1>
              {creator.is_verified && (
                <ShieldCheck className="w-5 h-5 text-accent flex-shrink-0" />
              )}
              <span className="px-2 py-0.5 rounded-full bg-north-border/5 text-north-text-2 text-xs capitalize">
                {creator.role}
              </span>
            </div>
            <p className="text-north-text-2 text-sm mt-0.5">@{creator.username}</p>
            {creator.bio && (
              <p className="text-north-text-2 text-sm mt-2 max-w-xl leading-relaxed">{creator.bio}</p>
            )}
          </div>

          {user?.id !== creator.id && (
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleFollow}
                disabled={followBusy}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50",
                  following
                    ? "bg-north-border/[0.06] hover:bg-red-500/10 border border-north-border/10 text-north-text hover:text-red-400"
                    : "bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover"
                )}
              >
                {following ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                {following ? "Following" : "Follow"}
              </button>
              <button
                onClick={handleMessage}
                disabled={messaging}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-sm font-medium text-north-text hover:text-north-text transition-colors disabled:opacity-50"
              >
                <MessageCircle className="w-4 h-4" />
                {messaging ? "Opening…" : "Message"}
              </button>
            </div>
          )}
        </div>

        {/* Stats bar */}
        <div className="flex gap-6 mb-10 flex-wrap">
          {[
            { icon:Package,  label:"Products",  value:stats.productCount },
            { icon:Download, label:"Downloads", value:Number(stats.totalDownloads).toLocaleString() },
            { icon:Star,     label:"Avg Rating",value:Number(stats.avgRating) > 0 ? stats.avgRating : "—" },
            { icon:Users,    label:followerCount === 1 ? "Follower" : "Followers", value:followerCount },
            { icon:Calendar, label:"Member since", value:new Date(creator.created_at).toLocaleDateString("en-IN",{year:"numeric",month:"short"}) },
          ].map(({ icon:Icon, label, value }) => (
            <div key={label} className="flex items-center gap-2 text-sm">
              <Icon className="w-4 h-4 text-north-text-3" />
              <span className="font-semibold text-north-text">{value}</span>
              <span className="text-north-text-3">{label}</span>
            </div>
          ))}
        </div>

        {/* Level & badges */}
        {gamification && (
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5 mb-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center text-accent font-display font-bold text-sm flex-shrink-0">
                L{gamification.level}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-north-text">{gamification.title}</p>
                <p className="text-xs text-north-text-3">{gamification.xp.toLocaleString()} XP{gamification.nextLevelXp ? ` · ${(gamification.nextLevelXp - gamification.xp).toLocaleString()} to next level` : " · Max level"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-1.5 rounded-full bg-north-border/[0.06] overflow-hidden">
                <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${Math.max(4, gamification.progress)}%` }} />
              </div>
              <span className="text-[11px] text-north-text-3 flex-shrink-0 tabular-nums">{gamification.progress}%</span>
            </div>
            {gamification.badges.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-4 mt-4 border-t border-north-border/[0.06]">
                {gamification.badges.map(b => {
                  const Icon = BADGE_ICONS[b.icon] || Sparkles;
                  return (
                    <span key={b.slug} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-medium">
                      <Icon className="w-3.5 h-3.5" /> {b.name}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Products */}
        <div className="pb-16">
          <h2 className="font-display text-xl font-semibold text-north-text mb-6">
            Products <span className="text-north-text-3 font-normal text-base">({stats.productCount})</span>
          </h2>

          {products.length === 0 ? (
            <div className="text-center py-16 text-north-text-3">
              No published products yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="h-48 bg-north-border/[0.03] animate-pulse" />
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <div className="flex gap-5">
          <div className="w-28 h-28 rounded-2xl bg-north-border/[0.05] animate-pulse" />
          <div className="flex-1 space-y-2 pt-8">
            <div className="h-6 w-48 bg-north-border/[0.07] rounded-full animate-pulse" />
            <div className="h-4 w-32 bg-north-border/[0.05] rounded-full animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      </div>
    </div>
  );
}

function NotFound({ username }) {
  return (
    <div className="min-h-screen bg-north-bg flex flex-col items-center justify-center text-center px-6">
      <h1 className="font-display text-4xl font-bold text-north-text mb-2">404</h1>
      <p className="text-north-text-2 mb-6">Creator @{username} not found.</p>
      <Link href="/explore" className="px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-600 transition-colors">
        Browse Marketplace
      </Link>
    </div>
  );
}
