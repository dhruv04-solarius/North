"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Menu, X, Search, LayoutDashboard, LogOut, User, ShoppingBag, Bell, MessageCircle, ShieldCheck, ShoppingCart } from "lucide-react";
import NorthLogo from "@/components/icons/NorthLogo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import clsx from "clsx";
import { useAuth } from "@/context/AuthContext";
import { signOut } from "@/lib/auth-client";
import { fetchNotifications, fetchUnreadMessages, fetchCartCount } from "@/lib/api";
import { onCartUpdated } from "@/lib/cartEvents";

const NAV_LINKS = [["Explore","/explore"],["Courses","/courses"],["Community","/community"],["Hire","/hire"],["Leaderboard","/leaderboard"]];

export default function Header() {
  const { user, isPending, refresh } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unread, setUnread] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const dropdownRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { setMenuOpen(false); setDropdownOpen(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") { setMenuOpen(false); setDropdownOpen(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const fn = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!user) return;
    const load = () => fetchNotifications().then(d => setUnread(d.unreadCount || 0)).catch(() => {});
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const load = () => fetchUnreadMessages().then(d => setUnreadMessages(d.unreadCount || 0)).catch(() => {});
    load();
    const interval = setInterval(load, 20000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!user) { setCartCount(0); return; }
    const load = () => fetchCartCount().then(d => setCartCount(d.count || 0)).catch(() => {});
    load();
    const interval = setInterval(load, 30000);
    const unsubscribe = onCartUpdated(load);
    return () => { clearInterval(interval); unsubscribe(); };
  }, [user]);

  async function handleSignOut() {
    try { await signOut(); } catch {}
    await refresh();
    router.push("/");
  }

  return (
    <header className={clsx(
      "sticky top-0 z-50 north-glass-nav transition-[background-color] duration-300",
      scrolled && "shadow-[0_1px_0_0_rgb(var(--north-border)/0.08)]"
    )}>
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 h-[76px] flex items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-2 flex-shrink-0">
          <span className="text-north-accent transition-transform duration-300 group-hover:scale-105">
            <NorthLogo className="w-6 h-6" />
          </span>
          <span className="font-display font-semibold text-lg tracking-tight text-north-text">North</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map(([label, href]) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link key={href} href={href}
                className={clsx(
                  "px-3.5 py-2 rounded-full text-sm transition-colors duration-200",
                  active ? "text-north-text bg-north-surface-2/80" : "text-north-text-2 hover:text-north-text hover:bg-north-surface-2/60"
                )}>
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button type="button" onClick={() => window.dispatchEvent(new Event("north:search"))} aria-label="Search (Ctrl+K)" title="Search (Ctrl+K)"
            className="w-9 h-9 flex items-center justify-center rounded-full text-north-text-2 hover:text-north-text hover:bg-north-surface-2/60">
            <Search className="w-[19px] h-[19px]" strokeWidth={1.8} />
          </button>
          {isPending ? (
            <div className="w-8 h-8 rounded-full bg-north-surface-2 animate-pulse" />
          ) : user ? (
            <>
              <IconLink href="/cart" icon={ShoppingCart} badge={cartCount > 0 ? (cartCount > 9 ? "9+" : cartCount) : null} />
              <span className="hidden sm:block"><IconLink href="/dashboard/messages" icon={MessageCircle} dot={unreadMessages > 0} /></span>
              <IconLink href="/dashboard/notifications" icon={Bell} dot={unread > 0} />
              <ThemeToggle className="hidden sm:flex mx-1" />
              <div className="relative" ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(v => !v)}
                  className="flex items-center gap-1.5 pl-1 pr-1.5 py-1 rounded-full hover:bg-north-surface-2/60 transition-colors duration-200">
                  <div className="w-8 h-8 rounded-full bg-north-surface-2 border border-north-border/20 flex items-center justify-center text-north-text font-semibold text-sm select-none shadow-sm overflow-hidden">
                    {user.image
                      ? <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                      : user.name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <ChevronDown className={clsx("w-3.5 h-3.5 text-north-text-3 transition-transform duration-200", dropdownOpen && "rotate-180")} strokeWidth={2} />
                </button>
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: -4 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 mt-2 dark w-60 text-north-text bg-north-surface-1 border border-north-border/10 rounded-[20px] shadow-[var(--north-shadow-lg)] overflow-hidden origin-top-right"
                    >
                      <div className="px-4 py-3 border-b border-north-border/8">
                        <p className="text-sm font-medium text-north-text truncate">{user.name}</p>
                        <p className="text-xs text-north-text-3 truncate">{user.email}</p>
                      </div>
                      <div className="p-1.5">
                        <DItem icon={LayoutDashboard} href="/dashboard"   onClick={() => setDropdownOpen(false)}>Dashboard</DItem>
                        <DItem icon={ShoppingCart}    href="/cart"        onClick={() => setDropdownOpen(false)}>Cart</DItem>
                        <DItem icon={ShoppingBag}     href="/dashboard/orders"   onClick={() => setDropdownOpen(false)}>Orders</DItem>
                        <DItem icon={MessageCircle}   href="/dashboard/messages" onClick={() => setDropdownOpen(false)}>Messages</DItem>
                        <DItem icon={User}            href="/profile"      onClick={() => setDropdownOpen(false)}>Profile</DItem>
                        {user.role === "admin" && (
                          <DItem icon={ShieldCheck}   href="/admin" onClick={() => setDropdownOpen(false)}>Admin Panel</DItem>
                        )}
                        <div className="my-1 border-t border-north-border/8" />
                        <DItem icon={LogOut} onClick={handleSignOut} danger>Sign out</DItem>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <ThemeToggle className="hidden sm:flex mr-1" />
              <Link href="/login" className="text-sm font-medium px-4 py-2 rounded-full text-north-text-2 hover:text-north-text hover:bg-north-surface-2/60 transition-colors duration-200">Log in</Link>
              <Link href="/register" className="text-sm font-medium px-4 py-2 rounded-full bg-north-accent hover:brightness-105 text-white shadow-[var(--north-shadow-sm)] transition-all duration-200 hover:-translate-y-px">Sign up</Link>
            </>
          )}
          <button type="button" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full text-north-text">
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="lg:hidden border-t border-north-border/10 bg-north-bg px-5 py-3 max-h-[calc(100dvh-76px)] overflow-y-auto">
          {[...NAV_LINKS, ...(user ? [["Messages","/dashboard/messages"],["Notifications","/dashboard/notifications"]] : [])].map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)}
              className={clsx("block py-3 font-display text-xl border-b border-north-border/8", pathname.startsWith(href) ? "text-north-accent" : "text-north-text")}>{label}</Link>
          ))}
          <ThemeToggle className="sm:hidden w-fit mt-4" />
        </nav>
      )}
    </header>
  );
}

function IconLink({ href, icon: Icon, badge, dot }) {
  return (
    <Link href={href} className="relative w-9 h-9 flex items-center justify-center rounded-full text-north-text-2 hover:text-north-text hover:bg-north-surface-2/60 transition-colors duration-200">
      <Icon className="w-[19px] h-[19px]" strokeWidth={1.8} />
      {badge != null && (
        <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-north-accent text-white text-[9px] font-semibold flex items-center justify-center">{badge}</span>
      )}
      {dot && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-north-accent rounded-full" />}
    </Link>
  );
}

function DItem({ icon: Icon, href, onClick, children, danger }) {
  const cls = clsx(
    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm w-full text-left transition-colors duration-150",
    danger ? "text-north-error hover:bg-north-error/10" : "text-north-text-2 hover:bg-north-surface-2/70 hover:text-north-text"
  );
  return href
    ? <Link href={href} className={cls} onClick={onClick}><Icon className="w-4 h-4 opacity-70" strokeWidth={1.8}/>{children}</Link>
    : <button onClick={onClick} className={cls}><Icon className="w-4 h-4 opacity-70" strokeWidth={1.8}/>{children}</button>;
}
