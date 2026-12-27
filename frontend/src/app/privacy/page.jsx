import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: `Account details you provide (name, username, email, bio, avatar), content you upload (products, courses, posts, messages), and usage data (pages visited, purchases, searches) needed to operate the platform.`,
  },
  {
    title: "2. How We Use Your Information",
    body: `To operate your account, process orders, show you relevant listings, send transactional notifications (order confirmations, messages, job updates), and improve the platform. We don't sell your personal data to third parties.`,
  },
  {
    title: "3. What Other Users Can See",
    body: `Your public profile (name, username, avatar, bio, published products, reviews, follower count, and level/badges) is visible to anyone. Your email address is never shown publicly. Direct messages are only visible to you and the person you're messaging.`,
  },
  {
    title: "4. Payments",
    body: `Order and transaction records (amounts, coupon usage, timestamps) are stored to maintain your purchase and sales history. Payment processing details, when a real payment gateway is integrated, are handled by that processor under their own privacy terms — North does not store raw card numbers.`,
  },
  {
    title: "5. Cookies & Sessions",
    body: `We use a session cookie to keep you signed in. We don't use third-party advertising trackers.`,
  },
  {
    title: "6. Data Retention",
    body: `We retain your account data for as long as your account is active. If you delete your account, we remove personal information within a reasonable period, except where retention is required for legal or accounting purposes (e.g. completed order records).`,
  },
  {
    title: "7. Your Rights",
    body: `You can access and edit most of your information from Settings at any time. You can request account deletion by contacting us. Depending on your location, you may have additional rights under local law (such as GDPR or CCPA).`,
  },
  {
    title: "8. Changes to This Policy",
    body: `We may update this policy as the platform evolves. We'll update the date at the top of this page when we do.`,
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-north-text mb-3">Privacy Policy</h1>
        <p className="text-sm text-north-text-3 mb-8">Last updated: August 2026</p>

        <div className="mb-10 px-4 py-3.5 rounded-xl bg-yellow-400/10 border border-yellow-400/20 text-sm text-yellow-200/90 leading-relaxed">
          This is placeholder template content, not a finished legal document. Have it reviewed by a qualified lawyer — and adjusted for your actual data practices and applicable privacy law — before you rely on it for a live product.
        </div>

        <div className="space-y-8">
          {SECTIONS.map(s => (
            <div key={s.title}>
              <h2 className="font-display font-semibold text-north-text text-lg mb-2">{s.title}</h2>
              <p className="text-sm text-north-text-2 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>

        <p className="text-sm text-north-text-3 mt-10">
          Questions about your data? Reach out from your{" "}
          <Link href="/dashboard/messages" className="text-accent hover:text-accent-600 transition-colors">dashboard</Link>.
        </p>
      </div>
      <Footer />
    </div>
  );
}
