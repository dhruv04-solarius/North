import BlogPostForm from "@/components/admin/BlogPostForm";

export default function NewBlogPostPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-north-text mb-6">New Post</h1>
      <BlogPostForm mode="create" />
    </div>
  );
}
