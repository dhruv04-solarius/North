"use client";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, ShieldCheck } from "lucide-react";
import { fetchTicket, replyToTicket, updateTicketStatus } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const STATUSES = ["open", "in_progress", "resolved", "closed"];
const STATUS_STYLE = {
  open:        "bg-accent/15 text-accent",
  in_progress: "bg-yellow-400/15 text-yellow-700 dark:text-yellow-400",
  resolved:    "bg-success/15 text-success",
  closed:      "bg-slate-500/15 text-north-text-2",
};

export default function AdminTicketPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket]   = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft]     = useState("");
  const [sending, setSending] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const bottomRef = useRef(null);

  function load(silent = false) {
    fetchTicket(id)
      .then(d => { setTicket(d.ticket); setMessages(d.messages || []); if (!silent) setLoading(false); })
      .catch(() => { if (!silent) setLoading(false); });
  }

  useEffect(() => { load(); const i = setInterval(() => load(true), 8000); return () => clearInterval(i); }, [id]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true); setDraft("");
    try {
      const msg = await replyToTicket(id, body);
      setMessages(prev => [...prev, msg]);
      load(true);
    } catch { setDraft(body); }
    setSending(false);
  }

  async function handleStatusChange(status) {
    setStatusBusy(true);
    try {
      const updated = await updateTicketStatus(id, status);
      setTicket(updated);
    } catch {}
    setStatusBusy(false);
  }

  if (loading || !ticket) return <div className="h-64 rounded-2xl bg-north-border/[0.04] animate-pulse" />;

  return (
    <div>
      <Link href="/admin/support" className="flex items-center gap-1.5 text-xs text-north-text-2 hover:text-north-text mb-4 transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Support Tickets
      </Link>

      <div className="flex items-center justify-between gap-4 flex-wrap mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={clsx("px-2.5 py-1 rounded-full text-xs font-medium capitalize", STATUS_STYLE[ticket.status])}>{ticket.status.replace("_"," ")}</span>
          <span className="px-2.5 py-1 rounded-full bg-north-border/5 text-north-text-2 text-xs capitalize">{ticket.category}</span>
        </div>
        <select value={ticket.status} disabled={statusBusy} onChange={e => handleStatusChange(e.target.value)}
          className="rounded-xl px-3 py-2 text-sm bg-north-border/5 border border-north-border/10 text-north-text outline-none disabled:opacity-50">
          {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s.replace("_"," ")}</option>)}
        </select>
      </div>
      <h1 className="font-display text-2xl font-semibold text-north-text mb-1">{ticket.subject}</h1>
      <p className="text-xs text-north-text-3 mb-6">from {ticket.user_name} · @{ticket.user_username}</p>

      <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl flex flex-col h-[55vh]">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map(m => {
            const mine = m.sender_id === user?.id;
            return (
              <div key={m.id} className={clsx("flex", mine ? "justify-end" : "justify-start")}>
                <div className="max-w-[75%]">
                  {m.is_staff_reply && !mine && (
                    <p className="flex items-center gap-1 text-[11px] text-accent mb-1 px-1"><ShieldCheck className="w-3 h-3" /> Staff</p>
                  )}
                  <div className={clsx("px-3.5 py-2 rounded-2xl text-sm leading-relaxed break-words",
                    mine ? "bg-accent text-white rounded-br-md" : "bg-north-border/[0.06] text-north-text rounded-bl-md")}>
                    {m.body}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 p-3 border-t border-north-border/[0.06]">
          <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Reply as support…"
            className="flex-1 bg-north-border/5 border border-north-border/10 rounded-xl px-4 py-2.5 text-sm text-north-text placeholder:text-north-text-3 outline-none focus:border-accent/50 transition-colors" />
          <button type="submit" disabled={!draft.trim() || sending}
            className="w-10 h-10 flex-shrink-0 rounded-xl bg-accent hover:bg-accent-600 disabled:opacity-40 text-white flex items-center justify-center transition-colors">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
