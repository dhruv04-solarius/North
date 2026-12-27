"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search, ArrowRight, ArrowUpRight, GraduationCap, Layers, Music, Palette,
  Droplets, Smartphone, Film, Sparkles, SlidersHorizontal, Zap, FolderOpen, Image as ImageIcon,
  Puzzle, Type, Layers2, Video, Package, Gift, ShieldCheck,
} from "lucide-react";
import Header from "@/components/layout/Header";
import RecentlyViewed from "@/components/products/RecentlyViewed";
import DemoVideo from "@/components/home/DemoVideo";
import Footer from "@/components/layout/Footer";
import NorthLogo from "@/components/icons/NorthLogo";
import NorthProductCard from "@/components/products/NorthProductCard";
import Reveal from "@/components/ui/Reveal";
import { fetchProducts, fetchCategories, fetchLeaderboard } from "@/lib/api";

const CATEGORY_ICONS = {
  GraduationCap, Layers, Music, Palette, Droplets, Smartphone, Film, Sparkles,
  SlidersHorizontal, Zap, FolderOpen, Image: ImageIcon, Puzzle, Type, Layers2, Video, Package, Gift,
};
const CATEGORY_BLURBS = {
  courses: "Learn from the best.", "color-presets": "Shape your visual language.", luts: "Set the mood.",
  templates: "Save time. Create more.", "sound-effects": "Bring it to life.", "motion-graphics": "Add movement.",
  overlays: "Layer your story.", "project-files": "Build faster.",
};
const QUICK_FILTERS = ["color-presets","luts","templates","sound-effects","courses"];

