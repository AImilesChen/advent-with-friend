import Link from "next/link";

const MINI_GIFTS = [
  "/assets/gifts/gift-gold.webp",
  "/assets/gifts/gift-sapphire.webp",
  "/assets/gifts/gift-emerald.webp",
  "/assets/gifts/gift-amethyst.webp",
  "/assets/gifts/gift-crimson.webp",
  "/assets/gifts/gift-frost.webp",
];

const FILLED_FRIENDS = ["Lily", "Noah", "Maya", "Alex", "Secret", "Jake"];

const FAIRY_COLORS = [
  "#F59E0B",
  "#EC4899",
  "#38BDF8",
  "#34D399",
  "#FBBF24",
  "#A78BFA",
  "#FB7185",
  "#60A5FA",
  "#4ADE80",
  "#F472B6",
  "#FCD34D",
  "#818CF8",
];

const MINI_STICKERS = [
  { id: "heart", src: "/assets/sticker-heart.png", alt: "Heart" },
  { id: "star", src: "/assets/sticker-star.png", alt: "Star" },
  { id: "snowflake", src: "/assets/sticker-snowflake.png", alt: "Snowflake" },
  { id: "bell", src: "/assets/sticker-bell.png", alt: "Bell" },
  { id: "tree", src: "/assets/sticker-tree.png", alt: "Tree" },
  { id: "gift", src: "/assets/sticker-gift.png", alt: "Gift" },
];

const STEPS = [
  {
    num: 1,
    title: "Make your calendar",
    desc: "Type your name, pick Starlight Eve, Fireside Lodge, or any of 6 festive backdrops, and tap Create. Ready in 15 seconds.",
  },
  {
    num: 2,
    title: "Share one link",
    desc: "Drop your link in WhatsApp, group chats, or your bio—or share your calendar code. Friends join with zero signup.",
  },
  {
    num: 3,
    title: "Friends fill the doors",
    desc: "Each friend picks an open door, chooses a 3D sticker and free or luxury gift wrap, and seals a note up to 200 characters.",
  },
  {
    num: 4,
    title: "Open a door every day",
    desc: "From December 1 to 24, tap today's door to watch the reveal and read the secret note behind it. Future doors stay locked.",
  },
];

function PhoneShell({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div
      aria-label={label}
      className="relative mx-auto flex aspect-[9/18.4] w-full max-w-[270px] flex-col overflow-hidden rounded-[34px] border-[7px] border-[#1A1F2E] bg-[#14234A] text-left shadow-[0_22px_45px_-16px_rgba(20,30,58,0.45)] ring-1 ring-black/10 select-none"
    >
      {/* Dynamic Island notch */}
      <div className="pointer-events-none relative z-20 flex justify-center pt-2 pb-1">
        <div className="h-[14px] w-[62px] rounded-full bg-[#090C14]" />
      </div>
      <div className="flex flex-1 flex-col overflow-hidden px-2.5 pb-2.5">{children}</div>
    </div>
  );
}

