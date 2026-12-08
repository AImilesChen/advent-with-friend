import type { Metadata } from "next";
import Link from "next/link";
import { BirthdayCreator } from "@/components/BirthdayCreator";

export const metadata: Metadata = {
  title: "Online Birthday Wish Wall & Countdown",
  description:
    "Collect birthday wishes from friends on one private reveal page with an interactive 2D candle-blowing cake. Free to start, no signup required.",
  alternates: { canonical: "/birthday" },
};

export default function BirthdayPage() {
  return (
    <>
      <BirthdayCreator />

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#C9547D] uppercase">
            01 / Birthday Modes
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#263044] sm:text-3xl">
            Two Ways to Celebrate Their Big Day
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-xl font-bold text-[#263044]">Birthday Wish Wall</h3>
              <p className="mt-2 text-sm text-[#4B5563]">
                Friends drop wishes, stickers, and anonymous notes onto one private reveal page.
                Everything stays sealed on the server until the birthday arrives.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-xl font-bold text-[#263044]">Interactive 2D Cake</h3>
              <p className="mt-2 text-sm text-[#4B5563]">
                Tap candles or opt in to blow with your microphone to extinguish every flame,
                trigger the celebration, and unveil everyone&apos;s wishes.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-xl font-bold text-[#263044]">Birthday Countdown</h3>
              <p className="mt-2 text-sm text-[#4B5563]">
                Pick 3, 7, or 12 days leading up to the birthday so one sealed door opens each
                morning in your timezone.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#F4EBDD] py-12">
        <div className="site-container flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#263044]">
              Also Planning for Christmas?
            </h2>
            <p className="text-sm text-[#4B5563]">
              Try our 24-door and 12-day Christmas Advent Calendars too.
            </p>
          </div>
          <Link href="/christmas" className="btn-primary no-underline">
            Explore Christmas Calendars
          </Link>
        </div>
      </section>
    </>
  );
}
