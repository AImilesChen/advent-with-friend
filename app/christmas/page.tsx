import type { Metadata } from "next";
import Link from "next/link";
import { HeroCreator } from "@/components/HeroCreator";

export const metadata: Metadata = {
  title: "24-Door Christmas Advent Calendar Online",
  description:
    "Make a 24-door or 12-day Christmas advent calendar for friends and family. Pick a winter theme, share one link, and unlock one surprise every morning.",
  alternates: { canonical: "/christmas" },
};

export default function ChristmasPage() {
  return (
    <>
      <HeroCreator
        defaultHeading="Create Your 24-Door Christmas Advent Calendar"
        defaultSubhead="Choose 24 doors for December 1–24 or a custom 12-day countdown. Friends fill your calendar with zero signup, and each note unlocks at midnight in your timezone."
      />

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
            01 / Choose Your Format
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#263044] sm:text-3xl">
            24-Door Classic vs. 12-Day Custom Countdown
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-xl font-bold text-[#263044]">
                24-Door Christmas Calendar (Dec 1–24)
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                The classic December countdown. Each door unlocks automatically at midnight in your
                chosen timezone, and past dates unlock immediately if you start mid-December.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-xl font-bold text-[#263044]">
                12 Days of Christmas (Custom Start Date)
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                Shorter and easier to fill with a close circle of friends or family. Pick any start
                date and count down 12 mornings in a row.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#F4EBDD] py-12">
        <div className="site-container flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#263044]">Explore More Pages</h2>
            <p className="text-sm text-[#4B5563]">See how daily reveals work or check pricing.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/how-it-works" className="btn-secondary no-underline">
              How It Works
            </Link>
            <Link href="/pricing" className="btn-secondary no-underline">
              Pricing
            </Link>
            <Link href="/birthday" className="btn-secondary no-underline">
              Birthday Preview
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
