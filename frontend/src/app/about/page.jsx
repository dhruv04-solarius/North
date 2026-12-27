import Link from "next/link";
import { Film, GraduationCap, ShoppingBag, Users, Briefcase, Trophy } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const PILLARS = [
  { icon: GraduationCap, title: "Learn",   body: "Structured courses with progress tracking, from color grading fundamentals to advanced motion design." },
  { icon: ShoppingBag,   title: "Sell",    body: "Presets, LUTs, templates, SFX, and project files — with real payouts, coupons, and bundles." },
  { icon: Users,         title: "Showcase", body: "A public profile that doubles as a portfolio — followers, reviews, and a level that reflects real work." },
  { icon: Briefcase,     title: "Get Hired", body: "Agencies post paid gigs, creators post collaboration calls — apply straight from your profile." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />

      <section className="relative overflow-hidden border-b border-north-border/[0.06]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-accent/[0.07] rounded-full blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium mb-6">
            <Film className="w-3.5 h-3.5" /> Our Story
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-north-text mb-5 leading-tight">
            Everything an editor needs, in one place.
          </h1>
          <p className="text-north-text-2 text-lg leading-relaxed">
            Before North, editors pieced together their careers across a dozen platforms — courses on one site, presets on another, SFX somewhere else, and gigs on a fifth. We built the one place that combines all of it.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-16">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center text-accent mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-semibold text-north-text mb-1.5">{title}</h3>
              <p className="text-sm text-north-text-2 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        <div className="space-y-6 text-north-text-2 leading-relaxed">
          <h2 className="font-display text-2xl font-semibold text-north-text">What we're building</h2>
          <p>
            North exists because editors deserve a platform built specifically for them — not a generic marketplace
            with a video-editing category bolted on. Every part of it, from the course player to the seller dashboard
            to the hiring board, is designed around one job: helping editors learn faster, sell what they make, and
            get found by the people who need them.
          </p>
          <p>
            We take a straightforward cut on sales so the incentives stay aligned — we only do well when creators do.
            No hidden fees, no pay-to-win visibility games.
          </p>
        </div>

        <div className="mt-16 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-8 text-center">
          <Trophy className="w-8 h-8 text-accent mx-auto mb-4" />
          <h3 className="font-display text-xl font-semibold text-north-text mb-2">Built for creators, by creators.</h3>
          <p className="text-sm text-north-text-2 mb-6 max-w-md mx-auto">
            Whether you're here to learn, sell, or hire — there's a place for you on North.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link href="/register" className="px-5 py-2.5 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
              Create your account
            </Link>
            <Link href="/explore" className="px-5 py-2.5 rounded-xl border border-north-border/10 text-sm text-north-text-2 hover:bg-north-border/[0.06] transition-colors">
              Explore the marketplace
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
