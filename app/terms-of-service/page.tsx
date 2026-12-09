import type { Metadata } from "next";
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing use of Advent With Friend calendars, user-generated notes, Stars digital credits, and one-time upgrades.",
  alternates: { canonical: "/terms-of-service" },
};

export default function TermsOfServicePage() {
  return (
    <article className="bg-[#FFF9ED] py-14 text-[#443B36]">
      <div className="site-container max-w-3xl space-y-6">
        <header className="border-b border-[#E5D6BB] pb-5">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">Legal</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#263044]">Terms of Service</h1>
          <p className="mt-1 text-xs text-[#85818A]">Last updated: December 8, 2026</p>
        </header>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">1. Eligibility</h2>
          <p>
            You must be at least 13 years old (or 16+ where required in the EU/UK without guardian
            consent) to use Advent With Friend. Optional paid purchases require you to be at least
            18 years old or have guardian permission.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            2. User Content &amp; Acceptable Use
          </h2>
          <p>
            You retain ownership of notes you write and grant us a limited license solely to store
            and display them inside the recipient&apos;s calendar. You agree not to submit unlawful,
            harassing, hateful, sexually explicit, spamming, or copyright-infringing content, and
            not to scrape, reverse-engineer, bypass door unlock locks, or abuse free limits.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            3. Digital Goods &amp; Stars
          </h2>
          <p>
            All optional 3D digital gift wraps (Snow Globe, Aurora Sleigh, Grand Castle), Golden
            Calendar upgrades, and Stars packs are strictly <strong>one-time payments</strong>{" "}
            processed via Stripe with no automatic renewal. Stars (including free welcome or earned
            Stars) have no cash value, cannot be withdrawn, and cannot be transferred between users.
            Prices may be exclusive of applicable taxes calculated at checkout. See our{" "}
            <Link href="/refund-policy" className="font-semibold text-[#B52D50] underline">
              Refund Policy
            </Link>{" "}
            for refund terms.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            4. DMCA &amp; Content Takedown
          </h2>
          <p>
            If you believe content hosted on Advent With Friend infringes your copyright or violates
            these terms, email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#B52D50] underline">
              {SUPPORT_EMAIL}
            </a>{" "}
            with the calendar URL and details for prompt review and removal.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            5. Intellectual Property &amp; Third-Party Assets
          </h2>
          <p>
            Site code, layout, and original AI-assisted 3D gift box illustrations and reveal
            animations are operated by Advent With Friend for personal, non-commercial gifting on
            this platform. Holiday note stickers include 3D icons from Microsoft Fluent Emoji, used
            under the MIT License.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            6. Disclaimer (&ldquo;AS IS&rdquo;)
          </h2>
          <p>
            Advent With Friend is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo;
            basis without warranties of any kind. We may adjust free tier caps or remove abusive
            content to protect platform reliability.
          </p>
        </section>
      </div>
    </article>
  );
}
