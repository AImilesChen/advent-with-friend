import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Online Birthday Wish Wall & Countdown",
  description:
    "Collect birthday wishes from friends on one private reveal page with an interactive 2D candle-blowing cake. Free to start, no signup required.",
  alternates: { canonical: "/birthday" },
};

export default function BirthdayPage() {
  return (
    <>
      <section className="bg-[#FFF3F6] py-16 text-[#75435E]">
        <div className="site-container">
          <span className="inline-block rounded-full bg-[#FFF3D9] px-3 py-1 text-xs font-bold text-[#A96B16]">
            Coming Next — Phase 1B
          </span>
          <h1 className="font-display mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Collect Birthday Wishes Friends Actually Keep
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#75435E]/85">
            Birthday Wish Wall, Birthday Countdown (3, 7, or 12 days), and an interactive 2D
            candle-blowing birthday cake launch right after our Christmas Advent Calendar release.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/christmas" className="btn-primary no-underline">
              Start a Free Christmas Calendar Now
            </Link>
            <Link href="/how-it-works" className="btn-secondary no-underline">
              See How Reveals Work
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14">
        <div className="site-container grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#263044]">Birthday Wish Wall</h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Friends drop notes, stickers, and optional virtual gifts onto one private reveal page
              with zero account required.
            </p>
          </div>
          <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#263044]">Interactive 2D Cake</h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Tap candles (or opt in to blow with your microphone) to trigger confetti and unveil
              everyone&apos;s wishes.
            </p>
          </div>
          <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#263044]">Birthday Countdown</h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Choose 3, 7, or 12 days leading up to the birthday so one surprise opens every morning.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
