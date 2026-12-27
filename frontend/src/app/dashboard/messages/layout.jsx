"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { MessageCircle, Search } from "lucide-react";
import { fetchConversations } from "@/lib/api";
import clsx from "clsx";

export default function MessagesLayout({ children }) {
  const params = useParams();
  const activeId = params?.id;

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await fetchConversations();
      setConversations(d.conversations || []);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [load]);

  const filtered = conversations.filter(c =>
    !q.trim() || c.other_name?.toLowerCase().includes(q.toLowerCase()) || c.other_username?.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-north-text">Messages</h1>
        <p className="mt-1 text-sm text-north-text-2">Talk directly with buyers and sellers.</p>
      </div>

      <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden flex h-[calc(100vh-16rem)] min-h-[420px]">
        {/* Conversation list — full width on mobile until a thread is opened */}
        <div className={clsx(
          "w-full sm:w-[300px] flex-shrink-0 border-r border-north-border/[0.06] flex-col",
          activeId ? "hidden sm:flex" : "flex"
        )}>
          <div className="p-3 border-b border-north-border/[0.06]">
            <div className="flex items-center gap-2 bg-north-border/5 border border-north-border/10 rounded-xl px-3 py-2 text-sm">
              <Search className="w-3.5 h-3.5 text-north-text-3 flex-shrink-0" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search conversations…"
                className="bg-transparent outline-none text-north-text placeholder:text-north-text-3 w-full text-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-3 space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-xl bg-north-border/[0.04] animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center text-center px-6 py-12">
                <div className="w-12 h-12 rounded-2xl bg-north-border/5 flex items-center justify-center mb-3">
                  <MessageCircle className="w-6 h-6 text-north-text-3" />
                </div>
                <p className="text-sm text-north-text-2">No conversations yet.</p>
              </div>
            ) : (
              <ul>
                {filtered.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/dashboard/messages/${c.id}`}
                      className={clsx(
                        "flex items-start gap-3 px-4 py-3 border-b border-north-border/[0.04] transition-colors",
                        activeId === c.id ? "bg-accent/[0.08]" : "hover:bg-north-border/[0.04]"
                      )}
                    >
                      <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/20 flex items-center justify-center text-accent font-semibold text-sm flex-shrink-0 overflow-hidden">
                        {c.other_avatar
                          ? <img src={c.other_avatar} alt={c.other_name} className="w-full h-full object-cover" />
                          : c.other_name?.[0]?.toUpperCase() ?? "?"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className={clsx("text-sm truncate", c.unread_count > 0 ? "font-semibold text-north-text" : "font-medium text-north-text")}>
                            {c.other_name}
                          </p>
                          {c.last_message_at && (
                            <span className="text-[10px] text-north-text-3 flex-shrink-0">{timeAgo(new Date(c.last_message_at))}</span>
                          )}
                        </div>
                        {c.product_title && (
                          <p className="text-[11px] text-accent/80 truncate">Re: {c.product_title}</p>
                        )}
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <p className={clsx("text-xs truncate", c.unread_count > 0 ? "text-north-text" : "text-north-text-3")}>
                            {c.last_message || "Say hello 👋"}
                          </p>
                          {c.unread_count > 0 && (
                            <span className="flex-shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[10px] font-semibold flex items-center justify-center">
                              {c.unread_count > 9 ? "9+" : c.unread_count}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Thread pane — takes over on mobile once a conversation is open */}
        <div className={clsx("flex-1 min-w-0 flex-col", activeId ? "flex" : "hidden sm:flex")}>
          {children}
        </div>
      </div>
    </div>
  );
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - date) / 1000);
  if (seconds < 60) return "now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}
