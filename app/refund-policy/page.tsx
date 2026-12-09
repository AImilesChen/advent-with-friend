import type { Metadata } from "next";
import { SUPPORT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "Clear 14-day refund policy for one-time Stars packs, premium themes, virtual gift wraps, and Golden Calendar upgrades.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <article className="bg-[#FFF9ED] py-14 text-[#443B36]">
      <div className="site-container max-w-3xl space-y-6">
        <header className="border-b border-[#E5D6BB] pb-5">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">Legal</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#263044]">Refund Policy</h1>
          <p className="mt-1 text-xs text-[#85818A]">Last updated: December 8, 2026</p>
        </header>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <p>
            All optional purchases on Advent With Friend — including one-time 3D digital gift wraps
            (Snow Globe $4.99, Aurora Sleigh $9.99, Grand Castle $19.99), Golden Calendar
            upgrades ($7.99), and Stars packs — are one-time digital payments processed via Stripe
            with no recurring subscription. Nothing in this policy limits your mandatory statutory
            consumer rights under local law (including EU/UK consumer protection laws).
          </p>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">1. Stars Packs</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Unused within 14 days</strong>: Eligible for a full refund.
            </li>
            <li>
              <strong>Partially used within 14 days</strong>: Eligible for a prorated refund based
              on unused paid Stars (Original amount × Unused paid Stars ÷ Original purchased Stars).
              Free bonus Stars are not redeemable for cash.
            </li>
            <li>
              <strong>Fully used or after 14 days</strong>: Non-refundable unless required by
              applicable consumer law.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            2. 3D Gift Wraps, Reveal Shows &amp; Golden Calendar
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Unapplied / Unsent within 14 days</strong>: Eligible for a full refund.
            </li>
            <li>
              <strong>Already sealed, applied, or delivered</strong>: Because digital gift wraps,
              3D reveal shows, and Golden Calendar upgrades are delivered immediately once applied
              to a calendar, they are generally non-refundable after delivery, except where
              mandatory statutory consumer rights apply.
            </li>
            <li>
              <strong>Duplicate charges or non-delivery</strong>: Always eligible for immediate
              fulfillment or a full refund after verification.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-[15px] leading-relaxed text-[#4B5563]">
          <h2 className="font-display text-xl font-bold text-[#263044]">
            3. How to Request a Refund
          </h2>
          <p>
            No website account is required. Email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#B52D50] underline">
              {SUPPORT_EMAIL}
            </a>{" "}
            with your checkout email, order ID, purchase date, and reason. Approved refunds are
            issued back to your original Stripe payment method and typically appear within{" "}
            <strong>5–10 business days</strong> depending on your card issuer. Please reach out to
            us first if you notice any billing issue so we can resolve it quickly.
          </p>
        </section>
      </div>
    </article>
  );
}
