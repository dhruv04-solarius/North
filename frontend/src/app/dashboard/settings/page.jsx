"use client";
import { useState, useEffect } from "react";
import { Camera, Save, User, Link as LinkIcon, FileText } from "lucide-react";
import { fetchMe, updateMe } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import clsx from "clsx";

export default function SettingsPage() {
  const { refresh } = useAuth();
  const [form, setForm] = useState({
    name: "", username: "", bio: "",
    avatar_url: "", cover_url: "",
  });
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [errors, setErrors]     = useState({});
  const [serverErr, setServerErr] = useState("");
  const [success, setSuccess]   = useState(false);

  useEffect(() => {
    fetchMe()
      .then(u => {
        setForm({
          name:       u.name        || "",
          username:   u.username    || "",
          bio:        u.bio         || "",
          avatar_url: u.avatar_url  || "",
          cover_url:  u.cover_url   || "",
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function set(key) {
    return (e) => {
      setForm(f => ({ ...f, [key]: e.target.value }));
      setSuccess(false);
      setErrors(er => ({ ...er, [key]: undefined }));
    };
  }

  function validate() {
    const e = {};
    if (!form.name.trim())       e.name     = "Name is required.";
    if (!form.username.trim())   e.username = "Username is required.";
    else if (!/^[a-z0-9_]{3,30}$/.test(form.username))
      e.username = "3–30 chars: lowercase letters, numbers, underscores only.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true); setServerErr(""); setSuccess(false);
    try {
      await updateMe({
        name:       form.name.trim(),
        username:   form.username.trim(),
        bio:        form.bio.trim() || null,
        avatar_url: form.avatar_url.trim() || null,
        cover_url:  form.cover_url.trim()  || null,
      });
      await refresh();
      setSuccess(true);
    } catch (err) {
      setServerErr(err.message || "Failed to save changes.");
    } finally { setSaving(false); }
  }

  if (loading) {
    return (
      <div className="space-y-4 max-w-lg">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-north-border/[0.04] animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-north-text">Settings</h1>
        <p className="mt-1 text-sm text-north-text-2">Update your public profile information.</p>
      </div>

      {/* Avatar preview */}
      <div className="flex items-center gap-4 mb-8 p-5 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl">
        <div className="w-16 h-16 rounded-2xl bg-accent/20 border border-accent/20 overflow-hidden flex-shrink-0 flex items-center justify-center text-accent font-display font-bold text-2xl">
          {form.avatar_url
            ? <img src={form.avatar_url} alt="Avatar" className="w-full h-full object-cover" onError={e => e.target.style.display="none"} />
            : form.name?.[0]?.toUpperCase() || <User className="w-7 h-7" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-north-text text-sm">{form.name || "Your name"}</p>
          <p className="text-xs text-north-text-2">@{form.username || "username"}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {serverErr && (
          <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">
            {serverErr}
          </div>
        )}
        {success && (
          <div className="px-4 py-3 rounded-xl bg-success/10 border border-success/20 text-sm text-success">
            ✓ Profile updated successfully.
          </div>
        )}

        <Section icon={User} title="Identity">
          <Input id="name" label="Full name" placeholder="Alex Rivera"
            value={form.name} onChange={set("name")} error={errors.name} />
          <Input id="username" label="Username" placeholder="alexrivera"
            value={form.username}
            onChange={e => setForm(f => ({ ...f, username: e.target.value.toLowerCase().replace(/\s/g,"") }))}
            error={errors.username}
            hint={`north.so/u/${form.username || "alexrivera"}`} />
        </Section>

        <Section icon={FileText} title="About">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-north-text-2">Bio</label>
            <textarea rows={3} placeholder="Tell buyers and creators who you are…"
              value={form.bio} onChange={set("bio")}
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none" />
            <p className="text-xs text-north-text-3">{form.bio.length}/200 characters</p>
          </div>
        </Section>

        <Section icon={Camera} title="Media">
          <Input id="avatar_url" label="Avatar URL" type="url"
            placeholder="https://res.cloudinary.com/…/avatar.jpg"
            value={form.avatar_url} onChange={set("avatar_url")}
            hint="Upload to Cloudinary and paste the URL here." />
          <Input id="cover_url" label="Cover photo URL" type="url"
            placeholder="https://res.cloudinary.com/…/cover.jpg"
            value={form.cover_url} onChange={set("cover_url")} />
        </Section>

        <Button type="submit" size="xl" isLoading={saving} className="w-full">
          <Save className="w-4 h-4" /> Save Changes
        </Button>
      </form>
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-north-border/[0.06]">
        <Icon className="w-4 h-4 text-accent" />
        <h2 className="text-sm font-semibold text-north-text">{title}</h2>
      </div>
      {children}
    </div>
  );
}
