import type { Metadata } from "next";
import Link from "next/link";
import { HOMEPAGE_FAQS, SUPPORT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Help Center & FAQ",
  description:
    "Answers on creating calendars, inviting friends, timezone unlocking, recovering purchases by email, deleting notes, and requesting a 14-day refund.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  return (
    <>
      <section className="bg-[#17264D] py-14 text-[#FFF9ED]">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#F2D58B] uppercase">Help Center</p>
          <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
            Help Center: Quick Answers
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#FFF9ED]/80">
            Everything about creating calendars, daily timezone reveals, privacy, and 14-day refunds.
          </p>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14">
        <div className="site-container max-w-3xl">
          <div className="grid gap-3">
            {HOMEPAGE_FAQS.map((item) => (
              <details
                key={item.q}
                className="rounded-2xl border border-[#E5D6BB] bg-white px-5 py-4"
              >
                <summary className="cursor-pointer list-none text-base font-bold text-[#263044]">
                  {item.q}
                </summary>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5563]">{item.a}</p>
              </details>
            ))}
          </div>

          <div className="mt-10 rounded-[20px] border border-[#E5D6BB] bg-[#F4EBDD] p-6">
            <h2 className="font-display text-xl font-bold text-[#263044]">Need Personal Help?</h2>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              For calendar recovery, refund requests, or privacy deletion requests, email{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-semibold text-[#B52D50] underline"
              >
                {SUPPORT_EMAIL}
              </a>
              . We respond within 30 days (usually within 48 hours).
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/support" className="btn-primary !min-h-10 !px-4 !text-xs no-underline">
                Open Private Support Ticket
              </Link>
              <Link href="/community" className="btn-secondary !min-h-10 !text-xs no-underline">
                Questions &amp; Ideas Community
              </Link>
              <Link href="/refund-policy" className="btn-secondary !min-h-10 !text-xs no-underline">
                Refund Policy
              </Link>
              <Link href="/privacy-policy" className="btn-secondary !min-h-10 !text-xs no-underline">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
