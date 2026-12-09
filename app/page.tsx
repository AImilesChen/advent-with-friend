import Link from "next/link";
import { FourStepsPhoneShowcase } from "@/components/FourStepsPhoneShowcase";
import { HeroCreator } from "@/components/HeroCreator";
import { HOMEPAGE_FAQS } from "@/lib/constants";

export default function HomePage() {
  return (
    <>
      {/* Band 1: Winter Wonderland Hero (60/40) */}
      <HeroCreator />

      {/* Band 2: Trust Strip (Winter Blue) */}
      <section
        aria-label="Key platform promises"
        className="border-y border-[#D8A746]/30 bg-[#263D70] py-4 text-[#FFF9ED]"
      >
        <div className="site-container grid grid-cols-1 gap-3 text-xs font-semibold sm:grid-cols-2 lg:grid-cols-4 sm:text-[13px]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#F2D58B]" />
            Free 24-Door &amp; 12-Day Calendars
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#F2D58B]" />
            No Account or App Required
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#F2D58B]" />
            One-Time Stripe Payments Only
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#F2D58B]" />
            14-Day Refund on Unused Stars
          </div>
        </div>
      </section>

      {/* Band 3: Visual 4-Step Phone Walkthrough (Warm Parchment) */}
      <FourStepsPhoneShowcase />

      {/* Band 4: 01 / Use Cases (Warm Paper) */}
      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14 sm:py-16">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">01 / Use Cases</p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#263044] sm:text-[32px]">
            Why Group-Chat Wishes Don&apos;t Stick (And What Friends Actually Open)
          </h2>
          <p className="mt-2 max-w-2xl text-base text-[#4B5563]">
            Built for holiday mornings, long-distance friendships, and year-round celebrations.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <article className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <span className="inline-block rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#237A57]">
                Available Now
              </span>
              <h3 className="font-display mt-2.5 text-xl font-bold text-[#263044]">
                Christmas Countdown
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                December flies by with generic &ldquo;Merry Christmas&rdquo; texts buried in busy
                chats by noon. Wake up to 24 sealed notes from your closest friends, unlocking one
                door at midnight in your timezone.
              </p>
            </article>

            <article className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <span className="inline-block rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#237A57]">
                Available Now
              </span>
              <h3 className="font-display mt-2.5 text-xl font-bold text-[#263044]">
                Long-Distance Friends &amp; Couples
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                Living miles apart makes holiday mornings feel quiet. Collect inside jokes, warm
                wishes, and optional Gold Foil wraps from friends in any country on one private page.
              </p>
            </article>

            <article className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <span className="inline-block rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#237A57]">
                Available Now
              </span>
              <h3 className="font-display mt-2.5 text-xl font-bold text-[#263044]">
                <Link href="/birthday" className="hover:text-[#B52D50] hover:underline">
                  Birthday Wish Wall &amp; 2D Cake
                </Link>
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                Passing a paper card around a group chat is messy, and half your friends forget to
                sign. Gather everyone&apos;s birthday notes on one reveal page with an interactive
                candle-blowing cake.
              </p>
            </article>

            <article className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <span className="inline-block rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#237A57]">
                Year-Round
              </span>
              <h3 className="font-display mt-2.5 text-xl font-bold text-[#263044]">
                Classmates, Teams &amp; Family
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                Group surprises stall when people have to download an app or verify an account.
                Invite 5 or 25 people with one link so anyone leaves a note in under a minute.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Band 5: 02 / Features (Paper Deep) */}
      <section className="border-t border-[#E5D6BB] bg-[#F4EBDD] py-14 sm:py-16">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">02 / Features</p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#263044] sm:text-[32px]">
            Built So Friends Actually Finish Filling Your Doors
          </h2>
          <p className="mt-2 max-w-2xl text-base text-[#4B5563]">
            Every detail removes friction for contributors while keeping the surprise intact for you.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-lg font-bold text-[#263044]">
                Zero-Signup Participation
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                Friends open your link inside Safari, Chrome, or social in-app browsers with no
                login wall. You get more filled doors because nobody drops off.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-lg font-bold text-[#263044]">
                Server-Enforced Midnight Locking
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                Unopened notes stay locked on the server until midnight in your timezone. You keep
                the real surprise—nobody can peek early.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-lg font-bold text-[#263044]">
                6 Festive Themes &amp; 3D Gift Shows
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                All 6 storybook backdrops and 8 3D stickers are included free, plus 5 free welcome
                Stars for Gold Foil—or upgrade any door with a 3D Snow Globe, Aurora Sleigh, or
                Grand Castle show.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-lg font-bold text-[#263044]">
                Cinema Reveal &amp; Keepsake PNG
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                Each unlocked door plays a smooth gift-unwrapping show with festive audio, displays
                the handwritten note, and lets you save a keepsake PNG or reply back.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <h3 className="font-display text-lg font-bold text-[#263044]">
                Cross-Browser Owner Password
              </h3>
              <p className="mt-2 text-[15px] text-[#4B5563]">
                Every calendar gets a private 8-character code and customizable password so you can
                open My Calendars on any phone or browser—no account required.
              </p>
            </div>
            <div className="flex flex-col justify-center rounded-[20px] border border-[#E5D6BB] bg-white p-6">
              <p className="text-xs font-bold tracking-wide text-[#85818A] uppercase">
                8 Free 3D Festive Stickers
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <img src="/assets/sticker-heart.png" alt="Heart sticker" width={40} height={40} />
                <img src="/assets/sticker-star.png" alt="Star sticker" width={40} height={40} />
                <img src="/assets/sticker-snowflake.png" alt="Snowflake sticker" width={40} height={40} />
                <img src="/assets/sticker-bell.png" alt="Bell sticker" width={40} height={40} />
                <img src="/assets/sticker-tree.png" alt="Tree sticker" width={40} height={40} />
                <img src="/assets/sticker-cocoa.png" alt="Cocoa sticker" width={40} height={40} />
                <img src="/assets/sticker-candy.png" alt="Candy sticker" width={40} height={40} />
                <img src="/assets/sticker-gift.png" alt="Gift sticker" width={40} height={40} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: 03 / Pricing (Midnight Navy Focus Band) */}
      <section id="pricing" className="border-t border-[#D8A746]/35 bg-[#17264D] py-14 text-[#FFF9ED] sm:py-16">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#F2D58B] uppercase">03 / Pricing</p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#FFF9ED] sm:text-[32px]">
            Start Free. Upgrade Any Door or Whole Calendar Anytime.
          </h2>
          <p className="mt-2 max-w-2xl text-base text-[#FFF9ED]/80">
            Creating a calendar and filling doors is free with no signup. Optional 3D gift reveal
            shows and the 24K Golden Calendar skin are one-time Stripe payments—never a subscription.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col rounded-[20px] border border-[#E5D6BB] bg-[#FFF9ED] p-5 text-[#443B36]">
              <div className="flex items-center justify-between gap-2">
                <span className="w-fit rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#237A57]">
                  Free to Start
                </span>
                <img
                  src="/assets/gifts/gift-crimson.webp"
                  alt="Classic Gift Box"
                  width={36}
                  height={36}
                  loading="lazy"
                  className="h-9 w-9 object-contain"
                />
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-[#263044]">Free Core</h3>
              <div className="font-display mt-1 text-3xl font-bold text-[#263044]">$0</div>
              <p className="text-xs text-[#4B5563]">No card or account required</p>
              <ul className="mt-4 mb-5 flex-1 space-y-2 text-sm text-[#4B5563]">
                <li>• 24-door &amp; 12-day calendars</li>
                <li>• All 6 festive themes &amp; 8 3D stickers</li>
                <li>• Classic wrap + 5 free Welcome ★</li>
                <li>• Daily timezone-locked reveals</li>
              </ul>
              <Link
                href="#create-form"
                className="btn-secondary w-full text-center text-sm whitespace-nowrap no-underline"
              >
                Create Free Calendar
              </Link>
            </div>

            <div className="flex flex-col rounded-[20px] border border-[#E5D6BB] bg-[#FFF9ED] p-5 text-[#443B36]">
              <div className="flex items-center justify-between gap-2">
                <span className="w-fit rounded-full bg-[#EAF1FA] px-2.5 py-0.5 text-[11px] font-bold text-[#315D91]">
                  Single-Door 3D
                </span>
                <img
                  src="/assets/gifts/gift-snowglobe.webp"
                  alt="Snow Globe 3D Gift"
                  width={36}
                  height={36}
                  loading="lazy"
                  className="h-9 w-9 object-contain"
                />
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-[#263044]">Snow Globe</h3>
              <div className="font-display mt-1 text-3xl font-bold text-[#263044]">$4.99</div>
              <p className="text-xs text-[#4B5563]">One-time · per door upgrade</p>
              <ul className="mt-4 mb-5 flex-1 space-y-2 text-sm text-[#4B5563]">
                <li>• 3D crystal snow globe reveal show</li>
                <li>• Falling snow &amp; winter chime audio</li>
                <li>• Downloadable PNG keepsake card</li>
                <li>• Preview the animation before paying</li>
              </ul>
              <Link
                href="/pricing"
                className="btn-secondary w-full text-center text-sm whitespace-nowrap no-underline"
              >
                See All Gift Tiers
              </Link>
            </div>

            <div className="flex flex-col rounded-[20px] border-2 border-[#D8A746] bg-[#FFF9ED] p-5 text-[#443B36] shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="w-fit rounded-full bg-[#FFF3D9] px-2.5 py-0.5 text-[11px] font-bold text-[#A96B16]">
                  Most Popular
                </span>
                <img
                  src="/assets/gifts/gift-gold.webp"
                  alt="Golden Calendar 24K Foil"
                  width={36}
                  height={36}
                  loading="lazy"
                  className="h-9 w-9 object-contain"
                />
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-[#263044]">Golden Calendar</h3>
              <div className="font-display mt-1 text-3xl font-bold text-[#263044]">$7.99</div>
              <p className="text-xs text-[#4B5563]">One-time · whole-calendar skin</p>
              <ul className="mt-4 mb-5 flex-1 space-y-2 text-sm text-[#4B5563]">
                <li>• Turns all 24 doors into 24K Gold Foil</li>
                <li>• Golden confetti reveal every morning</li>
                <li>• Owner or any friend can gift it</li>
                <li>• Live Preview Gold toggle inside</li>
              </ul>
              <Link
                href="#create-form"
                className="btn-primary w-full text-center text-sm whitespace-nowrap no-underline"
              >
                Create &amp; Preview Gold
              </Link>
            </div>

            <div className="flex flex-col rounded-[20px] border border-[#E5D6BB] bg-[#FFF9ED] p-5 text-[#443B36]">
              <div className="flex items-center justify-between gap-2">
                <span className="w-fit rounded-full bg-[#FCEBED] px-2.5 py-0.5 text-[11px] font-bold text-[#B52D50]">
                  Flagship 3D
                </span>
                <img
                  src="/assets/gifts/gift-castle.webp"
                  alt="Grand Castle 3D Gift"
                  width={36}
                  height={36}
                  loading="lazy"
                  className="h-9 w-9 object-contain"
                />
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-[#263044]">
                Aurora &amp; Castle
              </h3>
              <div className="font-display mt-1 text-3xl font-bold text-[#263044]">
                $9.99<span className="text-base font-semibold text-[#85818A]"> / $19.99</span>
              </div>
              <p className="text-xs text-[#4B5563]">One-time · luxury cinema shows</p>
              <ul className="mt-4 mb-5 flex-1 space-y-2 text-sm text-[#4B5563]">
                <li>• Aurora Sleigh ($9.99): reindeer &amp; lights</li>
                <li>• Grand Castle ($19.99): fireworks &amp; petals</li>
                <li>• Full-screen 3D show + festive fanfare</li>
                <li>• Downloadable PNG keepsake card</li>
              </ul>
              <Link
                href="/pricing"
                className="btn-secondary w-full text-center text-sm whitespace-nowrap no-underline"
              >
                View Full Pricing
              </Link>
            </div>
          </div>

          <p className="mt-5 text-xs text-[#FFF9ED]/75">
            One-time payments processed securely by Stripe. No auto-renewal or hidden subscriptions.
            Applicable taxes calculated at checkout. See our{" "}
            <Link href="/terms-of-service" className="text-[#F2D58B] underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/refund-policy" className="text-[#F2D58B] underline">
              Refund Policy
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Band 7: 04 / FAQ (Warm Paper) */}
      <section id="faq" className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-14 sm:py-16">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">04 / FAQ</p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#263044] sm:text-[32px]">
            Questions Before You Create Your Calendar
          </h2>

          <div className="mt-6 grid max-w-3xl gap-3">
            {HOMEPAGE_FAQS.map((item, idx) => (
              <details
                key={item.q}
                open={idx === 0}
                className="rounded-2xl border border-[#E5D6BB] bg-white px-5 py-4"
              >
                <summary className="cursor-pointer list-none text-base font-bold text-[#263044]">
                  {item.q}
                </summary>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5563]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Band 8: 06 / Final CTA (Paper Deep) */}
      <section className="border-t border-[#E5D6BB] bg-[#F4EBDD] py-14 sm:py-16">
        <div className="site-container">
          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
            05 / Get Started
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#263044] sm:text-[32px]">
            Start a Holiday Tradition Your Friends Will Actually Open
          </h2>
          <p className="mt-2 max-w-2xl text-base text-[#4B5563]">
            Skip holiday texts that vanish in five minutes. Create your 24-door calendar free, share
            one link, and open a real surprise every morning in December.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href="#create-form" className="btn-primary no-underline">
              Create My Free Calendar
            </Link>
            <span className="text-xs text-[#4B5563]">
              No account needed · Share in one click · Free to create
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
