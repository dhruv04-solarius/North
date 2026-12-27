"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LifeBuoy, Plus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { fetchMyTickets, createTicket } from "@/lib/api";
import { useRouter } from "next/navigation";
import clsx from "clsx";

const CATEGORIES = [
  ["billing", "Billing"], ["technical", "Technical"], ["account", "Account"], ["product", "Product"], ["other", "Other"],
];

const STATUS_STYLE = {
  open:        "bg-accent/15 text-accent",
  in_progress: "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400",
  resolved:    "bg-success/15 text-success",
  closed:      "bg-slate-500/15 text-north-text-2",
};

export default function SupportPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "other", body: "" });
  const [creating, setCreating] = useState(false);
  const [formErr, setFormErr] = useState("");

  useEffect(() => {
    fetchMyTickets().then(d => { setTickets(d.tickets || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true); setFormErr("");
    try {
      const ticket = await createTicket(form);
      router.push(`/dashboard/support/${ticket.id}`);
    } catch (err) {
      setFormErr(err.message || "Something went wrong.");
      setCreating(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text">Support</h1>
          <p className="mt-1 text-sm text-north-text-2">Get help with billing, technical issues, or your account.</p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {showForm ? "Cancel" : "New Ticket"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6 mb-6 space-y-4">
          {formErr && <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{formErr}</div>}
          <Input id="subject" label="Subject" placeholder="Short summary of your issue"
            value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
          <div>
            <label className="block text-sm font-medium text-north-text-2 mb-1.5">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(([v, l]) => (
                <button key={v} type="button" onClick={() => setForm(f => ({ ...f, category: v }))}
                  className={clsx("px-3.5 py-1.5 rounded-xl text-sm font-medium border transition-colors",
                    form.category === v ? "border-accent bg-accent/10 text-accent" : "border-north-border/10 bg-north-border/[0.03] text-north-text-2 hover:bg-north-border/[0.06]")}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-north-text-2 mb-1.5">Describe the issue</label>
            <textarea rows={5} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
              placeholder="Tell us what's going on — the more detail, the faster we can help."
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none" />
          </div>
          <Button type="submit" isLoading={creating} className="w-full">Submit Ticket</Button>
        </form>
      )}

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : tickets.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <LifeBuoy className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">No tickets yet</h3>
          <p className="text-sm text-north-text-2 mt-1 max-w-xs">Ran into a problem? Open a ticket and we'll help you sort it out.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {tickets.map(t => (
            <Link key={t.id} href={`/dashboard/support/${t.id}`}
              className="block bg-north-surface-1 border border-north-border/[0.06] hover:border-accent/30 rounded-2xl p-4 transition-colors">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={clsx("px-2 py-0.5 rounded-full text-[11px] font-medium capitalize", STATUS_STYLE[t.status])}>{t.status.replace("_"," ")}</span>
                    <span className="px-2 py-0.5 rounded-full bg-north-border/5 text-north-text-2 text-[11px] capitalize">{t.category}</span>
                  </div>
                  <p className="text-sm font-medium text-north-text truncate">{t.subject}</p>
                  {t.last_message && <p className="text-xs text-north-text-3 truncate mt-0.5">{t.last_message}</p>}
                </div>
                <span className="text-xs text-north-text-3 flex-shrink-0">
                  {new Date(t.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
