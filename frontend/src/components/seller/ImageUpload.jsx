"use client";
import { useState } from "react";
import { Upload } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function ImageUpload({ value, onUploaded }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setError("Choose an image under 5 MB.");
    setBusy(true); setError("");
    try {
      const { url, fields } = await apiFetch("/api/uploads/signature", { method: "POST" });
      const body = new FormData();
      Object.entries(fields).forEach(([k, v]) => body.append(k, v));
      body.append("file", file);
      const res = await fetch(url, { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Upload failed.");
      onUploaded(data.secure_url);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-3">
      {value && <img src={value} alt="Cover preview" className="w-full max-w-sm aspect-video object-cover rounded-2xl border border-north-border/10" />}
      <label className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-north-border/20 text-sm text-north-text cursor-pointer hover:bg-north-surface-2 focus-within:ring-2 focus-within:ring-north-accent">
        <Upload className="w-4 h-4" />{busy ? "Uploading…" : value ? "Replace cover image" : "Upload cover image"}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} disabled={busy} className="sr-only" />
      </label>
      {error && <p role="alert" className="text-sm text-north-error">{error}</p>}
    </div>
  );
}
