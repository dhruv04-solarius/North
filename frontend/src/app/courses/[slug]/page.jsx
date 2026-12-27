"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, GraduationCap, Play, Lock, CheckCircle,
  Star, Download, ShieldCheck, ChevronDown, ChevronRight,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { fetchProduct, fetchCurriculum, enrollCourse, createOrder } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

export default function CourseDetailPage() {
  const { slug } = useParams();
  const router   = useRouter();
  const { user } = useAuth();

  const [course, setCourse]       = useState(null);
  const [curriculum, setCurriculum] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [progress, setProgress]   = useState(null);
  const [loading, setLoading]     = useState(true);
  const [notFound, setNotFound]   = useState(false);
  const [buying, setBuying]       = useState(false);
  const [openSections, setOpenSections] = useState({});
  const [error, setError]         = useState("");

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      fetchProduct(slug),
      fetchProduct(slug).then(p => fetchCurriculum(p.id)).catch(() => ({ curriculum: [], isEnrolled: false, progress: null })),
    ])
      .then(([product, currData]) => {
        setCourse(product);
        setCurriculum(currData.curriculum || []);
        setIsEnrolled(currData.isEnrolled || false);
        setProgress(currData.progress || null);
        // Open first section by default
        if (currData.curriculum?.length) setOpenSections({ [currData.curriculum[0].id]: true });
        setLoading(false);
      })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [slug]);

  // Separate effect to get curriculum once we have the course id
  useEffect(() => {
    if (!course) return;
    fetchCurriculum(course.id)
      .then(d => { setCurriculum(d.curriculum || []); setIsEnrolled(d.isEnrolled || false); setProgress(d.progress); })
      .catch(() => {});
  }, [course?.id, user]);

  async function handleEnrollOrBuy() {
    if (!user) { router.push("/login"); return; }
    setBuying(true); setError("");
    const isFree = Number(course.price) === 0;
    try {
      if (!isFree) {
        await createOrder({ product_ids: [course.id] });
      }
      await enrollCourse(course.id);
      setIsEnrolled(true);
      router.push(`/learn/${course.id}`);
    } catch (err) {
      // If already purchased, try to just enroll
      try { await enrollCourse(course.id); setIsEnrolled(true); router.push(`/learn/${course.id}`); }
      catch { setError(err.message || "Something went wrong."); }
    } finally { setBuying(false); }
  }

  const totalLessons  = curriculum.reduce((s, sec) => s + (sec.lessons?.length || 0), 0);
  const totalDuration = curriculum.reduce((s, sec) =>
    s + (sec.lessons || []).reduce((ls, l) => ls + (l.duration_sec || 0), 0), 0);

  if (loading) return <Shell><div className="h-96 rounded-2xl bg-north-border/[0.04] animate-pulse" /></Shell>;
  if (notFound) return <Shell><div className="text-center py-20 text-north-text-3">Course not found. <Link href="/courses" className="text-accent hover:underline">Browse all</Link></div></Shell>;

  const isFree = Number(course.price) === 0;

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <Link href="/courses" className="flex items-center gap-1.5 text-sm text-north-text-2 hover:text-north-text transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> All Courses
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Left — course info + curriculum */}
          <div className="lg:col-span-3 space-y-6">
            {/* Thumbnail */}
            <div className="aspect-video rounded-2xl overflow-hidden bg-north-border/[0.03] border border-north-border/[0.06]">
              {course.thumbnail_url
                ? <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center"><GraduationCap className="w-16 h-16 text-north-text-3" /></div>}
            </div>

            {/* About */}
            <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
              <h2 className="font-display font-semibold text-north-text text-lg mb-3">What you'll learn</h2>
              {course.description
                ? <p className="text-north-text-2 text-sm leading-relaxed whitespace-pre-line">{course.description}</p>
                : <p className="text-north-text-3 text-sm italic">No description provided.</p>}
            </div>

            {/* Curriculum */}
            <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-north-border/[0.06]">
                <h2 className="font-display font-semibold text-north-text text-lg">Course Content</h2>
                <p className="text-xs text-north-text-2 mt-1">
                  {curriculum.length} sections • {totalLessons} lessons
                  {totalDuration > 0 && ` • ${fmtDuration(totalDuration)} total`}
                </p>
              </div>

              {curriculum.length === 0 ? (
                <div className="px-6 py-8 text-center text-north-text-3 text-sm">
                  Curriculum not yet published.
                </div>
              ) : (
                <div className="divide-y divide-north-border/[0.04]">
                  {curriculum.map(section => (
                    <div key={section.id}>
                      <button
                        onClick={() => setOpenSections(prev => ({ ...prev, [section.id]: !prev[section.id] }))}
                        className="w-full flex items-center justify-between px-6 py-4 hover:bg-north-border/[0.02] transition-colors text-left">
                        <div className="flex items-center gap-3">
                          {openSections[section.id]
                            ? <ChevronDown className="w-4 h-4 text-north-text-2 flex-shrink-0" />
                            : <ChevronRight className="w-4 h-4 text-north-text-2 flex-shrink-0" />}
                          <span className="text-sm font-semibold text-north-text">{section.title}</span>
                        </div>
                        <span className="text-xs text-north-text-3 flex-shrink-0">
                          {section.lessons?.length || 0} lessons
                        </span>
                      </button>

                      {openSections[section.id] && (
                        <div className="pb-2">
                          {(section.lessons || []).map(lesson => (
                            <LessonRow
                              key={lesson.id}
                              lesson={lesson}
                              isEnrolled={isEnrolled}
                              courseId={course.id}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right — sticky enroll card */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 space-y-5">
              <h1 className="font-display text-xl font-semibold text-north-text leading-tight">{course.title}</h1>

              {/* Rating */}
              {Number(course.review_count) > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} className={clsx("w-3.5 h-3.5", s <= Math.round(course.average_rating) ? "text-yellow-700 dark:text-yellow-400 fill-yellow-400" : "text-north-text-3")} />
                    ))}
                  </div>
                  <span className="text-xs text-north-text-2">{Number(course.average_rating).toFixed(1)} ({course.review_count} reviews)</span>
                </div>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-2">
                {isFree
                  ? <span className="font-display text-3xl font-bold text-success">Free</span>
                  : <span className="font-display text-3xl font-bold text-north-text">₹{Number(course.price).toLocaleString()}</span>}
              </div>

              {/* Progress bar if enrolled */}
              {isEnrolled && progress && (
                <div>
                  <div className="flex justify-between text-xs text-north-text-2 mb-1.5">
                    <span>{progress.completed} / {progress.total} lessons complete</span>
                    <span className="font-semibold text-accent">{progress.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-north-border/10 rounded-full overflow-hidden">
                    <div className="h-full bg-accent rounded-full transition-all duration-500" style={{ width: `${progress.pct}%` }} />
                  </div>
                </div>
              )}

              {error && <p className="text-xs text-red-700 dark:text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">{error}</p>}

              {/* CTA */}
              {isEnrolled ? (
                <Link href={`/learn/${course.id}`}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover font-semibold text-sm transition-colors">
                  <Play className="w-4 h-4" />
                  {progress?.pct === 0 ? "Start Learning" : "Continue Learning"}
                </Link>
              ) : (
                <button onClick={handleEnrollOrBuy} disabled={buying}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover font-semibold text-sm transition-colors disabled:opacity-60">
                  <GraduationCap className="w-4 h-4" />
                  {buying ? "Processing…" : isFree ? "Enroll for Free" : "Buy & Enroll"}
                </button>
              )}

              {/* Course stats */}
              <div className="space-y-2 text-sm border-t border-north-border/[0.06] pt-4">
                {[
                  { label: "Lessons",   value: totalLessons },
                  { label: "Enrolled",  value: `${course.download_count || 0} students` },
                  { label: "Duration",  value: totalDuration > 0 ? fmtDuration(totalDuration) : "—" },
                  { label: "Level",     value: course.software !== "any" ? softwareLabel(course.software) : "All levels" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-north-text-2">{label}</span>
                    <span className="text-north-text font-medium">{value}</span>
                  </div>
                ))}
              </div>

              {/* Seller */}
              <div className="border-t border-north-border/[0.06] pt-4">
                <p className="text-xs text-north-text-3 mb-2">Instructor</p>
                <Link href={`/u/${course.seller_username}`} className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-bold flex-shrink-0">
                    {course.seller_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-north-text group-hover:text-accent transition-colors flex items-center gap-1">
                      {course.seller_name}
                      {course.seller_verified && <ShieldCheck className="w-3 h-3 text-accent" />}
                    </p>
                    <p className="text-xs text-north-text-2">@{course.seller_username}</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function LessonRow({ lesson, isEnrolled, courseId }) {
  const canAccess = isEnrolled || lesson.is_preview;
  return (
    <div className={clsx("flex items-center gap-3 px-6 py-2.5 group",
      canAccess ? "hover:bg-north-border/[0.02] cursor-pointer" : "opacity-60")}>
      <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
        {lesson.completed
          ? <CheckCircle className="w-4 h-4 text-success" />
          : canAccess
          ? <Play className="w-3.5 h-3.5 text-north-text-2 group-hover:text-accent transition-colors" />
          : <Lock className="w-3.5 h-3.5 text-north-text-3" />}
      </div>
      <span className={clsx("text-sm flex-1 leading-snug",
        lesson.completed ? "text-north-text-2 line-through" : canAccess ? "text-north-text" : "text-north-text-3")}>
        {lesson.title}
        {lesson.is_preview && !isEnrolled && (
          <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-accent/20 text-accent font-medium">Preview</span>
        )}
      </span>
      {lesson.duration_sec && (
        <span className="text-xs text-north-text-3 flex-shrink-0">{fmtDuration(lesson.duration_sec)}</span>
      )}
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-7xl px-6 py-8">{children}</div>
      <Footer />
    </div>
  );
}

function fmtDuration(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s > 0 ? `${s}s` : ""}`.trim();
  return `${s}s`;
}

function softwareLabel(sw) {
  return { premiere_pro:"Premiere Pro", after_effects:"After Effects", davinci_resolve:"DaVinci Resolve", capcut:"CapCut", final_cut_pro:"Final Cut Pro" }[sw] || sw;
}
