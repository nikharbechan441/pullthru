import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Privacy Policy, Data Deletion & POPIA Compliance",
  description:
    "How PullThru Technologies (Pty) Ltd (PullThru / com.pullthru.za) protects your personal information under POPIA and Google Play User Data policies, including step-by-step data deletion instructions.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F172A]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14 space-y-8">
        <div className="rounded-3xl border border-[#E6E2D8] bg-white p-6 sm:p-10 shadow-xs space-y-6">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#007749]/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#007749]">
              POPIA Compliant • Effective 24 November 2026
            </span>
            <h1 className="font-display mt-3 text-3xl sm:text-4xl font-black tracking-tight text-[#0F172A]">
              Privacy Policy &amp; Data Deletion (POPIA)
            </h1>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed">
              This Privacy Policy applies to the <strong>PullThru</strong> web platform (
              <code className="text-xs bg-[#F3F0EA] px-1.5 py-0.5 rounded">pullthru.co.za</code>) and the{" "}
              <strong>PullThru — Group Events &amp; Pay</strong> Android application (
              <code className="text-xs bg-[#F3F0EA] px-1.5 py-0.5 rounded">com.pullthru.za</code>), operated by{" "}
              <strong>PullThru Technologies (Pty) Ltd</strong> (&ldquo;PullThru&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;).
            </p>
          </div>

          <section className="space-y-2 border-t border-[#E6E2D8] pt-5">
            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
              1. Information We Collect (POPIA Section 18 &amp; Play Data Safety)
            </h2>
            <ul className="list-disc pl-5 text-sm text-[#475569] space-y-1.5">
              <li>
                <strong>Hosts (App Functionality):</strong> Event title, date/time, venue/location, and optional PayShap / Capitec PayMe / bank routing details you choose to share with your invited guests.
              </li>
              <li>
                <strong>Guests (App Functionality):</strong> Display name (optional or custom nickname), spot count, optional WhatsApp number (for host coordination or opt-in reminders), and optional Proof-of-Payment (POP) reference or non-reversible SHA-256 verification hash. Raw POP screenshots or SMS text are checked ephemerally in RAM and never stored permanently.
              </li>
              <li>
                <strong>App Diagnostics &amp; Crash Telemetry:</strong> Automatic sanitized client error logs (route, viewport, browser/Android WebView platform, and redacted error message—scrubbed of phone numbers, emails, and bank digits) are sent to our internal <code className="text-xs bg-[#F3F0EA] px-1.5 py-0.5 rounded">/api/telemetry</code> endpoint strictly for stability and bug resolution.
              </li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-[#E6E2D8] pt-5">
            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
              2. Zero-Custody Financial Features Disclosure
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              PullThru is a pure coordination and roll-call software tool. We are <strong>not a bank, licensed Financial Services Provider (FSP), e-wallet, money transmitter, or lender</strong>. PullThru never holds, pools, intermediates, or clears guest event contributions—guests pay hosts directly peer-to-peer via PayShap, Capitec PayMe, Instant EFT, or Cash. PullThru never collects or stores your credit/debit card numbers, PINs, or banking passwords.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E6E2D8] pt-5">
            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
              3. Service Providers, Security &amp; Non-Sharing
            </h2>
            <ul className="list-disc pl-5 text-sm text-[#475569] space-y-1.5">
              <li>
                <strong>Lawful Basis (POPIA s11) &amp; Mandatory vs Voluntary Fields:</strong> Processing is grounded in consent and contract performance (POPIA s11(1)(a)–(b)). Only event title (for hosts) and display name (for guests) are mandatory; WhatsApp numbers, payout details, and custom answers are voluntary and used strictly to coordinate the event you created or joined.
              </li>
              <li>
                <strong>Infrastructure Sub-Processors &amp; Cross-Border Transfers (POPIA s72):</strong> Data is encrypted in transit (TLS 1.3) and processed on Cloudflare Workers (global edge hosting), Supabase (PostgreSQL in Frankfurt, EU, with sensitive host account numbers &amp; secret tokens encrypted via AES-256-GCM under adequate EU/GDPR safeguards), and Yoco Technologies (Pty) Ltd (South Africa) for web-only organiser software passes.
              </li>
              <li>
                <strong>Security Safeguards &amp; Breach Notification (POPIA s19 &amp; s22):</strong> In the event of any confirmed compromise of personal information, PullThru Technologies (Pty) Ltd will notify the Information Regulator of South Africa and affected data subjects as soon as reasonably possible in accordance with POPIA Section 22.
              </li>
              <li>
                <strong>Zero Sale &amp; Non-Training Guarantee:</strong> We never sell your personal data, never share user lists with third-party data brokers, and never use your POP references or event walls to train AI/LLM models.
              </li>
              <li>
                <strong>Search Engine Exclusion:</strong> Event pages (<code className="text-xs bg-[#F3F0EA] px-1.5 py-0.5 rounded">/e/*</code>) carry <code className="text-xs bg-[#F3F0EA] px-1.5 py-0.5 rounded">noindex, nofollow</code> headers so private squad walls are not indexed by search engines.
              </li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-[#E6E2D8] pt-5">
            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
              4. Direct Marketing &amp; Children&apos;s Privacy (POPIA s34–35 &amp; s69)
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              We never send unsolicited commercial WhatsApp messages. Automated reminders (such as Payday 25th Standby prompts) require explicit guest opt-in before scheduling. PullThru is not directed to persons under the age of 18 without parental/guardian consent.
            </p>
          </section>

          <section id="data-deletion" className="scroll-mt-20 space-y-3 border-t border-[#E6E2D8] pt-5">
            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
              5. How to Request Account &amp; Data Deletion
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              PullThru does not require password-based user accounts or sign-ups to create events or RSVP. You can delete your data in two ways:
            </p>
            <ol className="list-decimal pl-5 text-sm text-[#475569] space-y-1.5">
              <li>
                <strong>Clear Local App / Device Data Immediately:</strong> Open PullThru, tap <strong>My Events</strong> in the top bar, and tap <strong>Clear All</strong> to remove all saved host keys, guest refs, and draft profiles stored on your phone.
              </li>
              <li>
                <strong>Request Full Server-Side Deletion (7–14 Business Day SLA):</strong> Email{" "}
                <a href="mailto:support@pullthru.co.za" className="font-bold text-[#007749] underline">
                  support@pullthru.co.za
                </a>{" "}
                with subject <code className="text-xs bg-[#F3F0EA] px-1.5 py-0.5 rounded">POPIA Data Deletion Request</code> and include your <strong>event link/slug</strong> plus your <strong>display name or WhatsApp number</strong>. We verify ownership and permanently erase or anonymize your server records within 7–14 business days.
              </li>
            </ol>
            <p className="text-xs text-[#64748B] leading-relaxed">
              <strong>Retention Schedule:</strong> Public event walls &amp; custom answers are scheduled for automatic de-identification after 90 days; web-only SaaS tax invoices (where applicable) are retained for 5 years solely to comply with South Africa&apos;s Tax Administration Act s29.
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E6E2D8] pt-5">
            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
              6. Information Officer &amp; Regulator Contact
            </h2>
            <p className="text-sm text-[#475569]">
              Information Officer: PullThru Technologies (Pty) Ltd ({" "}
              <a href="mailto:support@pullthru.co.za" className="font-bold text-[#007749] underline">
                support@pullthru.co.za
              </a>{" "}
              ). Unresolved POPIA complaints may be escalated to the Information Regulator of South Africa at{" "}
              <span className="font-mono text-xs font-semibold text-[#0F172A]">
                POPIAComplaints@inforegulator.org.za
              </span>
              . See also our{" "}
              <Link href="/terms" className="font-bold text-[#007749] underline">
                Terms of Service
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
