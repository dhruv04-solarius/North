"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, GripVertical, Save, ChevronDown, ChevronRight } from "lucide-react";
import { apiFetch, saveCurriculum, fetchCurriculum } from "@/lib/api";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const LESSON_TYPES = [["video","Video"],["text","Text / Article"],["quiz","Quiz (coming soon)"]];

export default function CurriculumEditorPage() {
  const { id: productId } = useParams();
  const router = useRouter();

  const [product, setProduct]   = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);
  const [openSections, setOpenSections] = useState({});
  const [error, setError]       = useState("");

  useEffect(() => {
    if (!productId) return;
    Promise.all([
      apiFetch(`/api/products/by-id/${productId}`),
      fetchCurriculum(productId).catch(() => ({ curriculum: [] })),
    ]).then(([prod, currData]) => {
      setProduct(prod);
      const curr = currData.curriculum || [];
      setSections(curr.length > 0 ? curr : [newSection()]);
      const open = {};
      curr.forEach(s => { open[s.id || s._key] = true; });
      setOpenSections(open);
      setLoading(false);
    }).catch(() => router.push("/dashboard/products"));
  }, [productId]);

  function newSection() { return { _key: Date.now(), title: "New Section", lessons: [] }; }
  function newLesson()  { return { _key: Date.now() + Math.random(), title: "New Lesson", type: "video", content: "", duration_sec: "", is_preview: false }; }

  function addSection() {
    const sec = newSection();
    setSections(prev => [...prev, sec]);
    setOpenSections(prev => ({ ...prev, [sec._key]: true }));
  }

  function removeSection(key) {
    if (!confirm("Remove this section and all its lessons?")) return;
    setSections(prev => prev.filter(s => (s.id || s._key) !== key));
  }

  function updateSection(key, field, value) {
    setSections(prev => prev.map(s => (s.id || s._key) === key ? { ...s, [field]: value } : s));
  }

  function addLesson(sectionKey) {
    setSections(prev => prev.map(s =>
      (s.id || s._key) === sectionKey ? { ...s, lessons: [...(s.lessons || []), newLesson()] } : s
    ));
  }

  function removeLesson(sectionKey, lessonKey) {
    setSections(prev => prev.map(s =>
      (s.id || s._key) === sectionKey
        ? { ...s, lessons: s.lessons.filter(l => (l.id || l._key) !== lessonKey) }
        : s
    ));
  }

  function updateLesson(sectionKey, lessonKey, field, value) {
    setSections(prev => prev.map(s =>
      (s.id || s._key) === sectionKey
        ? { ...s, lessons: s.lessons.map(l => (l.id || l._key) === lessonKey ? { ...l, [field]: value } : l) }
        : s
    ));
  }

  async function handleSave() {
    setSaving(true); setError(""); setSaved(false);
    try {
      const payload = sections.map(s => ({
        title: s.title,
        lessons: (s.lessons || []).map(l => ({
          title:       l.title,
          type:        l.type,
          content:     l.content || null,
          duration_sec:l.duration_sec ? Number(l.duration_sec) : null,
          is_preview:  l.is_preview || false,
        })),
      }));
      await saveCurriculum(productId, { sections: payload });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { setError(err.message || "Failed to save."); }
    finally { setSaving(false); }
  }

  if (loading) return (
    <div className="space-y-4 max-w-2xl">
      {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-16 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}
    </div>
  );

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <Link href="/dashboard/products" className="flex items-center gap-1.5 text-sm text-north-text-2 hover:text-north-text transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
        <h1 className="font-display text-2xl font-semibold text-north-text">Course Curriculum</h1>
        <p className="mt-1 text-sm text-north-text-2 truncate">{product?.title}</p>
      </div>

      {error && <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{error}</div>}
      {saved && <div className="mb-4 px-4 py-3 rounded-xl bg-success/10 border border-success/20 text-sm text-success">✓ Curriculum saved successfully.</div>}

      {/* Sections */}
      <div className="space-y-4 mb-6">
        {sections.map((section, si) => {
          const key = section.id || section._key;
          const isOpen = openSections[key];
          return (
            <div key={key} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden">
              {/* Section header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-north-border/[0.06]">
                <GripVertical className="w-4 h-4 text-north-text-3 flex-shrink-0" />
                <button onClick={() => setOpenSections(prev => ({ ...prev, [key]: !isOpen }))}>
                  {isOpen ? <ChevronDown className="w-4 h-4 text-north-text-2" /> : <ChevronRight className="w-4 h-4 text-north-text-2" />}
                </button>
                <input value={section.title}
                  onChange={e => updateSection(key, "title", e.target.value)}
                  className="flex-1 bg-transparent text-sm font-semibold text-north-text outline-none placeholder:text-north-text-3"
                  placeholder="Section title" />
                <span className="text-xs text-north-text-3 flex-shrink-0">{(section.lessons || []).length} lessons</span>
                <button onClick={() => removeSection(key)} className="p-1.5 rounded-lg text-north-text-3 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Lessons */}
              {isOpen && (
                <div className="p-4 space-y-3">
                  {(section.lessons || []).map((lesson, li) => {
                    const lkey = lesson.id || lesson._key;
                    return (
                      <div key={lkey} className="bg-north-border/[0.03] border border-north-border/[0.06] rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <GripVertical className="w-4 h-4 text-north-text-3 flex-shrink-0" />
                          <input value={lesson.title}
                            onChange={e => updateLesson(key, lkey, "title", e.target.value)}
                            className="flex-1 bg-transparent text-sm font-medium text-north-text outline-none placeholder:text-north-text-3"
                            placeholder="Lesson title" />
                          <button onClick={() => removeLesson(key, lkey)} className="p-1 rounded-lg text-north-text-3 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-xs text-north-text-2">Type</label>
                            <select value={lesson.type} onChange={e => updateLesson(key, lkey, "type", e.target.value)}
                              className="bg-north-border/5 border border-north-border/10 rounded-lg px-3 py-1.5 text-xs text-north-text outline-none focus:border-accent transition-colors">
                              {LESSON_TYPES.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-xs text-north-text-2">Duration (seconds)</label>
                            <input type="number" min="0" value={lesson.duration_sec}
                              onChange={e => updateLesson(key, lkey, "duration_sec", e.target.value)}
                              placeholder="e.g. 600"
                              className="bg-north-border/5 border border-north-border/10 rounded-lg px-3 py-1.5 text-xs text-north-text outline-none focus:border-accent transition-colors placeholder:text-north-text-3" />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-xs text-north-text-2">
                            {lesson.type === "video" ? "Video URL (YouTube or Cloudinary)" : "Content"}
                          </label>
                          {lesson.type === "video"
                            ? <input value={lesson.content}
                                onChange={e => updateLesson(key, lkey, "content", e.target.value)}
                                placeholder="https://youtube.com/watch?v=… or Cloudinary URL"
                                className="bg-north-border/5 border border-north-border/10 rounded-lg px-3 py-1.5 text-xs text-north-text outline-none focus:border-accent transition-colors placeholder:text-north-text-3" />
                            : <textarea rows={3} value={lesson.content}
                                onChange={e => updateLesson(key, lkey, "content", e.target.value)}
                                placeholder="Write lesson content here…"
                                className="bg-north-border/5 border border-north-border/10 rounded-lg px-3 py-1.5 text-xs text-north-text outline-none focus:border-accent transition-colors resize-none placeholder:text-north-text-3" />}
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={lesson.is_preview}
                            onChange={e => updateLesson(key, lkey, "is_preview", e.target.checked)}
                            className="w-3.5 h-3.5 rounded accent-accent" />
                          <span className="text-xs text-north-text-2">Free preview (visible before purchase)</span>
                        </label>
                      </div>
                    );
                  })}

                  <button onClick={() => addLesson(key)}
                    className="w-full py-2 rounded-xl border border-dashed border-north-border/10 text-xs text-north-text-2 hover:text-north-text hover:border-north-border/20 transition-colors flex items-center justify-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Add Lesson
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add section */}
      <button onClick={addSection}
        className="w-full py-3 rounded-2xl border border-dashed border-north-border/10 text-sm text-north-text-2 hover:text-north-text hover:border-north-border/20 transition-colors flex items-center justify-center gap-2 mb-6">
        <Plus className="w-4 h-4" /> Add Section
      </button>

      <Button size="xl" className="w-full" isLoading={saving} onClick={handleSave}>
        <Save className="w-4 h-4" /> Save Curriculum
      </Button>
    </div>
  );
}
