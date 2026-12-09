"use client";

import Link from "next/link";
import { Check, Copy, ExternalLink, Lock, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { BirthdayCake2D } from "@/components/BirthdayCake2D";
import { BIRTHDAY_THEMES, type EventScene, type ThemeId } from "@/lib/constants";

interface CreatedResult {
  code: string;
  scene: EventScene;
  ownerName: string;
  mode: number;
  sharePath: string;
  managePath: string;
}

export function BirthdayCreator() {
  const [ownerName, setOwnerName] = useState("");
  const [scene, setScene] = useState<"birthday_wall" | "birthday_countdown">("birthday_wall");
  const [countdownDays, setCountdownDays] = useState<3 | 7 | 12>(7);
  const [birthdayDate, setBirthdayDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [theme, setTheme] = useState<ThemeId>("birthday_dream");
  const [pin, setPin] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [timezone, setTimezone] = useState("America/New_York");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedResult | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setTimezone(tz);
    } catch {
      // Fallback
    }
  }, []);

  const currentTheme = BIRTHDAY_THEMES.find((t) => t.id === theme) || BIRTHDAY_THEMES[0];
  const displayName = ownerName.trim() || "Maya";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!ownerName.trim()) {
      setError("Please enter the birthday star's name.");
      return;
    }
    if (pin.trim() && !/^\d{4,6}$/.test(pin.trim())) {
      setError("PIN must be 4–6 digits.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scene,
          ownerName: ownerName.trim(),
          mode: scene === "birthday_countdown" ? countdownDays : 1,
          startDate: birthdayDate,
          theme,
          timezone,
          pin: pin.trim() || undefined,
          honeypot,
        }),
      });
      const data = (await res.json()) as CreatedResult & { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not create your birthday page right now.");
        return;
      }
      setCreated(data);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyShare = async () => {
    if (!created) return;
    await navigator.clipboard.writeText(`${window.location.origin}${created.sharePath}`);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  return (
    <section
      style={{ background: currentTheme.heroBg }}
      className="py-8 text-[#75435E] transition-all duration-200 sm:py-12"
    >
      <div className="site-container grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.35fr_1fr]">
        {/* Left 60%: Interactive 2D Cake Live Preview */}
        <div>
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#C9547D] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Birthday Wish Wall &amp; Countdown · Free to Create
          </p>
          <h1 className="font-display m-0 text-[28px] leading-[1.12] font-bold tracking-tight text-[#75435E] sm:text-[38px]">
            Collect Birthday Wishes Friends Actually Keep
          </h1>
          <p className="mt-2.5 max-w-[560px] text-[15px] leading-relaxed text-[#75435E]/85">
            Gather everyone&apos;s notes on one private birthday page with an interactive
            candle-blowing cake. Zero accounts for friends, unlocked on the big day.
          </p>

          <div className="mt-5">
            <BirthdayCake2D recipientName={displayName} />
          </div>
        </div>

        {/* Right 40%: Warm Cream Birthday Create Form */}
        <aside
          id="create-birthday"
          className="rounded-[20px] border border-[#EBD5DF] bg-[#FFF9ED] p-5 text-[#443B36] shadow-xl sm:p-6"
        >
          {created ? (
            <div>
              <span className="inline-block rounded-full bg-[#E8F4ED] px-3 py-1 text-xs font-bold text-[#237A57]">
                Birthday Surprise Ready!
              </span>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#263044]">
                {created.ownerName}&apos;s Birthday Page Is Live
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5563]">
                Share the friend link so everyone can drop birthday wishes, and bookmark your
                private reveal link for the big day.
              </p>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-[#E5D6BB] bg-white p-3.5">
                  <p className="text-xs font-bold tracking-wide text-[#263044] uppercase">
                    1. Friend Wish Link (Public)
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-[#4B5563]">
                    {typeof window !== "undefined"
                      ? `${window.location.origin}${created.sharePath}`
                      : created.sharePath}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={copyShare}
                      className="btn-secondary !min-h-10 !px-3.5 !text-xs"
                    >
                      {copiedShare ? <Check className="h-4 w-4 text-[#237A57]" /> : <Copy className="h-4 w-4" />}
                      {copiedShare ? "Copied!" : "Copy Share Link"}
                    </button>
                    <Link
                      href={created.sharePath}
                      className="btn-secondary !min-h-10 !px-3.5 !text-xs no-underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Preview Friend View
                    </Link>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E8C77B] bg-[#FFF3D9]/55 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#A96B16] uppercase">
                    <Lock className="h-3.5 w-3.5" />
                    2. Private Reveal &amp; Manager Link
                  </p>
                  <Link
                    href={created.managePath}
                    className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-full border border-[#F4B6C8] bg-gradient-to-b from-[#EC91AD] to-[#C9547D] px-6 py-3 text-sm font-bold text-white no-underline shadow-md"
                  >
                    Open Birthday Reveal Page
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2 className="font-display m-0 text-[22px] font-bold text-[#75435E]">
                Create a Birthday Surprise
              </h2>
              <p className="mt-1 mb-4 text-xs text-[#4B5563]">
                Free to create · Friends leave wishes in 30 seconds with no signup.
              </p>

              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="mb-3.5">
                <label htmlFor="bdayName" className="mb-1.5 block text-xs font-bold text-[#263044]">
                  Birthday Star&apos;s Name
                </label>
                <input
                  id="bdayName"
                  type="text"
                  maxLength={40}
                  required
                  placeholder="e.g. Maya"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#EBD5DF] bg-white px-3.5 py-2.5 text-base text-[#443B36] focus:border-[#D86D92] focus:outline-none"
                />
              </div>

              <div className="mb-3.5">
                <span className="mb-1.5 block text-xs font-bold text-[#263044]">Surprise Style</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setScene("birthday_wall")}
                    className={`min-h-11 rounded-xl border text-xs font-semibold transition ${
                      scene === "birthday_wall"
                        ? "border-[#C9547D] bg-[#F6DCE8] text-[#75435E]"
                        : "border-[#EBD5DF] bg-white text-[#443B36]"
                    }`}
                  >
                    Wish Wall + 2D Cake
                  </button>
                  <button
                    type="button"
                    onClick={() => setScene("birthday_countdown")}
                    className={`min-h-11 rounded-xl border text-xs font-semibold transition ${
                      scene === "birthday_countdown"
                        ? "border-[#C9547D] bg-[#F6DCE8] text-[#75435E]"
                        : "border-[#EBD5DF] bg-white text-[#443B36]"
                    }`}
                  >
                    Birthday Countdown
                  </button>
                </div>
              </div>

              {scene === "birthday_countdown" && (
                <div className="mb-3.5">
                  <span className="mb-1.5 block text-xs font-bold text-[#263044]">Countdown Length</span>
                  <div className="grid grid-cols-3 gap-2">
                    {([3, 7, 12] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setCountdownDays(d)}
                        className={`min-h-10 rounded-xl border text-xs font-semibold ${
                          countdownDays === d
                            ? "border-[#C9547D] bg-[#F6DCE8] text-[#75435E]"
                            : "border-[#EBD5DF] bg-white text-[#443B36]"
                        }`}
                      >
                        {d} Days
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-3.5">
                <label htmlFor="bdayDate" className="mb-1.5 block text-xs font-bold text-[#263044]">
                  Birthday Reveal Date
                </label>
                <input
                  id="bdayDate"
                  type="date"
                  value={birthdayDate}
                  onChange={(e) => setBirthdayDate(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#EBD5DF] bg-white px-3.5 py-2 text-base text-[#443B36] focus:border-[#D86D92] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#85818A]">
                  Unlocks at midnight in <strong>{timezone}</strong> (pick today to test instant reveal!)
                </p>
              </div>

              <div className="mb-3.5">
                <span className="mb-1.5 block text-xs font-bold text-[#263044]">Theme</span>
                <div className="grid grid-cols-3 gap-2">
                  {BIRTHDAY_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className={`rounded-xl border-2 bg-white p-2 text-left ${
                        theme === t.id ? "border-[#C9547D]" : "border-[#EBD5DF]"
                      }`}
                    >
                      <div className="mb-1.5 h-5 w-full rounded-md" style={{ background: t.swatch }} />
                      <span className="block text-[11px] font-bold text-[#263044]">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="bdayPin" className="mb-1.5 block text-xs font-bold text-[#263044]">
                  Organizer PIN <span className="font-normal text-[#85818A]">(Optional)</span>
                </label>
                <input
                  id="bdayPin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="4–6 digits"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#EBD5DF] bg-white px-3.5 py-2.5 text-base text-[#443B36]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-3.5 rounded-xl border border-[#B4233C]/30 bg-[#FCEBED] px-3.5 py-2.5 text-xs font-semibold text-[#B4233C]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full border border-[#F4B6C8] bg-gradient-to-b from-[#EC91AD] to-[#C9547D] px-6 py-3 text-base font-bold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
              >
                {loading ? "Baking your surprise..." : "Create My Free Birthday Page"}
              </button>
            </form>
          )}
        </aside>
      </div>
    </section>
  );
}
