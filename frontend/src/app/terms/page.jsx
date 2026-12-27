import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: `By creating an account or using North, you agree to these Terms of Service. If you don't agree, please don't use the platform.`,
  },
  {
    title: "2. Accounts",
    body: `You're responsible for the accuracy of your account information and for keeping your login credentials secure. You must be legally able to enter into a binding agreement to create an account. Accounts found violating these terms may be suspended or terminated.`,
  },
  {
    title: "3. Buying on North",
    body: `Purchases grant you a license to use the product as specified on its listing (Personal, Commercial, or Enterprise). Digital products are generally non-refundable once downloaded, except where required by law or at a seller's discretion.`,
  },
  {
    title: "4. Selling on North",
    body: `Sellers retain ownership of the content they upload but grant North a license to host, display, and distribute it to buyers. Sellers are responsible for ensuring they have the rights to sell everything they list, and for the accuracy of their listings, pricing, and licensing terms. North takes a commission on completed sales as described on the Pricing page.`,
  },
  {
    title: "5. Prohibited Content & Conduct",
    body: `You may not upload content that infringes on someone else's intellectual property, contains malware, or violates applicable law. Harassment, fraud, and attempts to circumvent the platform's fee structure are not permitted.`,
  },
  {
    title: "6. Hiring & Collaboration",
    body: `Job listings and applications are facilitated by North but agreements between hirers and applicants are between those parties. North is not a party to any resulting contract, employment relationship, or payment arrangement made outside the platform.`,
  },
  {
    title: "7. Termination",
    body: `We may suspend or terminate accounts that violate these terms. You may stop using North and request account deletion at any time.`,
  },
  {
    title: "8. Limitation of Liability",
    body: `North is provided "as is." We aren't liable for indirect, incidental, or consequential damages arising from your use of the platform, to the fullest extent permitted by law.`,
  },
  {
    title: "9. Changes to These Terms",
    body: `We may update these terms from time to time. Continued use of North after changes take effect means you accept the updated terms.`,
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-north-text mb-3">Terms of Service</h1>
        <p className="text-sm text-north-text-3 mb-8">Last updated: August 2026</p>

        <div className="mb-10 px-4 py-3.5 rounded-xl bg-yellow-400/10 border border-yellow-400/20 text-sm text-yellow-200/90 leading-relaxed">
          This is placeholder template content, not a finished legal document. Have it reviewed by a qualified lawyer before you rely on it for a live product.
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
          Questions about these terms? Reach out from your{" "}
          <Link href="/dashboard/messages" className="text-accent hover:text-accent-600 transition-colors">dashboard</Link>.
        </p>
      </div>
      <Footer />
    </div>
  );
}
