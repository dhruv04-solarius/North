"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, ShieldCheck, Package } from "lucide-react";
import { fetchThread, sendMessage as sendMessageApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

export default function ThreadPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [notFound, setNotFound]         = useState(false);
  const [draft, setDraft]               = useState("");
  const [sending, setSending]           = useState(false);
  const bottomRef = useRef(null);
  const firstLoad = useRef(true);

  const load = useCallback(async (silent = false) => {
    try {
      const d = await fetchThread(id);
      setConversation(d.conversation);
      setMessages(d.messages || []);
    } catch {
      if (!silent) setNotFound(true);
    }
    if (!silent) setLoading(false);
  }, [id]);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    firstLoad.current = true;
    load();
    const interval = setInterval(() => load(true), 5000);
    return () => clearInterval(interval);
  }, [id, load]);

  useEffect(() => {
    if (!messages.length) return;
    bottomRef.current?.scrollIntoView({ behavior: firstLoad.current ? "auto" : "smooth" });
    firstLoad.current = false;
  }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setDraft("");
    try {
      const d = await sendMessageApi(id, body);
      setMessages(prev => [...prev, d.message]);
    } catch {
      setDraft(body); // restore on failure
    }
    setSending(false);
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound || !conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
        <p className="text-sm text-north-text-2">Conversation not found.</p>
        <Link href="/dashboard/messages" className="mt-3 text-sm text-accent hover:text-accent-600">Back to messages</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Thread header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-north-border/[0.06] flex-shrink-0">
        <button onClick={() => router.push("/dashboard/messages")} className="sm:hidden p-1.5 -ml-1.5 rounded-lg hover:bg-north-border/[0.06] text-north-text-2">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <Link href={`/u/${conversation.other_username}`} className="flex items-center gap-3 min-w-0 group">
          <div className="w-9 h-9 rounded-full bg-accent/20 border border-accent/20 flex items-center justify-center text-accent font-semibold text-sm flex-shrink-0 overflow-hidden">
            {conversation.other_avatar
              ? <img src={conversation.other_avatar} alt={conversation.other_name} className="w-full h-full object-cover" />
              : conversation.other_name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-north-text group-hover:text-accent transition-colors truncate">{conversation.other_name}</p>
            <p className="text-xs text-north-text-3 truncate">@{conversation.other_username}</p>
          </div>
        </Link>
        {conversation.other_role === "seller" && (
          <span className="ml-auto flex items-center gap-1 text-[11px] text-accent bg-accent/10 px-2 py-1 rounded-full flex-shrink-0">
            <ShieldCheck className="w-3 h-3" /> Seller
          </span>
        )}
      </div>

      {/* Product context strip */}
      {conversation.product_title && (
        <Link href={`/products/${conversation.product_slug}`}
          className="flex items-center gap-2 px-4 py-2 border-b border-north-border/[0.06] bg-north-border/[0.02] text-xs text-north-text-2 hover:text-accent transition-colors flex-shrink-0">
          <Package className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">Re: {conversation.product_title}</span>
        </Link>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 ? (
          <p className="text-center text-sm text-north-text-3 mt-8">
            This is the start of your conversation with {conversation.other_name}.
          </p>
        ) : (
          messages.map((m, i) => {
            const mine = m.sender_id === user?.id;
            const showTime = i === 0 || new Date(m.created_at) - new Date(messages[i - 1].created_at) > 5 * 60 * 1000;
            return (
              <div key={m.id}>
                {showTime && (
                  <p className="text-center text-[11px] text-north-text-3 my-3">
                    {new Date(m.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                  </p>
                )}
                <div className={clsx("flex", mine ? "justify-end" : "justify-start")}>
                  <div className={clsx(
                    "max-w-[75%] px-3.5 py-2 rounded-2xl text-sm leading-relaxed break-words",
                    mine
                      ? "bg-accent text-white rounded-br-md"
                      : "bg-north-border/[0.06] text-north-text rounded-bl-md"
                  )}>
                    {m.body}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handleSend} className="flex items-center gap-2 p-3 border-t border-north-border/[0.06] flex-shrink-0">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message…"
          maxLength={2000}
          className="flex-1 bg-north-border/5 border border-north-border/10 rounded-xl px-4 py-2.5 text-sm text-north-text placeholder:text-north-text-3 outline-none focus:border-accent/50 transition-colors"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="w-10 h-10 flex-shrink-0 rounded-xl bg-accent hover:bg-accent-600 disabled:opacity-40 disabled:hover:bg-accent text-white flex items-center justify-center transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
