"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, Newspaper } from "lucide-react";
import { fetchAllBlogPosts, deleteBlogPost } from "@/lib/api";
import clsx from "clsx";

const STATUS_STYLE = { published: "bg-success/15 text-success", draft: "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400" };

export default function AdminBlogPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    fetchAllBlogPosts().then(d => { setPosts(d.posts || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    if (!confirm("Delete this post permanently?")) return;
    setBusyId(id);
    try {
      await deleteBlogPost(id);
      setPosts(prev => prev.filter(p => p.id !== id));
    } catch {}
    setBusyId(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text">Blog</h1>
          <p className="mt-1 text-sm text-north-text-2">{posts.length} post{posts.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/admin/blog/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> New Post
        </Link>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : posts.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Newspaper className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No posts yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Write your first post to populate the public Blog page.</p>
        </div>
      ) : (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-north-border/[0.06] text-left text-xs text-north-text-3">
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map(p => (
                <tr key={p.id} className="border-b border-north-border/[0.04] last:border-0">
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/blog/${p.id}/edit`} className="text-north-text font-medium hover:text-accent transition-colors">{p.title}</Link>
                  </td>
                  <td className="px-5 py-3.5"><span className={clsx("px-2 py-0.5 rounded-full text-[11px] font-medium capitalize", STATUS_STYLE[p.status])}>{p.status}</span></td>
                  <td className="px-5 py-3.5 text-xs text-north-text-2">
                    {new Date(p.published_at || p.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2 justify-end">
                      <Link href={`/admin/blog/${p.id}/edit`} className="px-3 py-1.5 rounded-lg bg-north-border/[0.04] hover:bg-north-border/10 border border-north-border/10 text-xs text-north-text transition-colors">Edit</Link>
                      <button onClick={() => handleDelete(p.id)} disabled={busyId === p.id}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-700 dark:text-red-400 transition-colors disabled:opacity-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
