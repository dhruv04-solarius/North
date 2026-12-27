"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GraduationCap, Search, BookOpen, Star } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { fetchProducts } from "@/lib/api";
import clsx from "clsx";
import Select from "@/components/ui/Select";

const SORT_OPTIONS = [
  { value: "newest",  label: "Newest" },
  { value: "popular", label: "Most Popular" },
  { value: "rating",  label: "Top Rated" },
  { value: "price_asc",  label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
];

function CoursesPageContent() {
  const searchParams = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ]             = useState("");
  const [sort, setSort]       = useState("popular");
  const [free, setFree]       = useState(searchParams.get("free") === "true");

  useEffect(() => {
    let stale = false;
    setLoading(true);
    fetchProducts({ type: "course", q: q || undefined, sort, free: free ? "true" : undefined, limit: 24 })
      .then(d => { if (!stale) { setCourses(d.products || []); setPagination(d.pagination); setLoading(false); } })
      .catch(() => { if (!stale) { setCourses([]); setLoading(false); } });
    return () => { stale = true; };
  }, [q, sort, free]);

  const spotlight = !q && !loading ? courses[0] : null;
  const rest = spotlight ? courses.slice(1) : courses;
  const chip = (on) => clsx("h-11 px-5 rounded-full text-sm border",
    on ? "bg-north-text text-north-bg border-transparent font-medium" : "bg-north-surface-1 text-north-text border-north-border/10");

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 pt-10 pb-16">
        <h1 className="font-display text-4xl md:text-display-lg text-north-text">Learn the cut</h1>
        <p className="mt-3 max-w-xl text-north-text-2">Video editing courses for Premiere Pro, After Effects, DaVinci Resolve, CapCut and more.</p>

        {spotlight && (
          <Link href={`/courses/${spotlight.slug}`} className="dark group mt-8 grid md:grid-cols-[1.4fr,1fr] rounded-[32px] overflow-hidden bg-north-surface-1 text-north-text">
            <div className="aspect-video overflow-hidden bg-north-surface-2">
              {spotlight.thumbnail_url && <img src={spotlight.thumbnail_url} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />}
            </div>
            <div className="flex flex-col justify-center items-start p-8 md:p-12">
              <h2 className="font-display text-3xl md:text-4xl">{spotlight.title}</h2>
              <p className="mt-3 text-north-text-2">by {spotlight.seller_name}</p>
              <span className="mt-8 px-6 py-3 rounded-full bg-north-text text-north-bg text-sm font-semibold">View course, {price(spotlight)}</span>
            </div>
          </Link>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <label className="flex-1 min-w-[220px] flex items-center gap-2 h-11 px-4 rounded-full bg-north-surface-1 border border-north-border/10 text-north-text">
            <Search className="w-4 h-4" />
            <input type="search" aria-label="Search courses" placeholder="Search courses…" value={q} onChange={e => setQ(e.target.value)} className="flex-1 min-w-0 bg-transparent text-sm outline-none" />
          </label>
          <Select label="Sort by" value={sort} options={SORT_OPTIONS} onChange={setSort} />
          <button aria-pressed={free} onClick={() => setFree(v => !v)} className={chip(free)}>Free only</button>
        </div>
        <p className="mt-6 mb-5 text-sm text-north-text-2">{pagination ? `${pagination.total} course${pagination.total !== 1 ? "s" : ""}` : "Loading…"}</p>

        {!loading && courses.length === 0 ? (
          <p className="py-16 text-center text-north-text-2">No courses match. Clear the search or turn off Free only.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {loading ? [0,1,2].map(i => <div key={i} className="h-80 rounded-3xl bg-north-surface-2 animate-pulse" />)
              : rest.map(course => <CourseCard key={course.id} course={course} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

const price = (c) => Number(c.price) === 0 ? "Free" : `₹${Number(c.price).toLocaleString()}`;

function CourseCard({ course }) {
  return (
    <Link href={`/courses/${course.slug}`} className="card group flex flex-col overflow-hidden !rounded-3xl transition-transform duration-300 hover:-translate-y-1.5">
      <div className="aspect-video overflow-hidden bg-north-surface-2 flex items-center justify-center">
        {course.thumbnail_url
          ? <img src={course.thumbnail_url} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          : <GraduationCap className="w-10 h-10 text-north-text-3" />}
      </div>
      <div className="flex flex-col flex-1 p-6">
        <h3 className="font-display text-xl text-north-text line-clamp-2">{course.title}</h3>
        <p className="mt-2 mb-5 text-sm text-north-text-2">by {course.seller_name}</p>
        <div className="mt-auto flex items-center gap-4 text-sm text-north-text-2">
          {Number(course.average_rating) > 0 && <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-current" />{Number(course.average_rating).toFixed(1)}</span>}
          <span className="flex items-center gap-1"><BookOpen className="w-4 h-4" />{course.download_count} enrolled</span>
          <span className="ml-auto text-base font-semibold text-north-text">{price(course)}</span>
        </div>
      </div>
    </Link>
  );
}

export default function CoursesPage() {
  return <Suspense fallback={<div className="min-h-screen bg-north-bg" />}><CoursesPageContent /></Suspense>;
}
