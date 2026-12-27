"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, Play, CheckCircle, Award } from "lucide-react";
import { fetchEnrolled } from "@/lib/api";
import clsx from "clsx";

export default function DashboardCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrolled()
      .then(d => { setCourses(d.courses || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-north-text">My Courses</h1>
        <p className="mt-1 text-sm text-north-text-2">{courses.length} enrolled course{courses.length !== 1 ? "s" : ""}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-north-border/[0.04] animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <GraduationCap className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No courses yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Enroll in a course to start building your video editing skills.</p>
          <Link href="/courses" className="mt-5 px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map(course => (
            <div key={course.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden flex flex-col">
              {/* Thumbnail */}
              <div className="aspect-video bg-north-border/[0.03] overflow-hidden relative">
                {course.thumbnail_url
                  ? <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center"><GraduationCap className="w-10 h-10 text-north-text-3" /></div>}
                {course.completed_at && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full bg-success/90 text-north-text text-[10px] font-semibold">
                    <Award className="w-3 h-3" /> Completed
                  </div>
                )}
              </div>

              <div className="flex flex-col flex-1 p-4">
                <h3 className="text-sm font-semibold text-north-text leading-snug mb-1 line-clamp-2">{course.title}</h3>
                <p className="text-xs text-north-text-2 mb-3">by {course.seller_name}</p>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-north-text-2 mb-1.5">
                    <span>{course.done_lessons} / {course.total_lessons} lessons</span>
                    <span className={clsx("font-semibold", course.pct === 100 ? "text-success" : "text-accent")}>
                      {course.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-north-border/10 rounded-full overflow-hidden">
                    <div
                      className={clsx("h-full rounded-full transition-all", course.pct === 100 ? "bg-success" : "bg-accent")}
                      style={{ width: `${course.pct}%` }}
                    />
                  </div>
                </div>

                <Link href={`/learn/${course.id}`}
                  className="mt-auto flex items-center justify-center gap-2 py-2.5 rounded-xl bg-accent/10 hover:bg-accent/20 text-accent text-sm font-medium transition-colors">
                  {course.pct === 0
                    ? <><Play className="w-4 h-4" /> Start Course</>
                    : course.pct === 100
                    ? <><CheckCircle className="w-4 h-4" /> Review Course</>
                    : <><Play className="w-4 h-4" /> Continue</>}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
