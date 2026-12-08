import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How to Create a Friends Advent Calendar",
  description:
    "Step-by-step guide to creating a 24-door advent calendar, inviting friends without accounts, unlocking doors by timezone, and replying to notes.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <>
      <section className="bg-[#17264D] py-14 text-[#FFF9ED]">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#F2D58B] uppercase">Guide</p>
          <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
            How to Create and Share Your Surprise Calendar
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#FFF9ED]/80">
            Zero accounts, zero app downloads, and real server-side midnight locking.
          </p>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14">
        <div className="site-container grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
            <div className="font-display text-3xl font-bold text-[#B52D50]">01</div>
            <h2 className="font-display mt-2 text-xl font-bold text-[#263044]">Create Free</h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Enter your name, pick 24 doors or 12 custom days, choose a festive theme, and set an
              optional PIN. You instantly receive a public Friend Share Link and a private Manager
              Link.
            </p>
          </div>
          <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
            <div className="font-display text-3xl font-bold text-[#B52D50]">02</div>
            <h2 className="font-display mt-2 text-xl font-bold text-[#263044]">Invite Friends</h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Share your Friend Link on WhatsApp, Instagram, or text. Friends pick any open door,
              choose a sticker, write up to 200 characters (optionally anonymous), and seal the
              envelope—up to 3 free doors per friend.
            </p>
          </div>
          <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
            <div className="font-display text-3xl font-bold text-[#B52D50]">03</div>
            <h2 className="font-display mt-2 text-xl font-bold text-[#263044]">
              Unlock &amp; Reply
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Each door unlocks at midnight in your timezone. Open your private Manager Link to
              unwrap today&apos;s letter and send a reply back to your friend&apos;s calendar.
            </p>
          </div>
        </div>
        <div className="site-container mt-8">
          <Link href="/#create-form" className="btn-primary no-underline">
            Create My Free Calendar
          </Link>
        </div>
      </section>
    </>
  );
}
