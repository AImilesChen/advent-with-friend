import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing — Free Core & One-Time Stars",
  description:
    "Create and share calendars 100% free. Optional Stars packs ($4.99–$19.99) and Golden Calendar ($7.99) are strictly one-time Stripe payments.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <>
      <section className="bg-[#17264D] py-14 text-[#FFF9ED]">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#F2D58B] uppercase">Pricing</p>
          <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
            Free to Create. One-Time Upgrades Only.
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#FFF9ED]/80">
            Every core feature is free forever. Optional Stars and calendar upgrades are strictly
            one-time Stripe payments—never a subscription.
          </p>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14">
        <div className="site-container">
          <h2 className="font-display text-2xl font-bold text-[#263044]">
            Stars Packs &amp; Calendar Upgrades (Phase 2 Stripe Checkout)
          </h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E5D6BB] bg-white">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5D6BB] bg-[#F4EBDD] text-[#263044]">
                  <th className="px-5 py-3.5 font-bold">Item</th>
                  <th className="px-5 py-3.5 font-bold">One-Time Price</th>
                  <th className="px-5 py-3.5 font-bold">Value / Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D6BB] text-[#4B5563]">
                <tr>
                  <td className="px-5 py-3.5 font-bold text-[#263044]">Free Core Calendar</td>
                  <td className="px-5 py-3.5 font-bold text-[#237A57]">$0</td>
                  <td className="px-5 py-3.5">
                    24-door &amp; 12-day calendars, up to 3 free doors per friend, 3 free themes &amp; stickers
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-bold text-[#263044]">Starter Stars Pack</td>
                  <td className="px-5 py-3.5 font-bold">$4.99</td>
                  <td className="px-5 py-3.5">20 Stars ($0.25 / Star) — covers up to 4 Gold Foil wraps</td>
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-bold text-[#263044]">Festive Stars Pack (Most Popular)</td>
                  <td className="px-5 py-3.5 font-bold">$9.99</td>
                  <td className="px-5 py-3.5">45 Stars (+5 bonus, $0.22 / Star) — wraps or Premium Theme</td>
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-bold text-[#263044]">Celebration Stars Pack (Best Value)</td>
                  <td className="px-5 py-3.5 font-bold">$19.99</td>
                  <td className="px-5 py-3.5">100 Stars (+20 bonus, $0.20 / Star) — multiple calendars &amp; gifts</td>
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-bold text-[#263044]">Premium Theme Upgrade</td>
                  <td className="px-5 py-3.5 font-bold">$4.99 (or 20 Stars)</td>
                  <td className="px-5 py-3.5">Aurora Night, Royal Palace, or Golden Christmas skin</td>
                </tr>
                <tr>
                  <td className="px-5 py-3.5 font-bold text-[#263044]">Golden Calendar Upgrade</td>
                  <td className="px-5 py-3.5 font-bold">$7.99 (or 32 Stars)</td>
                  <td className="px-5 py-3.5">Turns all 24 doors on one calendar into shimmering gold</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-[#4B5563]">
            One-time payments processed securely by Stripe. No auto-renewal. Stars cannot be
            exchanged for cash or transferred. Unused Stars and unapplied upgrades qualify for a
            14-day refund under our{" "}
            <Link href="/refund-policy" className="font-semibold text-[#B52D50] underline">
              Refund Policy
            </Link>
            .
          </p>
          <div className="mt-6">
            <Link href="/#create-form" className="btn-primary no-underline">
              Create My Free Calendar
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
