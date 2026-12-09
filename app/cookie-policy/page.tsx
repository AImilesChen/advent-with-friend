import type { Metadata } from "next";
import { SUPPORT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Details of essential storage and optional Google Analytics 4 and Microsoft Clarity cookies used on Advent With Friend.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <article className="bg-[#FFF9ED] py-14 text-[#443B36]">
      <div className="site-container max-w-3xl space-y-6">
        <header className="border-b border-[#E5D6BB] pb-5">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">Legal</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#263044]">Cookie Policy</h1>
          <p className="mt-1 text-xs text-[#85818A]">Last updated: December 8, 2026</p>
        </header>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            1. Strictly Necessary Storage
          </h2>
          <p>
            We use essential browser storage (<code>localStorage</code>) and security cookies so you
            can access your saved <strong>My Calendars</strong> list, keep draft notes from being
            lost, delete your own messages without creating an account, remember your cookie choice,
            and protect forms against abuse. These are required for core functionality.
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            2. Optional Analytics Cookies (Consent Required)
          </h2>
          <p>
            Only after you click <strong>Accept Analytics</strong> in our Cookie Banner do we load:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Google Analytics 4 (GA4)</strong>: Helps us understand page visits, calendar
              creation flow, and traffic sources (IP anonymization enabled).
            </li>
            <li>
              <strong>Microsoft Clarity</strong>: Provides aggregated heatmaps and anonymous session
              insights to fix usability issues on mobile and desktop.
            </li>
          </ul>
          <p>We never load third-party ad networks or retargeting pixels.</p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            3. Managing Your Preferences
          </h2>
          <p>
            You can change or withdraw your consent anytime by clicking{" "}
            <strong>Cookie Settings</strong> in the footer, or by clearing cookies in your browser.
            Questions? Email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#B52D50] underline">
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
