"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { fetchAllTickets } from "@/lib/api";
import clsx from "clsx";

const STATUSES = ["open", "in_progress", "resolved", "closed"];
const STATUS_STYLE = {
  open:        "bg-accent/15 text-accent",
  in_progress: "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400",
  resolved:    "bg-success/15 text-success",
  closed:      "bg-slate-500/15 text-north-text-2",
};

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState([]);
  const [total, setTotal]     = useState(0);
  const [status, setStatus]   = useState("");
  const [q, setQ]             = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchAllTickets({ status: status || undefined, q: q || undefined, limit: 50 })
      .then(d => { setTickets(d.tickets || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [status, q]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-north-text">Support Tickets</h1>
        <p className="mt-1 text-sm text-north-text-2">{loading ? "Loading…" : `${total} ticket${total !== 1 ? "s" : ""}`}</p>
      </div>

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="flex items-center gap-2 bg-north-border/5 border border-north-border/10 rounded-xl px-3.5 py-2.5 text-sm flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-north-text-3 flex-shrink-0" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search subject…"
            className="bg-transparent outline-none text-north-text placeholder:text-north-text-3 w-full" />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="rounded-xl px-3.5 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text outline-none">
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s.replace("_"," ")}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : tickets.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-10 text-center text-north-text-2 text-sm">No tickets found.</div>
      ) : (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-north-border/[0.06] text-left text-xs text-north-text-3">
                <th className="px-5 py-3 font-medium">Subject</th>
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(t => (
                <tr key={t.id} className="border-b border-north-border/[0.04] last:border-0 hover:bg-north-border/[0.02]">
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/support/${t.id}`} className="text-north-text font-medium hover:text-accent transition-colors">{t.subject}</Link>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-north-text-2">{t.user_name}<br/>@{t.user_username}</td>
                  <td className="px-5 py-3.5"><span className="px-2 py-0.5 rounded-full bg-north-border/5 text-north-text-2 text-[11px] capitalize">{t.category}</span></td>
                  <td className="px-5 py-3.5"><span className={clsx("px-2 py-0.5 rounded-full text-[11px] font-medium capitalize", STATUS_STYLE[t.status])}>{t.status.replace("_"," ")}</span></td>
                  <td className="px-5 py-3.5 text-xs text-north-text-2">{new Date(t.updated_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
