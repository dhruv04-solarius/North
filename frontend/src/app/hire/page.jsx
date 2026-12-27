"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Briefcase, Search, X, Plus, Clock, IndianRupee, Users, ShieldCheck } from "lucide-react";
import Header from "@/components/layout/Header";
import PageHero from "@/components/layout/PageHero";
import Footer from "@/components/layout/Footer";
import { fetchJobs } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const TYPES = [
  { value: "hiring",        label: "Hiring" },
  { value: "collaboration", label: "Collaboration" },
];

const BUDGET_LABEL = {
  fixed: (min, max) => min && max ? `₹${Number(min).toLocaleString()} – ₹${Number(max).toLocaleString()}` : "Fixed price",
  hourly: (min, max) => min && max ? `₹${Number(min)} – ₹${Number(max)}/hr` : "Hourly",
  unpaid: () => "Unpaid",
  revshare: () => "Rev share",
};

export default function HirePage() {
  const { user } = useAuth();
  const [type, setType] = useState("hiring");
  const [q, setQ] = useState("");
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchJobs({ type, q: q || undefined, limit: 24 })
      .then(d => { setJobs(d.jobs || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => { setJobs([]); setLoading(false); });
  }, [type, q]);

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />

      <PageHero title="Find your next collaborator" search={q} onSearch={setQ} placeholder="Search by role, skill or title…"
        text="Agencies post paid gigs. Creators find motion designers, sound designers and animators." />

      <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-8">
        {/* Type tabs + post CTA */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <div className="flex gap-1 bg-north-border/[0.04] border border-north-border/[0.06] rounded-full p-1 w-fit">
            {TYPES.map(t => (
              <button key={t.value} onClick={() => setType(t.value)}
                className={clsx("px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
                  type === t.value ? "bg-accent text-white" : "text-north-text-2 hover:text-north-text")}>
                {t.label}
              </button>
            ))}
          </div>
          <Link
            href={user ? "/hire/new" : "/login"}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Post a Listing
          </Link>
        </div>

        <p className="text-north-text-2 text-sm mb-5">
          {loading ? "Loading…" : `${total} open listing${total !== 1 ? "s" : ""}`}
        </p>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 rounded-2xl bg-north-border/[0.04] animate-pulse" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
              <Briefcase className="w-7 h-7 text-north-text-3" />
            </div>
            <h3 className="font-display font-semibold text-north-text">No listings yet</h3>
            <p className="text-sm text-north-text-2 mt-1 max-w-xs">
              Be the first to post a {type === "hiring" ? "hiring" : "collaboration"} listing.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {jobs.map(job => (
              <Link key={job.id} href={`/hire/${job.id}`}
                className="card group flex flex-col !rounded-3xl p-6 transition-transform hover:-translate-y-1.5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[11px] font-medium mb-2">
                      {job.role_needed}
                    </span>
                    <h3 className="font-display text-xl text-north-text leading-snug">
                      {job.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {job.skills?.slice(0, 4).map(s => (
                    <span key={s} className="px-2 py-0.5 rounded-full bg-north-border/5 text-north-text-2 text-[11px]">{s}</span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-north-text-2 pt-3 border-t border-north-border/[0.06]">
                  <span className="flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5" />
                    {(BUDGET_LABEL[job.budget_type] || BUDGET_LABEL.fixed)(job.budget_min, job.budget_max)}
                  </span>
                  {job.timeline && (
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {job.timeline}</span>
                  )}
                  <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {job.applicant_count}</span>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-north-border/[0.06]">
                  <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-accent text-[10px] font-semibold overflow-hidden flex-shrink-0">
                    {job.poster_avatar
                      ? <img src={job.poster_avatar} alt={job.poster_name} className="w-full h-full object-cover" />
                      : job.poster_name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <span className="text-xs text-north-text-2 truncate">{job.poster_name}</span>
                  {job.poster_verified && <ShieldCheck className="w-3 h-3 text-accent flex-shrink-0" />}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
