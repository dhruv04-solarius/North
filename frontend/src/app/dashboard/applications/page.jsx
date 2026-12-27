"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, ExternalLink } from "lucide-react";
import { fetchMyApplications } from "@/lib/api";
import clsx from "clsx";

const STATUS_STYLE = {
  pending:  "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400",
  accepted: "bg-success/15 text-success",
  rejected: "bg-red-400/15 text-red-700 dark:text-red-400",
};

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyApplications()
      .then(d => { setApplications(d.applications || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-north-text">My Applications</h1>
        <p className="mt-1 text-sm text-north-text-2">Listings you've applied to, and their status.</p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <FileText className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No applications yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs mb-5">Browse open listings and apply to get started.</p>
          <Link href="/hire" className="px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
            Browse Hire
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map(a => (
            <div key={a.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-north-border/5 text-north-text-2 text-[11px] capitalize">{a.listing_type}</span>
                    <span className={clsx("px-2 py-0.5 rounded-full text-[11px] font-medium capitalize", STATUS_STYLE[a.status])}>{a.status}</span>
                    {a.job_status !== "open" && (
                      <span className="px-2 py-0.5 rounded-full bg-north-border/5 text-north-text-3 text-[11px] capitalize">Listing {a.job_status}</span>
                    )}
                  </div>
                  <Link href={`/hire/${a.job_id}`} className="font-medium text-north-text hover:text-accent transition-colors flex items-center gap-1.5">
                    {a.job_title} <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </Link>
                  <p className="text-xs text-north-text-3 mt-0.5">Posted by {a.poster_name} · Applied {new Date(a.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
