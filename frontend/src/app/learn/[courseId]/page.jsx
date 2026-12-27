"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, CheckCircle, Circle, ChevronDown, ChevronRight,
  Play, FileText, Menu, X, Award,
} from "lucide-react";
import { fetchProduct, fetchCurriculum, updateProgress } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

export default function LearnPage() {
  const { courseId } = useParams();
  const router = useRouter();
  const { user, isPending } = useAuth();

  const [course, setCourse]         = useState(null);
  const [curriculum, setCurriculum] = useState([]);
  const [progress, setProgress]     = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [sidebarOpen, setSidebarOpen]   = useState(true);
  const [openSections, setOpenSections] = useState({});
  const [loading, setLoading]       = useState(true);
  const [completing, setCompleting] = useState(false);
  const [showCert, setShowCert]     = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!user) { router.replace("/login"); return; }
    if (!courseId) return;

    Promise.all([
      fetchProduct(courseId).catch(() => null),
      fetchCurriculum(courseId),
    ]).then(([prod, currData]) => {
      if (!currData.isEnrolled) { router.replace(`/courses`); return; }
      setCourse(prod);
      setCurriculum(currData.curriculum || []);
      setProgress(currData.progress);

      // Set first incomplete lesson as active
      let first = null;
      for (const sec of currData.curriculum || []) {
        for (const lesson of sec.lessons || []) {
          if (!first) first = lesson;
          if (!lesson.completed && !first._found) { first = lesson; first._found = true; break; }
        }
      }
      if (first) setActiveLesson(first);

      // Open all sections
      const open = {};
      (currData.curriculum || []).forEach(s => { open[s.id] = true; });
      setOpenSections(open);
      setLoading(false);
    }).catch(() => { router.replace("/dashboard/courses"); });
  }, [courseId, user, isPending]);

  const markComplete = useCallback(async () => {
    if (!activeLesson || completing) return;
    setCompleting(true);
    try {
      const result = await updateProgress(courseId, activeLesson.id, { completed: true });
      // Update local state
      setCurriculum(prev => prev.map(sec => ({
        ...sec,
        lessons: (sec.lessons || []).map(l =>
          l.id === activeLesson.id ? { ...l, completed: true } : l
        ),
      })));
      setActiveLesson(prev => ({ ...prev, completed: true }));
      setProgress(p => p ? { ...p, completed: p.completed + (activeLesson.completed ? 0 : 1), pct: result.pct } : p);
      if (result.pct === 100) setShowCert(true);
    } catch {}
    setCompleting(false);
  }, [activeLesson, courseId, completing]);

  function goNext() {
    let found = false;
    for (const sec of curriculum) {
      for (const lesson of sec.lessons || []) {
        if (found) { setActiveLesson(lesson); return; }
        if (lesson.id === activeLesson?.id) found = true;
      }
    }
  }

  function goPrev() {
    let prev = null;
    for (const sec of curriculum) {
      for (const lesson of sec.lessons || []) {
        if (lesson.id === activeLesson?.id && prev) { setActiveLesson(prev); return; }
        prev = lesson;
      }
    }
  }

  const allLessons = curriculum.flatMap(s => s.lessons || []);
  const currentIdx = allLessons.findIndex(l => l.id === activeLesson?.id);
  const hasPrev    = currentIdx > 0;
  const hasNext    = currentIdx < allLessons.length - 1;

  if (loading || isPending) {
    return (
      <div className="min-h-screen bg-north-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-north-bg flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-north-border/[0.06] bg-north-bg/90 backdrop-blur-sm sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(v => !v)} className="p-2 rounded-xl text-north-text-2 hover:text-north-text hover:bg-north-border/[0.06] transition-colors">
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link href={`/courses/${course?.slug}`} className="flex items-center gap-1.5 text-sm text-north-text-2 hover:text-north-text transition-colors">
            <ArrowLeft className="w-4 h-4" /> {course?.title || "Course"}
          </Link>
        </div>

        {progress && (
          <div className="hidden sm:flex items-center gap-3">
            <div className="w-32 h-1.5 bg-north-border/10 rounded-full overflow-hidden">
              <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${progress.pct}%` }} />
            </div>
            <span className="text-xs text-north-text-2">{progress.pct}% complete</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-72 flex-shrink-0 border-r border-north-border/[0.06] overflow-y-auto bg-north-bg">
            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-north-text-3 mb-3">Course Content</p>
              {curriculum.map(section => (
                <div key={section.id} className="mb-2">
                  <button
                    onClick={() => setOpenSections(prev => ({ ...prev, [section.id]: !prev[section.id] }))}
                    className="w-full flex items-center gap-2 py-2 text-left">
                    {openSections[section.id]
                      ? <ChevronDown className="w-3.5 h-3.5 text-north-text-3 flex-shrink-0" />
                      : <ChevronRight className="w-3.5 h-3.5 text-north-text-3 flex-shrink-0" />}
                    <span className="text-xs font-semibold text-north-text-2 leading-snug">{section.title}</span>
                  </button>

                  {openSections[section.id] && (
                    <div className="ml-5 space-y-0.5">
                      {(section.lessons || []).map(lesson => (
                        <button key={lesson.id}
                          onClick={() => setActiveLesson(lesson)}
                          className={clsx(
                            "w-full flex items-start gap-2.5 px-3 py-2 rounded-xl text-left transition-colors text-xs",
                            activeLesson?.id === lesson.id
                              ? "bg-accent/15 text-accent"
                              : "text-north-text-2 hover:text-north-text hover:bg-north-border/[0.04]"
                          )}>
                          <div className="flex-shrink-0 mt-0.5">
                            {lesson.completed
                              ? <CheckCircle className="w-3.5 h-3.5 text-success" />
                              : lesson.type === "video"
                              ? <Play className="w-3.5 h-3.5" />
                              : <FileText className="w-3.5 h-3.5" />}
                          </div>
                          <span className="leading-snug flex-1">{lesson.title}</span>
                          {lesson.duration_sec && (
                            <span className="text-north-text-3 flex-shrink-0">{fmtDur(lesson.duration_sec)}</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          {activeLesson ? (
            <div className="max-w-4xl mx-auto px-6 py-8">
              {/* Video */}
              {activeLesson.type === "video" && activeLesson.content && (
                <div className="aspect-video rounded-2xl overflow-hidden bg-black mb-6">
                  {isYouTube(activeLesson.content) ? (
                    <iframe
                      src={toYouTubeEmbed(activeLesson.content)}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={activeLesson.content}
                      controls
                      className="w-full h-full"
                      onEnded={markComplete}
                    />
                  )}
                </div>
              )}

              {/* Lesson title + actions */}
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs text-north-text-3 mb-1">Lesson {currentIdx + 1} of {allLessons.length}</p>
                  <h1 className="font-display text-2xl font-bold text-north-text">{activeLesson.title}</h1>
                </div>
                <button onClick={markComplete} disabled={activeLesson.completed || completing}
                  className={clsx(
                    "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors flex-shrink-0",
                    activeLesson.completed
                      ? "bg-success/20 border border-success/30 text-success"
                      : "bg-north-border/[0.06] border border-north-border/10 text-north-text-2 hover:bg-north-border/[0.10] hover:text-north-text"
                  )}>
                  {activeLesson.completed
                    ? <><CheckCircle className="w-4 h-4" /> Completed</>
                    : completing ? "Marking…" : <><Circle className="w-4 h-4" /> Mark Complete</>}
                </button>
              </div>

              {/* Text content */}
              {activeLesson.type === "text" && activeLesson.content && (
                <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 mb-6">
                  <p className="text-north-text-2 text-sm leading-relaxed whitespace-pre-line">{activeLesson.content}</p>
                </div>
              )}

              {/* Prev / Next */}
              <div className="flex gap-3 mt-8">
                <button onClick={goPrev} disabled={!hasPrev}
                  className="flex-1 py-2.5 rounded-xl border border-north-border/10 text-sm text-north-text-2 hover:bg-north-border/5 transition-colors disabled:opacity-30">
                  ← Previous
                </button>
                <button onClick={goNext} disabled={!hasNext}
                  className="flex-1 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors disabled:opacity-30">
                  Next →
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-north-text-3 text-sm">
              Select a lesson to begin.
            </div>
          )}
        </main>
      </div>

      {/* Completion modal */}
      {showCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-north-surface-1 border border-north-border/[0.08] rounded-2xl p-8 max-w-sm w-full text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-success" />
            </div>
            <h2 className="font-display text-2xl font-bold text-north-text mb-2">Course Complete! 🎉</h2>
            <p className="text-north-text-2 text-sm mb-6">Congratulations on completing <strong className="text-north-text">{course?.title}</strong>. You're officially a better editor.</p>
            <div className="flex gap-3">
              <Link href="/dashboard/courses"
                className="flex-1 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
                My Courses
              </Link>
              <button onClick={() => setShowCert(false)}
                className="flex-1 py-2.5 rounded-xl border border-north-border/10 text-north-text-2 hover:bg-north-border/5 text-sm transition-colors">
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function fmtDur(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function isYouTube(url) { return url.includes("youtube.com") || url.includes("youtu.be"); }
function toYouTubeEmbed(url) {
  const match = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}?rel=0` : url;
}
