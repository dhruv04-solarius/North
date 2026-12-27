"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  MessageSquare, ThumbsUp, Eye, Search, Plus,
  HelpCircle, Sparkles, Star, Zap, Lightbulb, Megaphone, Briefcase, Users, X,
} from "lucide-react";
import Header from "@/components/layout/Header";
import PageHero from "@/components/layout/PageHero";
import Footer from "@/components/layout/Footer";
import { fetchPosts, createPost } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const CATEGORIES = [
  { value: "",            label: "All",           icon: Sparkles },
  { value: "question",    label: "Questions",     icon: HelpCircle },
  { value: "showcase",    label: "Showcase",      icon: Star },
  { value: "tip",         label: "Tips",          icon: Lightbulb },
  { value: "feedback",    label: "Feedback",      icon: MessageSquare },
  { value: "challenge",   label: "Challenges",    icon: Zap },
  { value: "hiring",      label: "Hiring",        icon: Briefcase },
  { value: "collab",      label: "Collab",        icon: Users },
  { value: "announcement",label: "Announcements", icon: Megaphone },
];

const SORT_OPTIONS = [
  { value: "newest",  label: "Newest" },
  { value: "popular", label: "Most Voted" },
  { value: "active",  label: "Most Active" },
];

export default function CommunityPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState("");
  const [sort, setSort]         = useState("newest");
  const [q, setQ]               = useState("");
  const [posts, setPosts]       = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await fetchPosts({ category: category||undefined, sort, q: q||undefined });
      setPosts(d.posts || []);
      setTotal(d.total || 0);
    } catch { setPosts([]); }
    setLoading(false);
  }, [category, sort, q]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <PageHero title="Where editors talk shop" search={q} onSearch={setQ} placeholder="Search posts…"
        text={`${total.toLocaleString()} post${total !== 1 ? "s" : ""}. Ask questions, share edits, find collaborators.`}
        action={user && <button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white text-neutral-900 text-sm font-semibold"><Plus className="w-4 h-4" />New post</button>} />
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-8 grid gap-8 lg:grid-cols-[230px,1fr] items-start">
        <nav aria-label="Categories" className="flex flex-wrap gap-2 lg:flex-col lg:sticky lg:top-24">
          {CATEGORIES.map(({ value, label, icon: Icon }) => (
            <button key={value} onClick={() => setCategory(value)} aria-pressed={category === value}
              className={clsx("flex items-center gap-2 h-11 px-4 rounded-full text-sm border",
                category === value ? "bg-north-text text-north-bg border-transparent font-medium" : "bg-north-surface-1 text-north-text border-north-border/10")}>
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </nav>
          <main className="min-w-0">
            {/* Search + Sort */}
            <div className="flex gap-3 mb-5 flex-wrap">
              <div className="flex gap-1 bg-north-border/[0.03] border border-north-border/[0.06] rounded-xl p-1">
                {SORT_OPTIONS.map(o => (
                  <button key={o.value} onClick={() => setSort(o.value)}
                    className={clsx("px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                      sort === o.value ? "bg-accent text-white" : "text-north-text-2 hover:text-north-text")}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Post list */}
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-28 rounded-2xl bg-north-border/[0.04] animate-pulse" />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="card !rounded-3xl text-center py-20 px-6 text-north-text-2">
                No posts yet.{" "}
                {user
                  ? <button onClick={() => setShowCreate(true)} className="text-accent hover:underline">Be the first to post!</button>
                  : <Link href="/login" className="text-accent hover:underline">Sign in to post.</Link>}
              </div>
            ) : (
              <div className="space-y-3">
                {posts.map(post => <PostCard key={post.id} post={post} />)}
              </div>
            )}
          </main>
      </div>

      {/* Create post modal */}
      {showCreate && <CreatePostModal onClose={() => setShowCreate(false)} onCreated={load} />}

      <Footer />
    </div>
  );
}

function PostCard({ post }) {
  const catCfg = CATEGORIES.find(c => c.value === post.category) || CATEGORIES[0];
  const Icon = catCfg.icon;
  return (
    <Link href={`/community/${post.id}`}
      className="card flex gap-5 !rounded-3xl p-6 transition-transform hover:-translate-y-1 group">
      <div className="hidden sm:flex flex-col items-center gap-1 flex-shrink-0 min-w-[40px]">
        <ThumbsUp className="w-4 h-4 text-north-text-3 group-hover:text-accent transition-colors" />
        <span className="text-xs font-semibold text-north-text-2">{post.upvotes}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className={clsx("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-north-border/[0.06] text-north-text-2")}>
            <Icon className="w-2.5 h-2.5" />{catCfg.label}
          </span>
          {post.is_pinned && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent/20 text-accent">Pinned</span>
          )}
        </div>
        <h3 className="text-sm font-semibold text-north-text group-hover:text-accent transition-colors line-clamp-2 leading-snug">
          {post.title}
        </h3>
        <p className="text-xs text-north-text-2 mt-1 line-clamp-1">{post.body}</p>
        <div className="flex items-center gap-3 mt-2.5 text-xs text-north-text-3">
          <span>by <span className="text-north-text-2">{post.author_name}</span></span>
          <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{post.reply_count}</span>
          <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{post.view_count}</span>
          <span>{timeAgo(new Date(post.created_at))}</span>
        </div>
      </div>
    </Link>
  );
}

function CreatePostModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", body: "", category: "question", tagsInput: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) { setErr("Title is required."); return; }
    if (!form.body.trim())  { setErr("Body is required."); return; }
    setLoading(true); setErr("");
    try {
      const tags = form.tagsInput.split(",").map(t => t.trim().toLowerCase()).filter(Boolean);
      await createPost({ title: form.title.trim(), body: form.body.trim(), category: form.category, tags });
      onCreated();
      onClose();
    } catch (e) { setErr(e.message || "Failed to create post."); }
    finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-north-surface-1 border border-north-border/[0.08] rounded-2xl shadow-glass animate-fadeIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-north-border/[0.06]">
          <h2 className="font-display font-semibold text-north-text">Create Post</h2>
          <button onClick={onClose} className="text-north-text-2 hover:text-north-text transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {err && <p className="text-xs text-red-700 dark:text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">{err}</p>}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-north-text-2">Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text focus:outline-none focus:border-accent transition-colors">
              {CATEGORIES.filter(c => c.value).map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-north-text-2">Title *</label>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="What's on your mind?"
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-north-text-2">Body *</label>
            <textarea rows={5} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
              placeholder="Describe your question, idea, or showcase in detail…"
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors resize-none" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-north-text-2">Tags</label>
            <input value={form.tagsInput} onChange={e => setForm(f => ({ ...f, tagsInput: e.target.value }))}
              placeholder="premiere, color grading, tutorial"
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-semibold transition-colors disabled:opacity-50">
              {loading ? "Posting…" : "Post"}
            </button>
            <button type="button" onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-north-border/10 text-north-text-2 hover:bg-north-border/5 text-sm transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function timeAgo(date) {
  const s = Math.floor((Date.now() - date) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  if (s < 86400) return `${Math.floor(s/3600)}h ago`;
  return `${Math.floor(s/86400)}d ago`;
}
