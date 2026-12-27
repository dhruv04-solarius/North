"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import BlogPostForm from "@/components/admin/BlogPostForm";
import { fetchBlogPostForEdit } from "@/lib/api";

export default function EditBlogPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchBlogPostForEdit(id)
      .then(d => { setPost(d); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [id]);

  if (loading) return <div className="h-64 rounded-2xl bg-north-border/[0.04] animate-pulse max-w-2xl" />;
  if (notFound || !post) return <p className="text-north-text-2">Post not found.</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-north-text mb-6">Edit Post</h1>
      <BlogPostForm mode="edit" initialData={post} />
    </div>
  );
}
