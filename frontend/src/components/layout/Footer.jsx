import Link from "next/link";
import { Twitter, Instagram, Youtube } from "lucide-react";
import NorthLogo from "@/components/icons/NorthLogo";

const LINKS = {
  Explore:  [["All Assets","/explore"],["Courses","/courses"],["Hire","/hire"],["Leaderboard","/leaderboard"]],
  Resources:[["Become a Seller","/register"],["Pricing","/pricing"],["Blog","/blog"]],
  Community:[["Community","/community"],["Support","/dashboard/support"]],
  Company:  [["About","/about"],["Terms","/terms"],["Privacy","/privacy"]],
};

const SOCIALS = [
  { icon: Twitter,   label: "X (Twitter)", href: "#" },
  { icon: Instagram, label: "Instagram",   href: "#" },
  { icon: Youtube,   label: "YouTube",     href: "#" },
];

export default function Footer() {
  return (
    <footer className="border-t border-north-border/8 bg-north-bg">
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 py-14">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10 mb-10">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-2.5">
              <NorthLogo className="w-5 h-5 text-north-accent"/>
              <span className="font-display font-semibold text-north-text">North</span>
            </Link>
            <p className="text-xs text-north-text-3">Your direction in video editing.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-12 gap-y-8">
            {Object.entries(LINKS).map(([group, links]) => (
              <div key={group}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-north-text-3 mb-3">{group}</p>
                <ul className="space-y-2">
                  {links.map(([label,href]) => (
                    <li key={label}><Link href={href} className="text-sm text-north-text-2 hover:text-north-text transition-colors duration-150">{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-north-border/8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-north-text-3">© {new Date().getFullYear()} North. All rights reserved.</p>
          <div className="flex items-center gap-1">
            {SOCIALS.map(({ icon: Icon, label, href }) => (
              <a key={label} href={href} aria-label={label}
                className="w-8 h-8 flex items-center justify-center rounded-full text-north-text-3 hover:text-north-text hover:bg-north-surface-2/70 transition-colors duration-150">
                <Icon className="w-4 h-4" strokeWidth={1.8} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
