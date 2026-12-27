"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, Plus, Users, ChevronDown } from "lucide-react";
import { fetchMyJobs, updateJobStatus } from "@/lib/api";
import clsx from "clsx";

const STATUS_STYLE = {
  open:   "bg-success/15 text-success",
  closed: "bg-slate-500/15 text-north-text-2",
  filled: "bg-accent/15 text-accent",
};

export default function MyJobsPage() {
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId]   = useState(null);

  useEffect(() => {
    fetchMyJobs()
      .then(d => { setJobs(d.jobs || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function handleStatusChange(jobId, status) {
    setBusyId(jobId);
    try {
      const updated = await updateJobStatus(jobId, status);
      setJobs(prev => prev.map(j => j.id === jobId ? updated : j));
    } catch {}
    setBusyId(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text">My Job Posts</h1>
          <p className="mt-1 text-sm text-north-text-2">Listings you've posted for hiring or collaboration.</p>
        </div>
        <Link href="/hire/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> New Listing
        </Link>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Briefcase className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No listings yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs mb-5">Post a hiring gig or a collaboration call to find your team.</p>
          <Link href="/hire/new" className="px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
            Post a Listing
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <div key={job.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-north-border/5 text-north-text-2 text-[11px] capitalize">{job.listing_type}</span>
                    <span className={clsx("px-2 py-0.5 rounded-full text-[11px] font-medium capitalize", STATUS_STYLE[job.status])}>{job.status}</span>
                  </div>
                  <Link href={`/hire/${job.id}`} className="font-medium text-north-text hover:text-accent transition-colors">{job.title}</Link>
                  <p className="text-xs text-north-text-3 mt-0.5">{job.role_needed}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <Link href={`/dashboard/jobs/${job.id}/applicants`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-xs font-medium text-north-text transition-colors">
                    <Users className="w-3.5 h-3.5" /> {job.applicant_count} Applicant{job.applicant_count !== 1 ? "s" : ""}
                  </Link>
                  <div className="relative">
                    <select
                      value={job.status}
                      disabled={busyId === job.id}
                      onChange={e => handleStatusChange(job.id, e.target.value)}
                      className="appearance-none bg-north-border/5 border border-north-border/10 rounded-xl pl-3 pr-7 py-1.5 text-xs text-north-text outline-none cursor-pointer hover:border-north-border/20 transition-colors disabled:opacity-50"
                    >
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                      <option value="filled">Filled</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-north-text-2 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
