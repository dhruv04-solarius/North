"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Briefcase, Clock, IndianRupee, Users, ShieldCheck, ArrowLeft, MessageCircle, CheckCircle2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import { fetchJob, applyToJob, startConversation } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const BUDGET_LABEL = {
  fixed:    (min, max) => min && max ? `₹${Number(min).toLocaleString()} – ₹${Number(max).toLocaleString()}` : "Fixed price — details in description",
  hourly:   (min, max) => min && max ? `₹${Number(min)} – ₹${Number(max)}/hr` : "Hourly — details in description",
  unpaid:   () => "Unpaid",
  revshare: () => "Revenue share",
};

const STATUS_BADGE = {
  open:   "bg-success/15 text-success",
  closed: "bg-slate-500/15 text-north-text-2",
  filled: "bg-accent/15 text-accent",
};

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [job, setJob]           = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [applying, setApplying] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [portfolioLink, setPortfolioLink] = useState("");
  const [applyErr, setApplyErr] = useState("");

  useEffect(() => {
    if (!id) return;
    fetchJob(id)
      .then(d => { setJob(d.job); setHasApplied(d.hasApplied); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [id]);

  async function handleApply(e) {
    e.preventDefault();
    if (!coverLetter.trim()) { setApplyErr("A short cover letter is required."); return; }
    setApplying(true); setApplyErr("");
    try {
      await applyToJob(id, { coverLetter, portfolioLink });
      setHasApplied(true);
      setShowForm(false);
    } catch (err) {
      setApplyErr(err.message || "Something went wrong.");
    }
    setApplying(false);
  }

  async function handleMessage() {
    if (!user) { window.location.href = "/login"; return; }
    if (messaging) return;
    setMessaging(true);
    try {
      const d = await startConversation({ recipientId: job.posted_by });
      router.push(`/dashboard/messages/${d.conversationId}`);
    } catch {
      setMessaging(false);
    }
  }

  if (loading) return <PageSkeleton />;
  if (notFound || !job) {
    return (
      <div className="min-h-screen bg-north-bg flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <p className="text-north-text-2 mb-4">Listing not found.</p>
          <Link href="/hire" className="text-accent hover:text-accent-600 text-sm">Back to Hire</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isOwner = user?.id === job.poster_id;
  const budgetLabel = (BUDGET_LABEL[job.budget_type] || BUDGET_LABEL.fixed)(job.budget_min, job.budget_max);

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/hire" className="flex items-center gap-1.5 text-xs text-north-text-2 hover:text-north-text mb-6 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Hire
        </Link>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium">{job.role_needed}</span>
          <span className={clsx("px-2.5 py-1 rounded-full text-xs font-medium capitalize", STATUS_BADGE[job.status])}>{job.status}</span>
          <span className="px-2.5 py-1 rounded-full bg-north-border/5 text-north-text-2 text-xs capitalize">{job.listing_type}</span>
        </div>

        <h1 className="font-display text-3xl font-bold text-north-text mb-6 leading-tight">{job.title}</h1>

        {/* Poster card */}
        <Link href={`/u/${job.poster_username}`} className="flex items-center gap-3 mb-8 group w-fit">
          <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/20 flex items-center justify-center text-accent font-semibold text-sm overflow-hidden flex-shrink-0">
            {job.poster_avatar
              ? <img src={job.poster_avatar} alt={job.poster_name} className="w-full h-full object-cover" />
              : job.poster_name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-medium text-north-text group-hover:text-accent transition-colors">{job.poster_name}</p>
              {job.poster_verified && <ShieldCheck className="w-3.5 h-3.5 text-accent" />}
            </div>
            <p className="text-xs text-north-text-3">@{job.poster_username}</p>
          </div>
        </Link>

        {/* Meta grid */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-4">
            <IndianRupee className="w-4 h-4 text-accent mb-2" />
            <p className="text-sm font-medium text-north-text">{budgetLabel}</p>
            <p className="text-xs text-north-text-3 mt-0.5">Budget</p>
          </div>
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-4">
            <Clock className="w-4 h-4 text-accent mb-2" />
            <p className="text-sm font-medium text-north-text">{job.timeline || "Flexible"}</p>
            <p className="text-xs text-north-text-3 mt-0.5">Timeline</p>
          </div>
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-4">
            <Users className="w-4 h-4 text-accent mb-2" />
            <p className="text-sm font-medium text-north-text">{job.applicant_count}</p>
            <p className="text-xs text-north-text-3 mt-0.5">Applicants</p>
          </div>
        </div>

        {/* Skills */}
        {job.skills?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {job.skills.map(s => (
              <span key={s} className="px-3 py-1 rounded-full bg-north-border/5 text-north-text-2 text-xs">{s}</span>
            ))}
          </div>
        )}

        {/* Description */}
        <div className="mb-10">
          <h2 className="font-display font-semibold text-north-text mb-3">About this listing</h2>
          <p className="text-north-text-2 text-sm leading-relaxed whitespace-pre-line">{job.description}</p>
        </div>

        {/* Action area */}
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
          {isOwner ? (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <p className="text-sm text-north-text-2">This is your listing.</p>
              <Link href={`/dashboard/jobs/${job.id}/applicants`}
                className="px-4 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
                View Applicants ({job.applicant_count})
              </Link>
            </div>
          ) : hasApplied ? (
            <div className="flex items-center gap-2 text-success text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" /> You've applied to this listing.
            </div>
          ) : job.status !== "open" ? (
            <p className="text-sm text-north-text-2">This listing is no longer accepting applications.</p>
          ) : showForm ? (
            <form onSubmit={handleApply} className="space-y-4">
              {applyErr && <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{applyErr}</div>}
              <div>
                <label className="block text-sm font-medium text-north-text mb-1.5">Cover letter</label>
                <textarea rows={4} placeholder="Why are you a good fit? Link relevant work…"
                  value={coverLetter} onChange={e => setCoverLetter(e.target.value)}
                  className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-north-text mb-1.5">Portfolio link (optional)</label>
                <input type="url" placeholder="https://…" value={portfolioLink} onChange={e => setPortfolioLink(e.target.value)}
                  className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors" />
              </div>
              <div className="flex gap-3">
                <Button type="submit" isLoading={applying} className="flex-1">Submit Application</Button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl border border-north-border/10 text-sm text-north-text-2 hover:bg-north-border/[0.06] transition-colors">Cancel</button>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <button onClick={handleMessage} disabled={messaging}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-sm font-medium text-north-text hover:text-north-text transition-colors disabled:opacity-50">
                <MessageCircle className="w-4 h-4" /> {messaging ? "Opening…" : "Message"}
              </button>
              <button
                onClick={() => user ? setShowForm(true) : (window.location.href = "/login")}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
                <Briefcase className="w-4 h-4" /> Apply Now
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-3xl px-6 py-10 animate-pulse">
        <div className="h-4 w-24 bg-north-border/[0.06] rounded mb-6" />
        <div className="h-9 w-3/4 bg-north-border/[0.06] rounded mb-6" />
        <div className="h-10 w-40 bg-north-border/[0.06] rounded-full mb-8" />
        <div className="grid grid-cols-3 gap-4 mb-8">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 bg-north-border/[0.04] rounded-2xl" />)}
        </div>
        <div className="h-32 bg-north-border/[0.04] rounded-2xl" />
      </div>
      <Footer />
    </div>
  );
}
