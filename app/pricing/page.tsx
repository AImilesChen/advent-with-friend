import type { Metadata } from "next";
import Link from "next/link";
import { Check, ShieldCheck, Sparkles, Star } from "lucide-react";
import { GiftBoxVisual } from "@/components/GiftBoxVisual";
import { CATALOG } from "@/lib/catalog";
import { FREE_THEMES, PREMIUM_THEMES, STICKERS, WRAPS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Pricing — Free Core, Gift Wraps & One-Time Stars",
  description:
    "Create and share Advent With Friends calendars free with no signup. Preview Gold Foil, Snow Globe ($4.99), Aurora Sleigh ($9.99), Grand Castle ($19.99), and Golden Calendar ($7.99).",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  const starPacks = CATALOG.filter((p) => p.kind === "stars_pack");

  return (
    <>
      {/* Band 1: Hero (Midnight Navy) */}
      <section className="bg-[#17264D] py-14 text-[#FFF9ED]">
        <div className="site-container">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#F2D58B] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Transparent Pricing · Zero Subscriptions
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
            Free to Create. One-Time Extras Only.
          </h1>
          <p className="mt-2.5 max-w-2xl text-base text-[#FFF9ED]/85">
            Core calendars, Birthday Wish Walls, and daily reveals are free to create with no
            signup. Optional 3D gift wraps and Golden Calendar upgrades are bought right inside your
            calendar—never a subscription.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/#create-form" className="btn-primary no-underline">
              Create My Free Calendar
            </Link>
            <Link href="/recover-purchase" className="btn-secondary no-underline">
              Restore Purchases by Email
            </Link>
          </div>
        </div>
      </section>

      {/* Band 2: 01 / Always Free (Warm Paper) */}
      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14 text-[#443B36]">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
            01 / Always $0
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#263044] sm:text-3xl">
            What&apos;s Included Free on Every Calendar
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Create 24-door & 12-day Christmas calendars free",
              "Birthday Wish Wall, Birthday Countdown & 2D Candle Cake",
              "Zero signup or app download for you or your friends",
              "Up to 3 free doors per friend with Classic festive wrap",
              "All 8 original festive stickers included free",
              "True server-enforced midnight timezone locking & .ics reminders",
            ].map((feat) => (
              <div
                key={feat}
                className="flex items-start gap-2.5 rounded-2xl border border-[#E5D6BB] bg-white p-4 text-sm font-medium text-[#263044]"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#237A57]" />
                <span>{feat}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E5D6BB] bg-white px-5 py-3.5">
            <span className="text-xs font-bold tracking-wide text-[#85818A] uppercase">
              8 Free Stickers:
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {STICKERS.map((s) => (
                <img key={s.id} src={s.src} alt={s.label} title={s.label} width={34} height={34} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: 02 / Visual Gift Wraps & Golden Calendar (Paper Deep) */}
      <section className="border-t border-[#E5D6BB] bg-[#F4EBDD] py-14 text-[#443B36]">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
            02 / Gift Wraps &amp; Upgrades
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#263044] sm:text-3xl">
            Dress Up Any Note — Visible on the Door &amp; Unwrapping Card
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#4B5563]">
            Friends choose a wrap right inside the letter editor. Earn free Stars as you play, or
            top up in one click without leaving your draft.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WRAPS.map((w, idx) => (
              <div
                key={w.id}
                className="flex flex-col items-center rounded-[20px] border border-[#E5D6BB] bg-white p-5 text-center"
              >
                <GiftBoxVisual wrap={w.id} dayLabel={idx + 1} size="lg" />
                <h3 className="font-display mt-4 text-lg font-bold text-[#263044]">{w.label}</h3>
                <span className="mt-1 rounded-full bg-[#FFF3D9] px-3 py-0.5 text-xs font-bold text-[#A96B16]">
                  {w.price}
                </span>
                <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563]">{w.desc}</p>
              </div>
            ))}
          </div>

          {/* Golden Calendar Showcase */}
          <div className="mt-6 grid grid-cols-1 items-center gap-6 rounded-[22px] border-2 border-[#D8A746] bg-gradient-to-r from-[#FFFBF0] to-[#FFF2CF] p-6 md:grid-cols-[auto_1fr_auto]">
            <div className="flex items-center justify-center gap-3">
              <GiftBoxVisual wrap="gold_foil" dayLabel="1" size="sm" />
              <GiftBoxVisual wrap="gold_foil" dayLabel="12" size="md" />
              <GiftBoxVisual wrap="gold_foil" dayLabel="24" size="sm" />
            </div>
            <div>
              <span className="inline-block rounded-full bg-[#B52D50] px-2.5 py-0.5 text-[11px] font-bold text-white">
                Most Loved Upgrade
              </span>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-[#263044]">
                Make Your Calendar Golden — $7.99
              </h3>
              <p className="mt-1 text-sm text-[#4B5563]">
                Turns all 24 doors on one calendar into shimmering gold foil for both you and every
                friend who visits. One-time upgrade right inside your manager dashboard.
              </p>
            </div>
            <Link href="/#create-form" className="btn-primary shrink-0 no-underline">
              Create &amp; Upgrade Inside
            </Link>
          </div>
        </div>
      </section>

      {/* Band 4: 03 / Stars Packs & Free Earning (Midnight Navy Focus Band) */}
      <section className="border-t border-[#D8A746]/35 bg-[#17264D] py-14 text-[#FFF9ED]">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#F2D58B] uppercase">
            03 / How Stars Work
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#FFF9ED] sm:text-3xl">
            Earn Free Stars Every Day — Or Top Up Once
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#FFF9ED]/85">
            Earn <strong>+1 ★</strong> for every note you leave and <strong>+1 ★</strong> each day
            you open a door (up to 3/day, 12 free lifetime). Need more for Frosted or Northern
            Lights wraps? Pick a one-time pack right inside the editor:
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
            {starPacks.map((pack) => {
              const isPopular = pack.badge === "Most Popular";
              const goldWraps = Math.floor(pack.starsGranted / 5);
              return (
                <div
                  key={pack.id}
                  className={`flex flex-col rounded-[20px] bg-[#FFF9ED] p-6 text-[#443B36] ${
                    isPopular ? "border-2 border-[#D8A746] shadow-2xl" : "border border-[#E5D6BB]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-[#B52D50]">
                      <Star className="h-4 w-4 fill-[#D8A746] text-[#D8A746]" />
                      {pack.starsGranted} Stars
                    </span>
                    {pack.badge && (
                      <span className="rounded-full bg-[#FFF3D9] px-2.5 py-0.5 text-[11px] font-bold text-[#A96B16]">
                        {pack.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-2 text-xl font-bold text-[#263044]">{pack.name}</h3>
                  <div className="font-display mt-1 text-3xl font-bold text-[#263044]">
                    {pack.priceDisplay}
                  </div>
                  <p className="text-xs text-[#85818A]">
                    {pack.anchorText} · {goldWraps} Gold Foil wraps
                  </p>
                  <p className="mt-3 flex-1 text-sm text-[#4B5563]">{pack.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 5: 04 / 6 Festive Themes Gallery (Warm Paper) */}
      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14 text-[#443B36]">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
            04 / Festive Themes
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#263044] sm:text-3xl">
            3 Free Themes + 3 Premium Themes ($4.99 One-Time)
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...FREE_THEMES, ...PREMIUM_THEMES].map((t) => (
              <div
                key={t.id}
                className="overflow-hidden rounded-[20px] border border-[#E5D6BB] bg-white"
              >
                <div className="h-24 w-full" style={{ background: t.swatch }} />
                <div className="flex items-center justify-between p-4">
                  <strong className="font-display text-lg text-[#263044]">{t.name}</strong>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      t.isPremium
                        ? "bg-[#FFF3D9] text-[#A96B16]"
                        : "bg-[#E8F4ED] text-[#237A57]"
                    }`}
                  >
                    {t.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 6: 05 / Guarantee & Refund Policy (Paper Deep) */}
      <section className="border-t border-[#E5D6BB] bg-[#F4EBDD] py-14 text-[#443B36]">
        <div className="site-container flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="mt-1 h-7 w-7 shrink-0 text-[#237A57]" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#263044]">
                14-Day Refund Guarantee &amp; Cross-Device Email Recovery
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">
                All optional payments are one-time Stripe transactions with zero auto-renewal.
                Unused Stars and unapplied upgrades qualify for a refund within 14 days under our{" "}
                <Link href="/refund-policy" className="font-bold text-[#B52D50] underline">
                  Refund Policy
                </Link>
                . Switched phones?{" "}
                <Link href="/recover-purchase" className="font-bold text-[#B52D50] underline">
                  Restore by email
                </Link>{" "}
                anytime.
              </p>
            </div>
          </div>
          <Link href="/#create-form" className="btn-primary shrink-0 no-underline">
            Start Free Calendar
          </Link>
        </div>
      </section>
    </>
  );
}
