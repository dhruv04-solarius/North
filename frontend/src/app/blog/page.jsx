"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Newspaper, Search } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { fetchBlogPosts } from "@/lib/api";

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchBlogPosts({ q: q || undefined, limit: 24 })
      .then(d => { setPosts(d.posts || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [q]);

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />

      <section className="relative overflow-hidden border-b border-north-border/[0.06]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-accent/[0.07] rounded-full blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-6 py-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium mb-5">
            <Newspaper className="w-3.5 h-3.5" /> The North Blog
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-north-text mb-4">Stories & Guides</h1>
          <p className="text-north-text-2 max-w-lg mx-auto text-base leading-relaxed mb-8">
            Editing techniques, creator spotlights, and updates from the North team.
          </p>
          <div className="flex items-center gap-3 max-w-md mx-auto bg-north-border/[0.06] border border-north-border/[0.12] rounded-2xl px-5 py-3">
            <Search className="w-4 h-4 text-north-text-2 flex-shrink-0" />
            <input type="text" placeholder="Search articles…" value={q} onChange={e => setQ(e.target.value)}
              className="flex-1 bg-transparent text-north-text placeholder:text-north-text-3 text-sm outline-none" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-64 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 text-center">
            <p className="text-north-text-2">No posts yet — check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map(post => (
              <Link key={post.id} href={`/blog/${post.slug}`}
                className="group bg-north-surface-1 border border-north-border/[0.06] hover:border-accent/30 rounded-2xl overflow-hidden transition-all duration-200">
                <div className="aspect-video bg-north-border/[0.03]">
                  {post.cover_image_url && (
                    <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-5">
                  <h2 className="font-display font-semibold text-north-text group-hover:text-accent transition-colors mb-2 leading-snug">
                    {post.title}
                  </h2>
                  {post.excerpt && <p className="text-sm text-north-text-2 leading-relaxed line-clamp-2 mb-4">{post.excerpt}</p>}
                  <div className="flex items-center gap-2 text-xs text-north-text-3">
                    <span>{post.author_name}</span>
                    <span>·</span>
                    <span>{new Date(post.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
