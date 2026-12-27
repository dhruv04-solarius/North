"use client";
import { useEffect, useState } from "react";
import { Search, ShieldCheck, ShieldOff, Ban, CheckCircle2 } from "lucide-react";
import { fetchAdminUsers, updateAdminUserRole, toggleAdminUserVerified, toggleAdminUserSuspended } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const ROLES = ["buyer", "seller", "agency", "admin"];

export default function AdminUsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [q, setQ]             = useState("");
  const [role, setRole]       = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId]   = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchAdminUsers({ q: q || undefined, role: role || undefined, limit: 50 })
      .then(d => { setUsers(d.users || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [q, role]);

  async function handleRoleChange(id, newRole) {
    setBusyId(id);
    try {
      const updated = await updateAdminUserRole(id, newRole);
      setUsers(prev => prev.map(u => u.id === id ? updated : u));
    } catch (err) {
      alert(err.message || "Failed to update role.");
    }
    setBusyId(null);
  }

  async function handleVerifyToggle(u) {
    setBusyId(u.id);
    try {
      const updated = await toggleAdminUserVerified(u.id, !u.is_verified);
      setUsers(prev => prev.map(x => x.id === u.id ? updated : x));
    } catch {}
    setBusyId(null);
  }

  async function handleSuspendToggle(u) {
    setBusyId(u.id);
    try {
      const updated = await toggleAdminUserSuspended(u.id, !u.is_suspended);
      setUsers(prev => prev.map(x => x.id === u.id ? updated : x));
    } catch (err) {
      alert(err.message || "Failed to update user.");
    }
    setBusyId(null);
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-north-text">Users</h1>
        <p className="mt-1 text-sm text-north-text-2">{loading ? "Loading…" : `${total} user${total !== 1 ? "s" : ""}`}</p>
      </div>

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="flex items-center gap-2 bg-north-border/5 border border-north-border/10 rounded-xl px-3.5 py-2.5 text-sm flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-north-text-3 flex-shrink-0" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, username, email…"
            className="bg-transparent outline-none text-north-text placeholder:text-north-text-3 w-full" />
        </div>
        <select value={role} onChange={e => setRole(e.target.value)}
          className="rounded-xl px-3.5 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text outline-none">
          <option value="">All roles</option>
          {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 rounded-2xl bg-north-border/[0.04] animate-pulse" />)}</div>
      ) : users.length === 0 ? (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-10 text-center text-north-text-2 text-sm">No users found.</div>
      ) : (
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-north-border/[0.06] text-left text-xs text-north-text-3">
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-north-border/[0.04] last:border-0">
                  <td className="px-5 py-3.5">
                    <p className="text-north-text font-medium">{u.name}</p>
                    <p className="text-xs text-north-text-3">@{u.username} · {u.email}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <select value={u.role} disabled={busyId === u.id || u.id === me?.id}
                      onChange={e => handleRoleChange(u.id, e.target.value)}
                      className="rounded-lg px-2.5 py-1.5 text-xs bg-north-border/5 border border-north-border/10 text-north-text outline-none disabled:opacity-50 capitalize">
                      {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {u.is_verified && <span className="px-2 py-0.5 rounded-full bg-accent/15 text-accent text-[11px] font-medium">Verified</span>}
                      {u.is_suspended && <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-700 dark:text-red-400 text-[11px] font-medium">Suspended</span>}
                      {!u.is_verified && !u.is_suspended && <span className="text-xs text-north-text-3">—</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-north-text-2">
                    {new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => handleVerifyToggle(u)} disabled={busyId === u.id}
                        title={u.is_verified ? "Remove verification" : "Verify"}
                        className={clsx("p-2 rounded-lg border transition-colors disabled:opacity-50",
                          u.is_verified ? "bg-accent/10 border-accent/20 text-accent" : "bg-north-border/[0.04] border-north-border/10 text-north-text-2 hover:text-accent")}>
                        {u.is_verified ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldOff className="w-3.5 h-3.5" />}
                      </button>
                      {u.id !== me?.id && (
                        <button onClick={() => handleSuspendToggle(u)} disabled={busyId === u.id}
                          title={u.is_suspended ? "Unsuspend" : "Suspend"}
                          className={clsx("p-2 rounded-lg border transition-colors disabled:opacity-50",
                            u.is_suspended ? "bg-success/10 border-success/20 text-success" : "bg-north-border/[0.04] border-north-border/10 text-north-text-2 hover:text-red-400")}>
                          {u.is_suspended ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
