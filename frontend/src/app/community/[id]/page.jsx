"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ThumbsUp, MessageSquare, Eye, ShieldCheck, Send, Trash2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { fetchPost, createReply, votePost, deletePost } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import clsx from "clsx";

export default function PostDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [voted, setVoted]       = useState(false);
  const [voteCount, setVoteCount] = useState(0);

  useEffect(() => {
    if (!id) return;
    fetchPost(id)
      .then(d => { setData(d); setVoteCount(d.post.upvotes); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [id]);

  async function handleReply(e) {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setSubmitting(true);
    try {
      const reply = await createReply(id, { body: replyBody });
      setData(prev => ({
        ...prev,
        replies: [...prev.replies, { ...reply, author_name: user.name, author_username: user.username, author_verified: user.is_verified }],
      }));
      setReplyBody("");
    } catch {}
    setSubmitting(false);
  }

  async function handleVote() {
    if (!user) { router.push("/login"); return; }
    try {
      const d = await votePost(id);
      setVoted(d.voted);
      setVoteCount(prev => d.voted ? prev + 1 : Math.max(0, prev - 1));
    } catch {}
  }

  async function handleDelete() {
    if (!confirm("Delete this post?")) return;
    try { await deletePost(id); router.push("/community"); } catch {}
  }

  if (loading) return <PageShell><div className="space-y-4"><div className="h-40 rounded-2xl bg-north-border/[0.04] animate-pulse"/><div className="h-24 rounded-2xl bg-north-border/[0.04] animate-pulse"/></div></PageShell>;
  if (notFound) return <PageShell><div className="text-center py-20"><p className="text-north-text-2 mb-4">Post not found.</p><Link href="/community" className="text-accent hover:underline text-sm">← Back to Community</Link></div></PageShell>;

  const { post, replies } = data;
  const isAuthor = user?.id === post.author_id;

  return (
    <PageShell>
      <div className="max-w-3xl">
        {/* Back */}
        <Link href="/community" className="flex items-center gap-1.5 text-sm text-north-text-2 hover:text-north-text transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Community
        </Link>

        {/* Post */}
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-4">
            {/* Vote */}
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <button onClick={handleVote}
                className={clsx("p-2 rounded-xl transition-colors", voted ? "bg-accent/20 text-accent" : "hover:bg-north-border/10 text-north-text-2 hover:text-north-text")}>
                <ThumbsUp className="w-5 h-5" />
              </button>
              <span className="text-sm font-semibold text-north-text">{voteCount}</span>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <span className="inline-block px-2 py-0.5 rounded-full bg-north-border/[0.06] text-north-text-2 text-[10px] font-semibold uppercase tracking-wide mb-2 capitalize">
                {post.category}
              </span>
              <h1 className="font-display text-2xl font-bold text-north-text leading-tight mb-3">{post.title}</h1>
              <p className="text-north-text-2 text-sm leading-relaxed whitespace-pre-line">{post.body}</p>

              {/* Tags */}
              {post.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {post.tags.map(t => (
                    <span key={t} className="px-2.5 py-1 rounded-full bg-north-border/[0.05] border border-north-border/[0.08] text-xs text-north-text-2">{t}</span>
                  ))}
                </div>
              )}

              {/* Author + Meta */}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-north-border/[0.06]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold flex-shrink-0">
                    {post.author_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <Link href={`/u/${post.author_username}`} className="text-xs font-medium text-north-text hover:text-accent transition-colors flex items-center gap-1">
                      {post.author_name}
                      {post.author_verified && <ShieldCheck className="w-3 h-3 text-accent"/>}
                    </Link>
                    <p className="text-xs text-north-text-3">{new Date(post.created_at).toLocaleDateString("en-IN",{year:"numeric",month:"short",day:"numeric"})}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-north-text-3">
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3"/>{post.view_count}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3"/>{replies.length}</span>
                  {isAuthor && (
                    <button onClick={handleDelete} className="text-red-700 dark:text-red-400 hover:text-red-300 transition-colors flex items-center gap-1">
                      <Trash2 className="w-3 h-3"/> Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Replies */}
        <div className="space-y-3 mb-6">
          <h2 className="font-display font-semibold text-north-text text-lg">
            {replies.length} {replies.length === 1 ? "Reply" : "Replies"}
          </h2>
          {replies.length === 0 ? (
            <p className="text-north-text-3 text-sm py-4">No replies yet. Be the first to respond!</p>
          ) : (
            replies.map(reply => (
              <div key={reply.id} className="flex gap-3 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
                <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold flex-shrink-0 mt-0.5">
                  {reply.author_name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Link href={`/u/${reply.author_username}`} className="text-xs font-medium text-north-text hover:text-accent transition-colors flex items-center gap-1">
                      {reply.author_name}
                      {reply.author_verified && <ShieldCheck className="w-3 h-3 text-accent"/>}
                    </Link>
                    <span className="text-xs text-north-text-3">{timeAgo(new Date(reply.created_at))}</span>
                  </div>
                  <p className="text-sm text-north-text-2 leading-relaxed whitespace-pre-line">{reply.body}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Reply form */}
        {user ? (
          <form onSubmit={handleReply} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
            <h3 className="font-medium text-north-text text-sm mb-3">Your reply</h3>
            <textarea rows={4} value={replyBody} onChange={e => setReplyBody(e.target.value)}
              placeholder="Write a helpful reply…"
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none mb-3"/>
            <button type="submit" disabled={submitting || !replyBody.trim()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors disabled:opacity-50">
              <Send className="w-4 h-4"/> {submitting ? "Posting…" : "Post Reply"}
            </button>
          </form>
        ) : (
          <div className="text-center py-8 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl">
            <p className="text-north-text-2 text-sm mb-3">Sign in to join the discussion</p>
            <Link href="/login" className="px-5 py-2 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">Sign in</Link>
          </div>
        )}
      </div>
    </PageShell>
  );
}

function PageShell({ children }) {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-7xl px-6 py-8">{children}</div>
      <Footer />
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
