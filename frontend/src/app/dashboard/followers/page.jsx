"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, ShieldCheck, MessageCircle, UserMinus } from "lucide-react";
import { fetchFollowers, fetchFollowing, toggleFollow, startConversation } from "@/lib/api";
import { useRouter } from "next/navigation";
import clsx from "clsx";

const TABS = [
  { key: "followers", label: "Followers" },
  { key: "following", label: "Following" },
];

export default function FollowersPage() {
  const router = useRouter();
  const [tab, setTab] = useState("followers");
  const [followers, setFollowers] = useState(null);
  const [following, setFollowing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    Promise.all([fetchFollowers(), fetchFollowing()])
      .then(([f, g]) => { setFollowers(f.followers); setFollowing(g.following); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function handleUnfollow(userId) {
    if (busyId) return;
    setBusyId(userId);
    try {
      await toggleFollow(userId);
      setFollowing(prev => prev.filter(u => u.id !== userId));
      setFollowers(prev => prev?.map(u => u.id === userId ? { ...u, following_back: false } : u) ?? prev);
    } catch {}
    setBusyId(null);
  }

  async function handleFollowBack(userId) {
    if (busyId) return;
    setBusyId(userId);
    try {
      const d = await toggleFollow(userId);
      setFollowers(prev => prev.map(u => u.id === userId ? { ...u, following_back: d.following } : u));
    } catch {}
    setBusyId(null);
  }

  async function handleMessage(userId) {
    try {
      const d = await startConversation({ recipientId: userId });
      router.push(`/dashboard/messages/${d.conversationId}`);
    } catch {}
  }

  const list = tab === "followers" ? followers : following;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-north-text">Followers</h1>
        <p className="mt-1 text-sm text-north-text-2">People in your North network.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-north-border/[0.04] border border-north-border/[0.06] rounded-xl p-1 w-fit">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              "px-4 py-1.5 rounded-lg text-sm font-medium transition-colors",
              tab === t.key ? "bg-accent text-white" : "text-north-text-2 hover:text-north-text"
            )}
          >
            {t.label} {!loading && (t.key === "followers" ? followers?.length : following?.length) > 0 && (
              <span className="opacity-70">({t.key === "followers" ? followers.length : following.length})</span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-north-border/[0.04] animate-pulse" />
          ))}
        </div>
      ) : !list?.length ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Users className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">
            {tab === "followers" ? "No followers yet" : "Not following anyone yet"}
          </h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">
            {tab === "followers"
              ? "When someone follows you, they'll show up here."
              : "Follow creators from their profile to keep up with new drops."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {list.map(u => (
            <div key={u.id} className="flex items-center gap-4 p-4 rounded-2xl bg-north-surface-1 border border-north-border/[0.06]">
              <Link href={`/u/${u.username}`} className="w-11 h-11 rounded-full bg-accent/20 border border-accent/20 flex items-center justify-center text-accent font-semibold flex-shrink-0 overflow-hidden">
                {u.avatar_url
                  ? <img src={u.avatar_url} alt={u.name} className="w-full h-full object-cover" />
                  : u.name?.[0]?.toUpperCase() ?? "?"}
              </Link>
              <Link href={`/u/${u.username}`} className="min-w-0 flex-1 group">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-north-text group-hover:text-accent transition-colors truncate">{u.name}</p>
                  {u.is_verified && <ShieldCheck className="w-3.5 h-3.5 text-accent flex-shrink-0" />}
                  <span className="px-1.5 py-0.5 rounded-full bg-north-border/5 text-north-text-2 text-[10px] capitalize flex-shrink-0">{u.role}</span>
                </div>
                <p className="text-xs text-north-text-3 truncate">@{u.username}</p>
              </Link>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handleMessage(u.id)}
                  className="p-2 rounded-xl text-north-text-2 hover:text-north-text hover:bg-north-border/[0.06] transition-colors"
                  title="Message"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
                {tab === "following" ? (
                  <button
                    onClick={() => handleUnfollow(u.id)}
                    disabled={busyId === u.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-north-border/[0.06] hover:bg-red-500/10 border border-north-border/10 text-xs font-medium text-north-text-2 hover:text-red-400 transition-colors disabled:opacity-50"
                  >
                    <UserMinus className="w-3.5 h-3.5" /> Unfollow
                  </button>
                ) : (
                  <button
                    onClick={() => handleFollowBack(u.id)}
                    disabled={busyId === u.id}
                    className={clsx(
                      "px-3 py-1.5 rounded-xl text-xs font-medium transition-colors disabled:opacity-50",
                      u.following_back
                        ? "bg-north-border/[0.06] border border-north-border/10 text-north-text-2"
                        : "bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover"
                    )}
                  >
                    {u.following_back ? "Following" : "Follow back"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
