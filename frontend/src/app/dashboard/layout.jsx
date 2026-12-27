"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Package, ShoppingCart, Download,
  Heart, Bell, Settings, Users, BarChart3, TrendingUp, GraduationCap, MessageCircle, Briefcase, FileText, Tag, Boxes, LifeBuoy,
} from "lucide-react";
import Header from "@/components/layout/Header";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

const NAV = [
  { icon:LayoutDashboard, label:"Overview",         href:"/dashboard" },
  { icon:TrendingUp,      label:"Seller Dashboard", href:"/dashboard/seller" },
  { icon:Package,         label:"My Products",      href:"/dashboard/products" },
  { icon:Boxes,           label:"Bundles",          href:"/dashboard/bundles" },
  { icon:Tag,             label:"Coupons",          href:"/dashboard/coupons" },
  { icon:GraduationCap,   label:"My Courses",       href:"/dashboard/courses" },
  { icon:ShoppingCart,    label:"Orders",           href:"/dashboard/orders" },
  { icon:MessageCircle,   label:"Messages",         href:"/dashboard/messages" },
  { icon:Download,        label:"Downloads",        href:"/dashboard/downloads" },
  { icon:Heart,           label:"Wishlist",         href:"/dashboard/wishlist" },
  { icon:Briefcase,       label:"My Job Posts",     href:"/dashboard/jobs" },
  { icon:FileText,        label:"Applications",     href:"/dashboard/applications" },
  { icon:BarChart3,       label:"Analytics",        href:"/dashboard/analytics" },
  { icon:Users,           label:"Followers",        href:"/dashboard/followers" },
  { icon:Bell,            label:"Notifications",    href:"/dashboard/notifications" },
  { icon:LifeBuoy,        label:"Support",          href:"/dashboard/support" },
  { icon:Settings,        label:"Settings",         href:"/dashboard/settings" },
];

export default function DashboardLayout({ children }) {
  const { user, isPending } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isPending && !user) router.replace("/login");
  }, [user, isPending, router]);

  if (isPending || !user) {
    return (
      <div className="min-h-screen bg-north-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin"/>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-8 flex flex-col md:flex-row gap-6 md:gap-8">
        <aside className="md:w-56 flex-shrink-0 min-w-0">
          <nav aria-label="Dashboard" className="card !rounded-3xl p-2 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible md:sticky md:top-24">
            {NAV.map(({ icon:Icon, label, href }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link key={href} href={href}
                  className={clsx(
                    "shrink-0 whitespace-nowrap flex items-center gap-3 px-4 py-2.5 rounded-full text-sm transition-colors duration-150 group",
                    active
                      ? "bg-north-text text-north-bg font-medium"
                      : "text-north-text-2 hover:text-north-text hover:bg-north-border/[0.06]"
                  )}>
                  <Icon className={clsx("w-4 h-4 transition-colors", !active && "group-hover:text-north-accent")}/>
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
