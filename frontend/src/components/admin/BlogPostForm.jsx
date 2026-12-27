"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createBlogPost, updateBlogPost } from "@/lib/api";

export default function BlogPostForm({ initialData = null, mode = "create" }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title:         initialData?.title         || "",
    excerpt:       initialData?.excerpt       || "",
    content:       initialData?.content       || "",
    coverImageUrl: initialData?.cover_image_url || "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverErr, setServerErr] = useState("");

  function set(key) { return (e) => setForm(f => ({ ...f, [key]: e.target.value })); }

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required.";
    if (!form.content.trim() || form.content.trim().length < 20) e.content = "Add at least 20 characters of content.";
    return e;
  }

  async function submit(status) {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setServerErr("");
    try {
      const payload = { ...form, status };
      if (mode === "create") {
        await createBlogPost(payload);
        router.push(`/admin/blog`);
      } else {
        await updateBlogPost(initialData.id, payload);
        router.push(`/admin/blog`);
      }
    } catch (err) {
      setServerErr(err.message || "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5 max-w-2xl">
      {serverErr && <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{serverErr}</div>}

      <Input id="title" label="Title" placeholder="How to color grade like a pro" value={form.title} onChange={set("title")} error={errors.title} />
      <Input id="excerpt" label="Excerpt (optional)" placeholder="One or two sentences shown on the blog list" value={form.excerpt} onChange={set("excerpt")} />
      <Input id="coverImageUrl" label="Cover image URL (optional)" placeholder="https://…" value={form.coverImageUrl} onChange={set("coverImageUrl")} />

      <div>
        <label className="block text-sm font-medium text-north-text-2 mb-1.5">Content</label>
        <textarea rows={14} value={form.content} onChange={set("content")}
          placeholder="Write your post…"
          className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none font-mono" />
        {errors.content && <p className="text-xs text-red-700 dark:text-red-400 mt-1">{errors.content}</p>}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button onClick={() => submit("published")} isLoading={loading} className="flex-1">Publish</Button>
        <Button onClick={() => submit("draft")} variant="ghost" isLoading={loading}>Save Draft</Button>
      </div>
    </div>
  );
}
