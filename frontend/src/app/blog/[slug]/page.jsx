"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { fetchBlogPost } from "@/lib/api";

export default function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetchBlogPost(slug)
      .then(d => { setPost(d); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-north-bg">
        <Header />
        <div className="mx-auto max-w-2xl px-6 py-16 animate-pulse">
          <div className="h-8 w-3/4 bg-north-border/[0.06] rounded mb-4" />
          <div className="h-48 w-full bg-north-border/[0.04] rounded-2xl mb-8" />
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-3 bg-north-border/[0.04] rounded" />)}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-north-bg flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <p className="text-north-text-2 mb-4">Post not found.</p>
          <Link href="/blog" className="text-accent hover:text-accent-600 text-sm">Back to Blog</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-2xl px-6 py-12">
        <Link href="/blog" className="flex items-center gap-1.5 text-xs text-north-text-2 hover:text-north-text mb-6 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Blog
        </Link>

        <h1 className="font-display text-3xl md:text-4xl font-bold text-north-text mb-4 leading-tight">{post.title}</h1>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center text-accent font-semibold text-sm overflow-hidden flex-shrink-0">
            {post.author_avatar
              ? <img src={post.author_avatar} alt={post.author_name} className="w-full h-full object-cover" />
              : post.author_name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <p className="text-sm text-north-text">{post.author_name}</p>
            <p className="text-xs text-north-text-3">
              {new Date(post.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
        </div>

        {post.cover_image_url && (
          <div className="aspect-video rounded-2xl overflow-hidden bg-north-border/[0.03] mb-8">
            <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="text-north-text-2 leading-relaxed whitespace-pre-line text-[15px]">
          {post.content}
        </div>
      </div>
      <Footer />
    </div>
  );
}