export default function HomePage() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [popular, setPopular] = useState([]);
  const [newest, setNewest] = useState([]);
  const [categories, setCategories] = useState([]);
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchProducts({ sort: "popular", limit: 5 }).catch(() => ({ products: [] })),
      fetchProducts({ sort: "newest", limit: 8 }).catch(() => ({ products: [] })),
      fetchCategories().catch(() => []),
      fetchLeaderboard().catch(() => ({ leaderboard: [] })),
    ]).then(([p, n, c, l]) => {
      setPopular(p.products); setNewest(n.products); setCategories(c || []);
      setCreators((l.leaderboard || []).slice(0, 4));
      setLoading(false);
    });
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    router.push(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
  }

  const featured = popular[0];
  const supportingFeatured = popular.slice(1, 5);

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />

      {/* ================= HERO ================= */}
      <section className="mx-auto max-w-[1440px] px-5 md:px-12 pt-12 md:pt-20 pb-20 text-center">
        <p className="mb-4 text-sm md:text-base font-medium text-north-accent">Your direction in video editing.</p>
        <h1 className="font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.02] text-north-text text-balance">
          Everything you need to <span className="text-north-accent">create.</span>
        </h1>
        <p className="mt-6 mx-auto max-w-xl text-base md:text-lg text-north-text-2">
          Presets, templates, LUTs, sound effects and courses, made by editors for editors.
        </p>
        <form onSubmit={handleSearch} className="mt-9 mx-auto max-w-2xl flex items-center gap-2 h-16 pl-6 pr-2 rounded-full bg-north-surface-1 border border-north-border/15 shadow-[var(--north-shadow-md)] focus-within:border-north-accent">
          <Search className="w-5 h-5 shrink-0 text-north-text-2" />
          <input value={q} onChange={e => setQ(e.target.value)} aria-label="Search" placeholder="Search presets, templates, courses…" className="flex-1 min-w-0 bg-transparent outline-none text-north-text" />
          <button type="submit" aria-label="Search" className="w-12 h-12 shrink-0 rounded-full bg-north-text text-north-bg flex items-center justify-center"><ArrowRight className="w-5 h-5" /></button>
        </form>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {QUICK_FILTERS.map(slug => (
            <Link key={slug} href={`/explore?category=${slug}`} className="px-4 py-2 rounded-full border border-north-border/15 bg-north-surface-1 text-sm text-north-text">
              {categories.find(c => c.slug === slug)?.name || slug}
            </Link>
          ))}
        </div>
        <div className="mt-14 mx-auto max-w-5xl"><DemoVideo /></div>
        <div className="mt-10 grid md:grid-cols-3 gap-4 text-left">
          {[["Sell your work", "Upload presets and templates, then track your sales.", "/dashboard/products/new"],
            ["Learn the craft", "Take courses and follow your progress.", "/courses"],
            ["Get hired", "Find gigs and collaborators.", "/hire"]].map(([t, d, href]) => (
            <Link key={href} href={href} className="card !rounded-3xl p-7 transition-transform duration-300 hover:-translate-y-1.5">
              <h2 className="font-display text-2xl text-north-text">{t}</h2>
              <p className="mt-2 text-sm text-north-text-2">{d}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ================= CATEGORY GRID ================= */}
      <section className="bg-north-surface-2/40">
        <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-20">
          <Reveal className="flex items-end justify-between mb-8 flex-wrap gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-north-text-3 mb-2">Explore the craft</p>
              <h2 className="font-display text-2xl md:text-display-sm font-bold text-north-text">Tools for every stage of your creative journey.</h2>
            </div>
            <Link href="/explore" className="text-sm text-north-accent hover:text-north-accent-dark flex items-center gap-1 flex-shrink-0">
              View all categories <ArrowUpRight className="w-3.5 h-3.5"/>
            </Link>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(categories.length ? categories : []).slice(0, 8).map((cat, i) => {
              const Icon = CATEGORY_ICONS[cat.icon] || Package;
              return (
                <Reveal key={cat.slug} delay={i * 0.04}>
                  <Link href={`/explore?category=${cat.slug}`}
                    className="group relative block h-[190px] rounded-[22px] overflow-hidden">
                    <img src={`https://picsum.photos/seed/cat-${cat.slug}/500/400`} alt=""
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent group-hover:from-black/80 transition-colors duration-300" />
                    <div className="absolute top-3.5 left-3.5 w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center">
                      <Icon className="w-4 h-4 text-white" strokeWidth={1.8} />
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-white font-medium text-sm">{cat.name}</p>
                        <p className="text-white/70 text-xs truncate">{CATEGORY_BLURBS[cat.slug] || "Explore now."}</p>
                      </div>
                      <span className="w-7 h-7 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:translate-x-0.5">
                        <ArrowRight className="w-3.5 h-3.5 text-white" strokeWidth={2} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CURATED ================= */}
      {!loading && featured && (
        <section className="mx-auto max-w-[1440px] px-5 md:px-12 py-20">
          <Reveal className="mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-north-text-3 mb-2">The North Edit</p>
            <h2 className="font-display text-2xl md:text-display-sm font-bold text-north-text">Exceptional work, <span className="italic font-normal">curated by our team.</span></h2>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr,1fr] gap-5">
            <Reveal>
              <Link href={`/products/${featured.slug}`} className="group relative block h-full min-h-[380px] rounded-[26px] overflow-hidden">
                {featured.thumbnail_url && (
                  <img src={featured.thumbnail_url} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <span className="absolute top-5 left-5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-wide">North Selected</span>
                <div className="absolute bottom-6 left-6 right-6">
                  <h3 className="text-white text-xl font-display font-semibold mb-1">{featured.title}</h3>
                  <div className="flex items-end justify-between">
                    <p className="text-white/70 text-sm">by {featured.seller_name}</p>
                    <span className="text-white font-semibold">{Number(featured.price) === 0 ? "Free" : `₹${Number(featured.price).toLocaleString()}`}</span>
                  </div>
                </div>
              </Link>
            </Reveal>
            <div className="grid grid-cols-2 gap-5">
              {supportingFeatured.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.05}>
                  <NorthProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CREATORS ================= */}
      {creators.length > 0 && (
        <section className="bg-north-surface-2/40">
          <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-20">
            <Reveal className="mb-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-north-text-3 mb-2">Made by editors</p>
              <h2 className="font-display text-2xl md:text-display-sm font-bold text-north-text">Real people. Real stories.</h2>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {creators.map((c, i) => (
                <Reveal key={c.id} delay={i * 0.05}>
                  <Link href={`/u/${c.username}`} className="group block">
                    <div className="relative aspect-square rounded-[20px] overflow-hidden bg-north-surface-2 mb-3">
                      {c.avatar_url
                        ? <img src={c.avatar_url} alt={c.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        : <div className="w-full h-full flex items-center justify-center text-north-accent text-3xl font-display font-semibold">{c.name?.[0]}</div>}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-north-text truncate">{c.name}</p>
                      {c.is_verified && <ShieldCheck className="w-3.5 h-3.5 text-north-accent flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-north-text-3">Level {c.level} · {c.title}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= NEW ARRIVALS (horizontal scroll) ================= */}
      {newest.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 md:px-12 py-20">
          <Reveal className="flex items-end justify-between mb-8 flex-wrap gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-north-text-3 mb-2">New on North</p>
              <h2 className="font-display text-2xl md:text-display-sm font-bold text-north-text">Fresh assets, just added.</h2>
            </div>
          </Reveal>
          <div className="flex gap-5 overflow-x-auto pb-3 -mx-5 px-5 md:mx-0 md:px-0 snap-x snap-mandatory scrollbar-none">
            {newest.map(p => (
              <div key={p.id} className="w-[78vw] sm:w-[320px] flex-shrink-0 snap-start">
                <NorthProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="mx-auto max-w-[1440px] px-5 md:px-12 pb-24">
        <Reveal>
          <div className="relative rounded-[36px] overflow-hidden bg-north-surface-1 border border-north-border/8 px-8 py-16 md:px-16 md:py-20">
            <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(circle at 85% 15%, rgb(var(--north-accent) / 0.14), transparent 45%)" }} />
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="text-center md:text-left">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-north-text-3 mb-3">Your work deserves</p>
                <h2 className="font-display text-3xl md:text-display-md font-bold text-north-text mb-4">To be seen.</h2>
                <p className="text-north-text-2 max-w-sm mb-7">Publish your work. Build your audience. Get paid for your craft.</p>
                <div className="flex items-center justify-center md:justify-start gap-3">
                  <Link href="/register" className="px-6 py-3 rounded-full bg-north-accent hover:brightness-105 text-white text-sm font-medium shadow-[var(--north-shadow-sm)] transition-all duration-200 hover:-translate-y-px">Start selling</Link>
                  <Link href="/explore" className="px-6 py-3 rounded-full border border-north-border/12 text-north-text text-sm font-medium hover:bg-north-surface-2/60 transition-colors duration-200">Explore North</Link>
                </div>
              </div>
              <div className="flex items-center gap-2 text-north-text-3 flex-shrink-0">
                <NorthLogo className="w-6 h-6 text-north-accent" />
                <div className="text-left">
                  <p className="font-display font-semibold text-north-text">North</p>
                  <p className="text-[11px] uppercase tracking-wide">Your direction in video editing.</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <RecentlyViewed />
      <Footer />
    </div>
  );
}
