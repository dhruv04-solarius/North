"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Crown } from "lucide-react";
import Header from "@/components/layout/Header";
import PageHero from "@/components/layout/PageHero";
import Footer from "@/components/layout/Footer";
import { fetchLeaderboard } from "@/lib/api";
import clsx from "clsx";

function Avatar({ c, size }) {
  return (
    <div className={clsx("shrink-0 rounded-full overflow-hidden bg-north-surface-2 text-north-text font-semibold flex items-center justify-center", size)}>
      {c.avatar_url ? <img src={c.avatar_url} alt="" className="w-full h-full object-cover" /> : c.name?.[0]?.toUpperCase() ?? "?"}
    </div>
  );
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard().then(d => { setLeaderboard(d.leaderboard || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />

      <PageHero title="The creators setting the pace" text="Ranked by XP earned from sales, published work, followers and completed collaborations." />
      <div className="mx-auto max-w-5xl px-5 py-10">
        {loading ? (
          <div className="space-y-3">{[0,1,2,3,4].map(i => <div key={i} className="h-20 rounded-2xl bg-north-surface-2 animate-pulse" />)}</div>
        ) : leaderboard.length === 0 ? (
          <p className="card p-12 text-center text-north-text-2">No ranked creators yet.</p>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3 md:items-end mb-6">
              {leaderboard.slice(0, 3).map((c, i) => (
                <Link key={c.id} href={`/u/${c.username}`}
                  className={clsx("card flex flex-col items-center text-center !rounded-3xl px-5 transition-transform hover:-translate-y-1.5",
                    ["md:order-2 py-12 !border-premium", "md:order-1 py-8", "md:order-3 py-6"][i])}>
                  <span className="font-display text-4xl text-north-text mb-4">{i === 0 && <Crown className="inline w-7 h-7 mr-2 text-premium" />}#{i + 1}</span>
                  <Avatar c={c} size="w-20 h-20 text-2xl" />
                  <p className="mt-4 flex items-center gap-1 font-semibold text-north-text">{c.name}{c.is_verified && <ShieldCheck className="w-4 h-4 text-north-accent" />}</p>
                  <p className="text-sm text-north-text-2">Level {c.level}, {c.title}</p>
                  <p className="mt-3 font-display text-2xl text-north-text">{c.xp.toLocaleString()} XP</p>
                </Link>
              ))}
            </div>
            <ol className="space-y-2">
              {leaderboard.slice(3).map((c, i) => (
                <li key={c.id}>
                  <Link href={`/u/${c.username}`} className="card flex items-center gap-4 p-4 transition-transform hover:translate-x-1">
                    <span className="w-8 text-center font-display text-lg text-north-text-2">{i + 4}</span>
                    <Avatar c={c} size="w-11 h-11 text-sm" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1 text-sm font-medium text-north-text truncate">{c.name}{c.is_verified && <ShieldCheck className="w-3.5 h-3.5 text-north-accent" />}</p>
                      <p className="text-xs text-north-text-2">Level {c.level}, {c.title}</p>
                    </div>
                    <span className="font-display text-north-text">{c.xp.toLocaleString()} XP</span>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
