import type { Metadata } from "next";
import { SUPPORT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Advent With Friend collects, stores, retains, and deletes calendar data, notes, and optional purchase or analytics records.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="bg-[#FFF9ED] py-14 text-[#443B36]">
      <div className="site-container max-w-3xl space-y-6">
        <header className="border-b border-[#E5D6BB] pb-5">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">Legal</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#263044]">Privacy Policy</h1>
          <p className="mt-1 text-xs text-[#85818A]">Last updated: December 8, 2026</p>
        </header>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">1. What We Collect</h2>
          <p>
            Advent With Friend is operated by an independent developer. We collect only the minimum
            information required to operate your surprise calendars:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Calendar &amp; Door Data</strong>: Organizer display name, chosen theme,
              24-door/12-day dates, timezone, random calendar code, hashed management &amp;
              cross-device recovery tokens, and your owner recovery password (which you can customize
              anytime).
            </li>
            <li>
              <strong>Friend Notes</strong>: Sender display name (or Anonymous), message text (up to
              200 characters), chosen sticker/wrap, optional reply calendar code, and a hashed
              visitor token so contributors can delete their own notes.
            </li>
            <li>
              <strong>Optional Payment &amp; Support Records (Phase 2)</strong>: Checkout email,
              order ID, product ID, Stripe session/payment intent IDs, Stars ledger, and refund
              records. <strong>We never store full payment card numbers.</strong>
            </li>
            <li>
              <strong>Anti-Abuse Logs</strong>: Salted, irreversible IP hashes and request counts
              for rate limiting.
            </li>
            <li>
              <strong>Optional Analytics</strong>: Google Analytics 4 and Microsoft Clarity load{" "}
              <strong>only if you explicitly click Accept Analytics</strong> in our Cookie Banner.
            </li>
          </ul>
          <p>
            <strong>We do not sell or share your personal information for cross-context behavioral advertising.</strong>
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">2. Why We Collect It</h2>
          <p>
            We use this data strictly to host your calendar, enforce midnight timezone locks on the
            server, prevent spam or abuse, deliver and recover optional one-time purchases, handle
            refund or deletion requests, and (when consented) measure site performance.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            3. Third-Party Service Providers
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Cloudflare</strong> (Workers hosting, D1 database, Email Routing, and bot
              protection where enabled)
            </li>
            <li>
              <strong>Stripe</strong> (hosted payment processing for optional one-time 3D gift
              wraps, Stars packs, and Golden Calendar upgrades)
            </li>
            <li>
              <strong>Google Analytics 4 &amp; Microsoft Clarity</strong> (optional analytics, loaded
              only when enabled and after your explicit cookie consent)
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            4. Storage &amp; Retention
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Calendars &amp; Notes</strong>: Retained for <strong>180 days</strong> after
              the event ends, or removed immediately upon organizer/contributor deletion (purged
              within <strong>30 days</strong>).
            </li>
            <li>
              <strong>Anti-Abuse Rate-Limit Logs</strong>: Automatically purged after{" "}
              <strong>30 days</strong>.
            </li>
            <li>
              <strong>Purchase Recovery Links</strong>: Expire in <strong>15 minutes</strong> and
              are purged within <strong>24 hours</strong>.
            </li>
            <li>
              <strong>Support Emails / Tickets</strong>: Retained up to <strong>365 days</strong>{" "}
              after closure.
            </li>
            <li>
              <strong>Financial Order &amp; Refund Records</strong>: Retained for{" "}
              <strong>7 years</strong> to comply with tax and accounting obligations.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            5. Your Rights (GDPR &amp; CCPA)
          </h2>
          <p>
            Depending on your location, you have the right to access, correct, export, restrict, or
            delete your personal data, and to withdraw analytics consent anytime via{" "}
            <strong>Cookie Settings</strong> in the footer. Organizers can delete calendars directly
            from their manager link, and contributors can delete their own notes with one tap. For
            any additional privacy request, email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#B52D50] underline">
              {SUPPORT_EMAIL}
            </a>
            ; we respond within <strong>30 days</strong>.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            6. Children&apos;s Privacy
          </h2>
          <p>
            Advent With Friend is intended for users aged <strong>13 and older</strong> (or 16+ in
            the EU/UK where required without guardian consent). We do not knowingly collect personal
            information from children under 13. If you believe a child has submitted personal data,
            email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#B52D50] underline">
              {SUPPORT_EMAIL}
            </a>{" "}
            for prompt deletion.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">7. Contact</h2>
          <p>
            Independent Developer operating Advent With Friend · Email:{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#B52D50] underline">
              {SUPPORT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </article>
  );
}
