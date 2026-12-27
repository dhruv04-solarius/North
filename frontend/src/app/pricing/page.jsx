import Link from "next/link";
import { Check, Percent, Sparkles, ShieldCheck } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const BUYER_POINTS = [
  "Browse and preview every listing for free",
  "Pay only for what you buy — no subscription required",
  "Free products and free courses are always free",
  "Coupons and bundle discounts applied automatically at checkout",
];

const SELLER_POINTS = [
  "Free to list — no upfront cost to publish a product or course",
  "North takes a flat 10% commission on each completed sale",
  "You keep 90% of every sale, paid out to your account",
  "Run your own coupons and bundles at no extra cost",
  "No listing limits, no featured-placement paywalls",
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />

      <section className="relative overflow-hidden border-b border-north-border/[0.06]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-accent/[0.07] rounded-full blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium mb-6">
            <Percent className="w-3.5 h-3.5" /> Simple, transparent pricing
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-north-text mb-5">No subscriptions. No surprises.</h1>
          <p className="text-north-text-2 text-lg leading-relaxed">
            Buying is always free to browse. Selling is free to start — we only take a cut when you make a sale.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-8">
            <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center text-accent mb-5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-display text-xl font-semibold text-north-text mb-1">For Buyers</h2>
            <p className="text-3xl font-display font-bold text-north-text mb-5">Free to browse</p>
            <ul className="space-y-3">
              {BUYER_POINTS.map(p => (
                <li key={p} className="flex items-start gap-2.5 text-sm text-north-text-2">
                  <Check className="w-4 h-4 text-success flex-shrink-0 mt-0.5" /> {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-north-surface-1 border border-accent/30 rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 px-3 py-1 rounded-bl-xl bg-accent/15 text-accent text-[11px] font-semibold">MOST ASK ABOUT THIS</div>
            <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center text-accent mb-5">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="font-display text-xl font-semibold text-north-text mb-1">For Sellers</h2>
            <p className="text-3xl font-display font-bold text-north-text mb-1">10% commission</p>
            <p className="text-sm text-north-text-3 mb-5">You keep 90% of every sale.</p>
            <ul className="space-y-3">
              {SELLER_POINTS.map(p => (
                <li key={p} className="flex items-start gap-2.5 text-sm text-north-text-2">
                  <Check className="w-4 h-4 text-success flex-shrink-0 mt-0.5" /> {p}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
          <h3 className="font-display font-semibold text-north-text mb-2">A quick example</h3>
          <p className="text-sm text-north-text-2 leading-relaxed">
            You sell a preset pack for ₹1,000. North's 10% commission is ₹100 — you receive ₹900.
            Run a 20%-off coupon and a buyer pays ₹800 instead; the commission is calculated on what they
            actually paid, so it's always proportional to your real revenue.
          </p>
        </div>

        <div className="mt-16 text-center">
          <h3 className="font-display text-xl font-semibold text-north-text mb-2">Ready to get started?</h3>
          <p className="text-sm text-north-text-2 mb-6">Set up your seller profile in a few minutes.</p>
          <Link href="/register" className="px-6 py-3 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors">
            Become a Seller
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
