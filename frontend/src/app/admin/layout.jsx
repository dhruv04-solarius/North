"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Users, Package, FolderTree, ShoppingCart, ShieldAlert, LifeBuoy, Newspaper } from "lucide-react";
import Header from "@/components/layout/Header";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const NAV = [
  { icon:LayoutDashboard, label:"Overview",   href:"/admin" },
  { icon:Users,           label:"Users",      href:"/admin/users" },
  { icon:Package,         label:"Products",   href:"/admin/products" },
  { icon:FolderTree,      label:"Categories", href:"/admin/categories" },
  { icon:ShoppingCart,    label:"Orders",     href:"/admin/orders" },
  { icon:LifeBuoy,        label:"Support",    href:"/admin/support" },
  { icon:Newspaper,       label:"Blog",       href:"/admin/blog" },
];

export default function AdminLayout({ children }) {
  const { user, isPending } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isPending) return;
    if (!user) { router.replace("/login"); return; }
    if (user.role !== "admin") { router.replace("/dashboard"); return; }
  }, [user, isPending, router]);

  if (isPending || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-north-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-7xl px-6 py-8 flex gap-8">
        <aside className="hidden md:flex flex-col w-52 flex-shrink-0">
          <div className="flex items-center gap-2 px-3 mb-4">
            <ShieldAlert className="w-4 h-4 text-accent" />
            <span className="text-xs font-semibold text-accent uppercase tracking-wide">Admin</span>
          </div>
          <nav className="space-y-0.5 sticky top-24">
            {NAV.map(({ icon:Icon, label, href }) => {
              const active = href === "/admin" ? pathname === href : (pathname === href || pathname.startsWith(`${href}/`));
              return (
                <Link key={href} href={href}
                  className={clsx(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors duration-150 group",
                    active ? "bg-accent/15 text-accent font-medium" : "text-north-text-2 hover:text-north-text hover:bg-north-border/[0.06]"
                  )}>
                  <Icon className={clsx("w-4 h-4 transition-colors", active ? "text-accent" : "group-hover:text-accent")} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="flex-1 min-w-0 animate-fadeIn">
          {children}
        </main>
      </div>
    </div>
  );
}
