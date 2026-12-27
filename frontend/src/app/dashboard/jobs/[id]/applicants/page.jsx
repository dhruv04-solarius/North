"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, MessageCircle, Check, X, ExternalLink, Users } from "lucide-react";
import { fetchApplicants, updateApplicationStatus, startConversation } from "@/lib/api";
import clsx from "clsx";

const STATUS_STYLE = {
  pending:  "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400",
  accepted: "bg-success/15 text-success",
  rejected: "bg-red-400/15 text-red-700 dark:text-red-400",
};

export default function ApplicantsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob]             = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [notFound, setNotFound]   = useState(false);
  const [busyId, setBusyId]       = useState(null);
  const [messagingId, setMessagingId] = useState(null);

  useEffect(() => {
    if (!id) return;
    fetchApplicants(id)
      .then(d => { setJob(d.job); setApplicants(d.applicants || []); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [id]);

  async function handleStatus(applicationId, status) {
    setBusyId(applicationId);
    try {
      await updateApplicationStatus(id, applicationId, status);
      setApplicants(prev => prev.map(a => a.id === applicationId ? { ...a, status } : a));
    } catch {}
    setBusyId(null);
  }

  async function handleMessage(applicantId) {
    if (messagingId) return;
    setMessagingId(applicantId);
    try {
      const d = await startConversation({ recipientId: applicantId });
      router.push(`/dashboard/messages/${d.conversationId}`);
    } catch {
      setMessagingId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-10 text-center">
        <p className="text-north-text-2">You don't have access to this listing's applicants.</p>
      </div>
    );
  }

  return (
    <div>
      <Link href="/dashboard/jobs" className="flex items-center gap-1.5 text-xs text-north-text-2 hover:text-north-text mb-4 transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> My Job Posts
      </Link>

      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-north-text">{job.title}</h1>
        <p className="mt-1 text-sm text-north-text-2">{applicants.length} applicant{applicants.length !== 1 ? "s" : ""}</p>
      </div>

      {applicants.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Users className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No applicants yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Share your listing to start getting applications.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applicants.map(a => (
            <div key={a.id} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                <Link href={`/u/${a.applicant_username}`} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/20 flex items-center justify-center text-accent font-semibold text-sm overflow-hidden flex-shrink-0">
                    {a.applicant_avatar
                      ? <img src={a.applicant_avatar} alt={a.applicant_name} className="w-full h-full object-cover" />
                      : a.applicant_name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-north-text group-hover:text-accent transition-colors">{a.applicant_name}</p>
                      {a.applicant_verified && <ShieldCheck className="w-3.5 h-3.5 text-accent" />}
                    </div>
                    <p className="text-xs text-north-text-3">@{a.applicant_username}</p>
                  </div>
                </Link>
                <span className={clsx("px-2.5 py-1 rounded-full text-xs font-medium capitalize", STATUS_STYLE[a.status])}>{a.status}</span>
              </div>

              <p className="text-sm text-north-text-2 leading-relaxed mb-3">{a.cover_letter}</p>

              {a.portfolio_link && (
                <a href={a.portfolio_link} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-accent hover:text-accent-600 mb-4 transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" /> View portfolio
                </a>
              )}

              <div className="flex items-center gap-2 pt-3 border-t border-north-border/[0.06] flex-wrap">
                <button onClick={() => handleMessage(a.applicant_id)} disabled={messagingId === a.applicant_id}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-xs font-medium text-north-text transition-colors disabled:opacity-50">
                  <MessageCircle className="w-3.5 h-3.5" /> Message
                </button>
                {a.status !== "accepted" && (
                  <button onClick={() => handleStatus(a.id, "accepted")} disabled={busyId === a.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-success/10 hover:bg-success/20 border border-success/20 text-xs font-medium text-success transition-colors disabled:opacity-50">
                    <Check className="w-3.5 h-3.5" /> Accept
                  </button>
                )}
                {a.status !== "rejected" && (
                  <button onClick={() => handleStatus(a.id, "rejected")} disabled={busyId === a.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-xs font-medium text-red-700 dark:text-red-400 transition-colors disabled:opacity-50">
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
