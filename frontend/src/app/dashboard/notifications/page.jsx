"use client";
import { useEffect, useState } from "react";
import { Bell, CheckCheck, Trash2, ShoppingBag, Star, Users, Megaphone, X } from "lucide-react";
import Link from "next/link";
import { fetchNotifications, markAllRead, markRead, deleteNotification } from "@/lib/api";
import clsx from "clsx";

const TYPE_CONFIG = {
  new_sale:     { icon: ShoppingBag, color: "text-success",    bg: "bg-success/15" },
  new_review:   { icon: Star,        color: "text-yellow-700 dark:text-yellow-400", bg: "bg-yellow-400/15" },
  new_follower: { icon: Users,       color: "text-accent",     bg: "bg-accent/15" },
  system:       { icon: Megaphone,   color: "text-orange-700 dark:text-orange-400", bg: "bg-orange-400/15" },
  product_update:{ icon: Bell,       color: "text-purple-700 dark:text-purple-400", bg: "bg-purple-400/15" },
};

export default function NotificationsPage() {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [unread, setUnread]     = useState(0);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const d = await fetchNotifications();
      setItems(d.notifications || []);
      setUnread(d.unreadCount || 0);
    } catch {}
    setLoading(false);
  }

  async function handleMarkAll() {
    try {
      await markAllRead();
      setItems(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnread(0);
    } catch {}
  }

  async function handleRead(id) {
    try {
      await markRead(id);
      setItems(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnread(prev => Math.max(0, prev - 1));
    } catch {}
  }

  async function handleDelete(id) {
    try {
      await deleteNotification(id);
      setItems(prev => prev.filter(n => n.id !== id));
    } catch {}
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-north-text flex items-center gap-2">
            Notifications
            {unread > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-accent text-white text-xs font-semibold">{unread}</span>
            )}
          </h1>
          <p className="mt-1 text-sm text-north-text-2">{items.length} notification{items.length !== 1 ? "s" : ""}</p>
        </div>
        {unread > 0 && (
          <button onClick={handleMarkAll}
            className="flex items-center gap-1.5 text-sm text-accent hover:text-accent-600 font-medium transition-colors">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-north-border/[0.04] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
            <Bell className="w-7 h-7 text-north-text-3" />
          </div>
          <h3 className="font-display font-semibold text-north-text">All caught up!</h3>
          <p className="text-sm text-north-text-2 mt-1">No notifications yet. We'll let you know when something happens.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(notif => {
            const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.system;
            const Icon = cfg.icon;
            return (
              <div key={notif.id}
                className={clsx(
                  "flex items-start gap-4 p-4 rounded-2xl border transition-colors group",
                  notif.is_read
                    ? "bg-north-surface-1 border-north-border/[0.06]"
                    : "bg-accent/[0.04] border-accent/[0.15]"
                )}>
                {/* Icon */}
                <div className={clsx("flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center mt-0.5", cfg.bg)}>
                  <Icon className={clsx("w-4 h-4", cfg.color)} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0" onClick={() => !notif.is_read && handleRead(notif.id)}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      {notif.link ? (
                        <Link href={notif.link} className="text-sm font-medium text-north-text hover:text-accent transition-colors">
                          {notif.title}
                        </Link>
                      ) : (
                        <p className="text-sm font-medium text-north-text">{notif.title}</p>
                      )}
                      {notif.body && <p className="text-xs text-north-text-2 mt-0.5">{notif.body}</p>}
                      <p className="text-xs text-north-text-3 mt-1">
                        {timeAgo(new Date(notif.created_at))}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      {!notif.is_read && (
                        <button onClick={() => handleRead(notif.id)}
                          className="p-1.5 rounded-lg hover:bg-north-border/10 text-north-text-2 hover:text-north-text transition-colors"
                          title="Mark as read">
                          <CheckCheck className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(notif.id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-north-text-2 hover:text-red-400 transition-colors"
                        title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Unread dot */}
                {!notif.is_read && (
                  <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-2" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - date) / 1000);
  if (seconds < 60)   return "just now";
  if (seconds < 3600) return `${Math.floor(seconds/60)}m ago`;
  if (seconds < 86400)return `${Math.floor(seconds/3600)}h ago`;
  return `${Math.floor(seconds/86400)}d ago`;
}