export function FourStepsPhoneShowcase() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="four-steps-heading"
      className="border-t border-[#E5D6BB] bg-[#FAF3E8] py-14 sm:py-20"
    >
      <div className="site-container">
        <div className="max-w-2xl">
          <h2
            id="four-steps-heading"
            className="font-display text-3xl leading-[1.12] font-bold tracking-tight text-[#263044] sm:text-[42px]"
          >
            Four steps to an advent calendar full of notes
          </h2>
          <p className="mt-3 text-[15px] text-[#6B5E53] sm:text-base">
            These are real phone screens from the calendar, showing how you create, share, fill, and
            unwrap one surprise a day.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* STEP 1 PHONE */}
          <div className="flex flex-col">
            <PhoneShell label="Step 1: Make your calendar on mobile">
              <div className="mt-0.5 text-center">
                <p className="font-display text-[13px] font-bold tracking-tight text-[#FFF9ED]">
                  Advent With Friends
                </p>
                <p className="text-[7.5px] text-[#F2D58B]/90">
                  24 gifts for your friends to fill · free, no signup
                </p>
              </div>

              {/* Mini 6x4 Wooden Gift Cabinet */}
              <div className="mt-2 rounded-[10px] border-2 border-[#8D5B34] bg-[#192A56] p-1.5 shadow-inner">
                <div className="grid grid-cols-6 gap-1">
                  {Array.from({ length: 24 }, (_, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col items-center justify-center rounded-[4px] bg-[#101D3D]/80 py-0.5"
                    >
                      <img
                        src={MINI_GIFTS[idx % MINI_GIFTS.length]}
                        alt=""
                        width={22}
                        height={22}
                        loading="lazy"
                        className="h-[19px] w-[19px] object-contain"
                      />
                      <span className="-mt-0.5 rounded bg-white/95 px-1 text-[5.5px] leading-tight font-bold text-[#263044]">
                        {idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mini Creator Form Card */}
              <div className="mt-2.5 flex flex-1 flex-col justify-between rounded-[14px] border border-[#E5D6BB] bg-[#FFF9ED] p-2.5 text-[#443B36] shadow-md">
                <div>
                  <p className="text-[7.5px] font-bold text-[#4B5563]">
                    Your name (friends see this)
                  </p>
                  <div className="mt-1 rounded-lg border border-[#D8C7AB] bg-white px-2 py-1.5 text-[9.5px] font-semibold text-[#263044]">
                    Emma
                  </div>

                  <p className="mt-2 text-[7px] font-bold tracking-wide text-[#6B7280] uppercase">
                    Backdrop &amp; Mood
                  </p>
                  <div className="mt-1 grid grid-cols-3 gap-1 text-center text-[7px] font-bold">
                    <span className="rounded-md border border-[#B52D50] bg-[#FCEBED] py-1 text-[#B52D50]">
                      Starlight
                    </span>
                    <span className="rounded-md border border-[#E5D6BB] bg-white py-1 text-[#4B5563]">
                      Fireside
                    </span>
                    <span className="rounded-md border border-[#E5D6BB] bg-white py-1 text-[#4B5563]">
                      Velvet
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 rounded-full bg-gradient-to-b from-[#DF496D] to-[#B52D50] py-1.5 text-center text-[8.5px] font-bold text-white shadow">
                  Create my calendar link
                </div>
              </div>
            </PhoneShell>

            <StepCaption step={STEPS[0]} />
          </div>

          {/* STEP 2 PHONE */}
          <div className="flex flex-col">
            <PhoneShell label="Step 2: Share one link with friends">
              <div className="flex items-center justify-between text-[7.5px] text-[#FFF9ED]/80">
                <span>6 of 24 doors filled</span>
                <span className="text-[#F2D58B]">My Calendars</span>
              </div>

              {/* Mini Cabinet: Top Row Filled, Others Open */}
              <div className="mt-1.5 rounded-[10px] border-2 border-[#8D5B34] bg-[#192A56] p-1.5">
                <div className="grid grid-cols-6 gap-1">
                  {Array.from({ length: 24 }, (_, idx) => {
                    const isFilled = idx < 6;
                    return (
                      <div
                        key={idx}
                        className={`flex h-[27px] flex-col items-center justify-center rounded-[4px] ${
                          isFilled
                            ? "border border-[#F2D58B]/50 bg-[#1B3166]"
                            : "border border-dashed border-white/15 bg-[#101D3D]/60"
                        }`}
                      >
                        {isFilled ? (
                          <>
                            <img
                              src={MINI_GIFTS[idx % MINI_GIFTS.length]}
                              alt=""
                              width={18}
                              height={18}
                              loading="lazy"
                              className="h-[16px] w-[16px] object-contain"
                            />
                            <span className="max-w-full truncate rounded bg-white/95 px-0.5 text-[5px] leading-tight font-bold text-[#263044]">
                              {FILLED_FRIENDS[idx]}
                            </span>
                          </>
                        ) : (
                          <span className="text-[7px] font-semibold text-white/45">{idx + 1}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Owner Share Panel */}
              <div className="mt-2 flex flex-1 flex-col justify-between rounded-[14px] border border-[#E5D6BB] bg-[#FFF9ED] p-2.5 text-[#443B36] shadow-md">
                <div>
                  <div className="rounded-lg border border-[#F4C2CD] bg-[#FFF1F4] p-2">
                    <p className="font-display text-[9.5px] font-bold text-[#263044]">
                      6 doors filled so far
                    </p>
                    <p className="mt-0.5 text-[7px] leading-snug text-[#4B5563]">
                      Door 1 opens Dec 1. Share your link so friends can fill the rest.
                    </p>
                  </div>

                  {/* Mini Fairy Lights */}
                  <div className="mt-2 flex items-center justify-between px-1">
                    {FAIRY_COLORS.map((color, i) => (
                      <span
                        key={i}
                        style={{
                          backgroundColor: i < 6 ? color : "#DDD2BE",
                          boxShadow: i < 6 ? `0 0 4px ${color}` : "none",
                        }}
                        className="h-1.5 w-1.5 rounded-full"
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-center text-[6.5px] font-semibold text-[#6B7280]">
                    6 / 24 doors filled · 18 still open
                  </p>

                  <div className="mt-2 rounded-full bg-gradient-to-b from-[#DF496D] to-[#B52D50] py-1.5 text-center text-[8.5px] font-bold text-white shadow">
                    Send my calendar to friends
                  </div>

                  <div className="mt-1.5 grid grid-cols-3 gap-1 text-center text-[7px] font-bold text-[#263044]">
                    <span className="rounded-md border border-[#E5D6BB] bg-white py-1">Copy</span>
                    <span className="rounded-md border border-[#E5D6BB] bg-white py-1">
                      WhatsApp
                    </span>
                    <span className="rounded-md border border-[#E5D6BB] bg-white py-1">Code</span>
                  </div>
                </div>

                <div className="mt-1.5 rounded-lg border border-[#E5D6BB] bg-white px-2 py-1 text-center text-[6.5px] text-[#4B5563]">
                  Code: <strong className="font-mono text-[#263044]">em74k9p2</strong> · Pass:{" "}
                  <strong className="font-mono text-[#B52D50]">SNOW42</strong>
                </div>
              </div>
            </PhoneShell>

            <StepCaption step={STEPS[1]} />
          </div>

          {/* STEP 3 PHONE */}
          <div className="flex flex-col">
            <PhoneShell label="Step 3: Friends fill a door with sticker, wrap and note">
              {/* Top Mini Cabinet showing Door 7 selected */}
              <div className="rounded-[10px] border-2 border-[#8D5B34] bg-[#192A56] p-1.5">
                <div className="grid grid-cols-6 gap-1">
                  {Array.from({ length: 12 }, (_, idx) => {
                    const day = idx + 1;
                    const isFilled = idx < 6;
                    const isSelected = day === 7;
                    return (
                      <div
                        key={day}
                        className={`flex h-[24px] flex-col items-center justify-center rounded-[4px] ${
                          isSelected
                            ? "border-[1.5px] border-[#F2D58B] bg-[#243B73] shadow-[0_0_8px_rgba(242,213,139,0.45)]"
                            : isFilled
                            ? "border border-[#F2D58B]/40 bg-[#1B3166]"
                            : "border border-dashed border-white/15 bg-[#101D3D]/60"
                        }`}
                      >
                        {isFilled ? (
                          <img
                            src={MINI_GIFTS[idx % MINI_GIFTS.length]}
                            alt=""
                            width={16}
                            height={16}
                            loading="lazy"
                            className="h-[15px] w-[15px] object-contain"
                          />
                        ) : (
                          <span
                            className={`text-[7.5px] font-bold ${
                              isSelected ? "text-[#F2D58B]" : "text-white/55"
                            }`}
                          >
                            {day}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Friend Composer Card */}
              <div className="mt-2 flex flex-1 flex-col justify-between rounded-[14px] border border-[#E5D6BB] bg-[#FFF9ED] p-2.5 text-[#443B36] shadow-md">
                <div>
                  <p className="text-[8.5px] font-bold text-[#263044]">
                    Door 7 for Emma{" "}
                    <span className="font-normal text-[#6B7280]">· unlocks Dec 7</span>
                  </p>

                  {/* 3D Stickers Row */}
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    {MINI_STICKERS.map((s, idx) => (
                      <span
                        key={s.id}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border bg-white ${
                          idx === 0
                            ? "border-[#B52D50] bg-[#FCEBED] ring-1 ring-[#B52D50]/30"
                            : "border-[#E5D6BB]"
                        }`}
                      >
                        <img src={s.src} alt={s.alt} width={14} height={14} loading="lazy" />
                      </span>
                    ))}
                  </div>

                  {/* Mini 3-Gift Style Preview */}
                  <div className="mt-1.5 grid grid-cols-3 gap-1 text-center">
                    <div className="flex flex-col items-center rounded-lg border border-[#B52D50] bg-[#FFF5F7] py-1">
                      <img
                        src="/assets/gifts/gift-crimson.webp"
                        alt=""
                        width={16}
                        height={16}
                        loading="lazy"
                        className="h-4 w-4 object-contain"
                      />
                      <span className="text-[6px] font-bold text-[#237A57]">Free</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-[#E5D6BB] bg-[#FFFBEF] py-1">
                      <img
                        src="/assets/gifts/gift-gold.webp"
                        alt=""
                        width={16}
                        height={16}
                        loading="lazy"
                        className="h-4 w-4 object-contain"
                      />
                      <span className="text-[6px] font-bold text-[#9A5B13]">★ 5</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-[#E5D6BB] bg-[#F3FAFF] py-1">
                      <img
                        src="/assets/gifts/gift-snowglobe.webp"
                        alt=""
                        width={16}
                        height={16}
                        loading="lazy"
                        className="h-4 w-4 object-contain"
                      />
                      <span className="text-[6px] font-bold text-[#B52D50]">3D Show</span>
                    </div>
                  </div>

                  {/* From + Message */}
                  <p className="mt-1.5 text-[7px] font-bold text-[#4B5563]">From</p>
                  <div className="mt-0.5 rounded-md border border-[#E5D6BB] bg-white px-2 py-1 text-[8.5px] font-semibold text-[#263044]">
                    Ava
                  </div>

                  <p className="mt-1.5 text-[7px] font-bold text-[#4B5563]">Note for Emma</p>
                  <div className="mt-0.5 rounded-md border border-[#E5D6BB] bg-white px-2 py-1.5 text-[8px] leading-snug text-[#263044]">
                    Merry Christmas! Movie night at mine on the 20th?
                  </div>
                </div>

                <div className="mt-2 rounded-full bg-gradient-to-b from-[#DF496D] to-[#B52D50] py-1.5 text-center text-[8.5px] font-bold text-white shadow">
                  Seal Door 7 (Free)
                </div>
              </div>
            </PhoneShell>

            <StepCaption step={STEPS[2]} />
          </div>

          {/* STEP 4 PHONE */}
          <div className="flex flex-col">
            <PhoneShell label="Step 4: Open a door every day to reveal the keepsake letter">
              <div className="flex items-center justify-between text-[7.5px] text-[#FFF9ED]">
                <strong className="font-display">Emma&apos;s Calendar</strong>
                <span className="text-[#F2D58B] underline">My Calendars</span>
              </div>

              {/* Mini Cabinet: Doors 1-6 Opened, Door 7 Today */}
              <div className="mt-1.5 rounded-[10px] border-2 border-[#8D5B34] bg-[#192A56] p-1.5">
                <div className="grid grid-cols-6 gap-1">
                  {Array.from({ length: 18 }, (_, idx) => {
                    const day = idx + 1;
                    const isOpened = idx < 6;
                    const isToday = day === 7;
                    return (
                      <div
                        key={day}
                        className={`flex h-[24px] flex-col items-center justify-center rounded-[4px] ${
                          isOpened
                            ? "border border-[#F2D58B] bg-[#FFF9ED] text-[#263044]"
                            : isToday
                            ? "border-[1.5px] border-[#F2D58B] bg-[#243B73] text-[#F2D58B]"
                            : "border border-dashed border-white/15 bg-[#101D3D]/60 text-white/40"
                        }`}
                      >
                        <span className="text-[7px] leading-none font-bold">{day}</span>
                        {isOpened && (
                          <span className="mt-0.5 max-w-full truncate px-0.5 text-[4.5px] font-semibold text-[#6B7280]">
                            {FILLED_FRIENDS[idx]}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Today banner + Opened Keepsake Note Card */}
              <div className="mt-2 flex flex-1 flex-col justify-between rounded-[14px] border border-[#E5D6BB] bg-[#FFF9ED] p-2.5 text-[#443B36] shadow-md">
                <div>
                  <div className="rounded-lg border border-[#F4C2CD] bg-[#FFF1F4] px-2 py-1.5">
                    <p className="font-display text-[9px] font-bold text-[#263044]">
                      🎁 Today is Door 7
                    </p>
                    <p className="text-[6.5px] text-[#4B5563]">
                      Tap any unlocked door to replay its reveal show.
                    </p>
                  </div>

                  {/* Opened Letter Keepsake */}
                  <div className="mt-2 rounded-xl border-2 border-[#E6B951] bg-white p-2.5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[7.5px] font-extrabold tracking-wide text-[#B52D50] uppercase">
                        Door 2 · From Noah
                      </span>
                      <img
                        src="/assets/sticker-star.png"
                        alt="Star"
                        width={14}
                        height={14}
                        loading="lazy"
                      />
                    </div>
                    <p className="font-hand mt-1.5 text-[13px] leading-snug text-[#263044]">
                      Remember the snowman we built? Worst snowman ever. Best day.
                    </p>
                    <div className="mt-2 flex items-center justify-between border-t border-[#F4EBDD] pt-1.5 text-[6.5px]">
                      <span className="font-semibold text-[#9A5B13]">✨ Keepsake PNG</span>
                      <span className="font-bold text-[#B52D50]">Close</span>
                    </div>
                  </div>
                </div>

                <p className="mt-1.5 text-center text-[6.5px] text-[#85818A]">
                  Doors 8–24 stay sealed until their day
                </p>
              </div>
            </PhoneShell>

            <StepCaption step={STEPS[3]} />
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link href="/#create" className="btn-primary no-underline">
            Create Your Calendar Free
          </Link>
        </div>
      </div>
    </section>
  );
}

function StepCaption({ step }: { step: { num: number; title: string; desc: string } }) {
  return (
    <div className="mt-5 flex items-start gap-2.5">
      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#E5D6BB] bg-[#FFFDF8] text-xs font-extrabold text-[#B52D50] shadow-xs">
        {step.num}
      </span>
      <div>
        <h3 className="font-display text-[17px] leading-snug font-bold text-[#263044]">
          {step.title}
        </h3>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[#5C534A]">{step.desc}</p>
      </div>
    </div>
  );
}
