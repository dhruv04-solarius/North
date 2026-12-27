"use client";
import { useEffect, useState } from "react";
import { Plus, X, Trash2, Pencil, Check } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { fetchCategories, createAdminCategory, updateAdminCategory, deleteAdminCategory } from "@/lib/api";

const emptyForm = { name: "", slug: "", description: "", icon: "", sortOrder: "" };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState(emptyForm);
  const [creating, setCreating]     = useState(false);
  const [formErr, setFormErr]       = useState("");
  const [editingId, setEditingId]   = useState(null);
  const [editForm, setEditForm]     = useState({});
  const [busyId, setBusyId]         = useState(null);

  useEffect(() => {
    fetchCategories().then(d => { setCategories(d || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  function set(key) { return (e) => setForm(f => ({ ...f, [key]: e.target.value })); }

  function slugifyLocal(str) {
    return str.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_]+/g, "-").replace(/-+/g, "-");
  }

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true); setFormErr("");
    try {
      const cat = await createAdminCategory({ ...form, slug: form.slug || slugifyLocal(form.name) });
      setCategories(prev => [...prev, cat].sort((a, b) => a.sort_order - b.sort_order));
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setFormErr(err.message || "Something went wrong.");
    }
    setCreating(false);
  }

  function startEdit(cat) {
    setEditingId(cat.id);
    setEditForm({ name: cat.name, description: cat.description || "", icon: cat.icon || "", sortOrder: cat.sort_order });
  }

  async function saveEdit(id) {
    setBusyId(id);
    try {
      const updated = await updateAdminCategory(id, editForm);
      setCategories(prev => prev.map(c => c.id === id ? updated : c).sort((a, b) => a.sort_order - b.sort_order));
      setEditingId(null);
    } catch {}
    setBusyId(null);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this category? This only works if no products use it.")) return;
    setBusyId(id);
    try {
      await deleteAdminCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete category.");
    }
    setBusyId(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text">Categories</h1>
          <p className="mt-1 text-sm text-north-text-2">{categories.length} categories</p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {showForm ? "Cancel" : "New Category"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 mb-6 space-y-4">
          {formErr && <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{formErr}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="name" label="Name" placeholder="Cinematic LUTs" value={form.name} onChange={set("name")} />
            <Input id="slug" label="Slug (optional)" placeholder={slugifyLocal(form.name) || "auto-generated"} value={form.slug} onChange={set("slug")} />
          </div>
          <Input id="description" label="Description (optional)" placeholder="Short description" value={form.description} onChange={set("description")} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="icon" label="Icon name (optional, Lucide)" placeholder="Palette" value={form.icon} onChange={set("icon")} />
            <Input id="sortOrder" label="Sort order" type="number" placeholder="0" value={form.sortOrder} onChange={set("sortOrder")} />
          </div>
          <Button type="submit" isLoading={creating} className="w-full">Create Category</Button>
        </form>
      )}

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {categories.map(c => (
            <div key={c.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-4">
              {editingId === c.id ? (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <Input id={`name-${c.id}`} label="Name" value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
                  <Input id={`icon-${c.id}`} label="Icon" value={editForm.icon} onChange={e => setEditForm(f => ({ ...f, icon: e.target.value }))} />
                  <Input id={`sort-${c.id}`} label="Sort" type="number" value={editForm.sortOrder} onChange={e => setEditForm(f => ({ ...f, sortOrder: e.target.value }))} />
                  <div className="flex gap-2">
                    <button onClick={() => saveEdit(c.id)} disabled={busyId === c.id}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-xs font-medium transition-colors disabled:opacity-50">
                      <Check className="w-3.5 h-3.5" /> Save
                    </button>
                    <button onClick={() => setEditingId(null)}
                      className="px-3 py-2.5 rounded-xl border border-north-border/10 text-xs text-north-text-2 hover:bg-north-border/[0.06] transition-colors">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-sm font-medium text-north-text">{c.name}</p>
                    <p className="text-xs text-north-text-3">/{c.slug} · sort {c.sort_order}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => startEdit(c)}
                      className="p-2 rounded-lg bg-north-border/[0.04] hover:bg-north-border/10 border border-north-border/10 text-north-text-2 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(c.id)} disabled={busyId === c.id}
                      className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-700 dark:text-red-400 transition-colors disabled:opacity-50">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
