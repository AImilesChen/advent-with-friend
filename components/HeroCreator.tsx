"use client";

import Link from "next/link";
import { Check, ChevronDown, Copy, ExternalLink, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { FREE_THEMES, type ThemeId } from "@/lib/constants";

const DOOR_COLORS = [
  { bg: "bg-[#B52D50]", pattern: "gift-pattern-dots" },
  { bg: "bg-[#267456]", pattern: "gift-pattern-stripes" },
  { bg: "bg-[#477CA4]", pattern: "gift-pattern-dots" },
  { bg: "bg-[#8D5B9E]", pattern: "gift-pattern-stripes" },
  { bg: "bg-[#C93B5B]", pattern: "gift-pattern-dots" },
  { bg: "bg-[#D8A746]", pattern: "gift-pattern-stripes" },
];
const SAMPLE_FILLED = new Set([1, 3, 7, 12, 18, 24]);

const BOARD_BACKING: Record<ThemeId, string> = {
  snowy: "bg-[#192D58]",
  gingerbread: "bg-[#442516]",
  candy: "bg-[#6E1A32]",
  aurora_night: "bg-[#163640]",
  royal_palace: "bg-[#3C193B]",
  golden_christmas: "bg-[#4D3414]",
  birthday_dream: "bg-[#75435E]",
  champagne_glow: "bg-[#40352F]",
  lavender_party: "bg-[#4E3866]",
};

interface CreatedResult {
  code: string;
  ownerName: string;
  mode: number;
  sharePath: string;
  managePath: string;
}

const FAIRY_LIGHTS = [
  { x: "5%", color: "#F2D58B" },
  { x: "13%", color: "#F66A80" },
  { x: "21%", color: "#5BD6A3" },
  { x: "29%", color: "#7CC4FA" },
  { x: "37%", color: "#F2D58B" },
  { x: "45%", color: "#D8B8E8" },
  { x: "53%", color: "#F66A80" },
  { x: "61%", color: "#F2D58B" },
  { x: "69%", color: "#5BD6A3" },
  { x: "77%", color: "#7CC4FA" },
  { x: "85%", color: "#F66A80" },
  { x: "93%", color: "#F2D58B" },
];

export function HeroCreator({
  defaultHeading = "Advent With Friends",
  defaultSubhead = "24 gifts for your friends to fill · free, no signup, unlocks daily",
}: {
  defaultHeading?: string;
  defaultSubhead?: string;
}) {
  const [ownerName, setOwnerName] = useState("");
  const [mode, setMode] = useState<24 | 12>(24);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [theme, setTheme] = useState<ThemeId>("snowy");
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
      // Fallback stays America/New_York
    }
  }, []);

  const currentTheme = FREE_THEMES.find((t) => t.id === theme) || FREE_THEMES[0];
  const displayName = ownerName.trim() || "Emma";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!ownerName.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (pin.trim() && !/^\d{4,6}$/.test(pin.trim())) {
      setError("PIN must be 4–6 digits.");
      return;
    }

    setLoading(true);
    trackEvent("hero_cta_click", { location: "hero", mode, theme });

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName: ownerName.trim(),
          mode,
          startDate: mode === 12 ? startDate : undefined,
          theme,
          timezone,
          pin: pin.trim() || undefined,
          honeypot,
        }),
      });
      const data = (await res.json()) as CreatedResult & { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not create your calendar right now.");
        return;
      }
      setCreated(data);
      trackEvent("calendar_created", { mode, theme });

      try {
        const saved = JSON.parse(window.localStorage.getItem("awf_my_calendars") || "[]");
        saved.unshift({
          code: data.code,
          ownerName: data.ownerName,
          managePath: data.managePath,
          sharePath: data.sharePath,
          createdAt: new Date().toISOString(),
        });
        window.localStorage.setItem("awf_my_calendars", JSON.stringify(saved.slice(0, 10)));
      } catch {
        // Ignore storage errors
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyShare = async () => {
    if (!created) return;
    const url = `${window.location.origin}${created.sharePath}`;
    await navigator.clipboard.writeText(url);
    setCopiedShare(true);
    trackEvent("share_link_copied", { location: "hero_success" });
    setTimeout(() => setCopiedShare(false), 2500);
  };

  return (
    <section
      id="top"
      style={{ background: currentTheme.heroBg }}
      className="relative flex min-h-[calc(100vh-64px)] flex-col justify-between overflow-hidden pt-8 pb-6 text-[#FFF9ED] transition-all duration-300"
    >
      {/* Layer 1: Top Glowing Fairy Lights String (PRD 26.3.1) */}
      <div className="pointer-events-none absolute top-0 right-0 left-0 h-10 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="h-8 w-full opacity-55">
          <path
            d="M0 4 Q150 26 300 8 T600 10 T900 8 T1200 4"
            fill="none"
            stroke="#D8A746"
            strokeWidth="1.5"
          />
        </svg>
        {FAIRY_LIGHTS.map((bulb, i) => (
          <span
            key={i}
            style={{
              left: bulb.x,
              top: i % 2 === 0 ? "11px" : "16px",
              background: bulb.color,
              boxShadow: `0 0 12px 3px ${bulb.color}`,
            }}
            className="absolute h-2.5 w-2.5 rounded-full opacity-90"
          />
        ))}
      </div>

      {/* Layer 2: Starry Night & Soft Snow Dots */}
      <div className="hero-snow-dots pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Layer 3: Winter Mountains, Snow Hills & Pine Trees Scenery at Bottom (PRD 26.3.1) */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-32 w-full sm:h-44"
      >
        {/* Distant mountains */}
        <path
          d="M0 165 L190 78 L370 145 L580 62 L810 140 L1050 70 L1270 132 L1440 86 L1440 220 L0 220 Z"
          fill="#263D70"
          opacity="0.58"
        />
        {/* Mid-ground rolling snow hills */}
        <path
          d="M0 185 Q320 132 680 176 T1440 164 L1440 220 L0 220 Z"
          fill="#DCE6F2"
          opacity="0.22"
        />
        <path
          d="M0 202 Q420 168 860 198 T1440 186 L1440 220 L0 220 Z"
          fill="#EAF0F8"
          opacity="0.32"
        />
        {/* Left & right foreground pine trees */}
        <g fill="#174D3D" opacity="0.88">
          <polygon points="48,215 78,128 108,215" />
          <polygon points="94,218 118,150 142,218" fill="#267456" />
          <polygon points="1310,218 1336,144 1362,218" fill="#267456" />
          <polygon points="1352,216 1384,122 1416,216" />
        </g>
      </svg>

      {/* Main Content Stage */}
      <div className="site-container relative z-10 my-auto grid grid-cols-1 items-center gap-8 py-4 lg:grid-cols-[1.58fr_1fr]">
        {/* Left ~62%: Bold Festive Title + Wooden-Framed 24-Door Gift Board */}
        <div>
          <h1
            className="font-display m-0 text-3xl leading-[1.1] font-bold tracking-tight text-[#FFF9ED] sm:text-[42px]"
            style={{ textShadow: "0 2px 14px rgba(10,16,34,0.45)" }}
          >
            {defaultHeading}
          </h1>
          <p className="mt-2 text-base font-semibold text-[#F2D58B] sm:text-[17px]">
            {defaultSubhead}
          </p>

          <div
            className={`wood-frame mt-4 rounded-[22px] p-4 sm:p-5 ${
              BOARD_BACKING[theme] || "bg-[#192D58]"
            }`}
            aria-label="Interactive calendar preview"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FFF9ED]/90">
              <strong className="font-display text-base text-[#FFF9ED]">
                {displayName}&apos;s Advent Calendar
              </strong>
              <span className="rounded-full bg-black/25 px-2.5 py-0.5 font-semibold text-[#F2D58B]">
                {currentTheme.name} · {mode} Doors
              </span>
            </div>

            <div
              className={
                mode === 24
                  ? "grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3"
                  : "grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-3.5"
              }
            >
              {Array.from({ length: mode }, (_, idx) => {
                const day = idx + 1;
                const isLast = day === mode;
                const palette = DOOR_COLORS[idx % DOOR_COLORS.length];
                const isSampleFilled = SAMPLE_FILLED.has(day);
                return (
                  <div
                    key={day}
                    className={`gift-door-tile ${
                      isLast
                        ? "bg-gradient-to-br from-[#F6DF98] via-[#D8A746] to-[#B5822E]"
                        : `${palette.bg} ${palette.pattern}`
                    } flex aspect-square flex-col items-center justify-center`}
                  >
                    {/* Tiny festive bow accent on top */}
                    <span
                      aria-hidden="true"
                      className="absolute top-1 left-1/2 z-10 h-2 w-5 -translate-x-1/2 rounded-full bg-[#F2D58B]/90 shadow-sm"
                    />
                    {/* Cream paper day tag */}
                    <span className="font-display relative z-10 rounded-md border border-[#E5D6BB] bg-[#FFF9ED] px-2.5 py-0.5 text-base font-bold text-[#263044] shadow">
                      {day}
                    </span>
                    {isSampleFilled && (
                      <span className="relative z-10 mt-1 rounded bg-[#17264D]/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-[#F2D58B] uppercase">
                        Filled
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right ~38%: Warm Paper Create Form */}
        <aside
          id="create-form"
          className="rounded-[22px] border-2 border-[#E5D6BB] bg-[#FFF9ED] p-6 text-[#443B36] shadow-2xl"
          aria-label="Create your calendar form"
        >
          {created ? (
            <div>
              <span className="inline-block rounded-full bg-[#E8F4ED] px-3 py-1 text-xs font-bold text-[#237A57]">
                Calendar Ready!
              </span>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#263044]">
                {created.ownerName}&apos;s {created.mode}-Door Calendar Is Live
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5563]">
                Send the friend link below so people can start filling your doors, and bookmark your
                private manager link to open notes each day.
              </p>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-[#E5D6BB] bg-white p-3.5">
                  <p className="text-xs font-bold tracking-wide text-[#263044] uppercase">
                    1. Friend Share Link (Public)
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
                      {copiedShare ? (
                        <Check className="h-4 w-4 text-[#237A57]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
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

                <div className="rounded-xl border border-[#D8A746] bg-[#FFF3D9]/55 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#A96B16] uppercase">
                    <Lock className="h-3.5 w-3.5" />
                    2. Your Private Manager Link (Bookmark This)
                  </p>
                  <p className="mt-1 text-xs text-[#443B36]">
                    Keep this link private—anyone with it can open your unlocked notes and manage
                    your calendar.
                  </p>
                  <Link
                    href={created.managePath}
                    className="btn-primary mt-3 w-full text-center text-sm no-underline"
                  >
                    Open My Manager Dashboard
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2 className="font-display m-0 text-2xl font-bold text-[#263044]">
                Create Your Calendar
              </h2>
              <p className="mt-1 mb-4 text-sm text-[#4B5563]">
                Share one link—friends drop secret notes with zero signup.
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

              <div className="mb-4">
                <label htmlFor="ownerName" className="mb-1.5 block text-sm font-bold text-[#263044]">
                  Your Name
                </label>
                <input
                  id="ownerName"
                  type="text"
                  maxLength={40}
                  required
                  placeholder="e.g. Emma"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-[#E5D6BB] bg-white px-4 py-2.5 text-base text-[#443B36] placeholder:text-[#9A938B] focus:border-[#B58B45] focus:ring-2 focus:ring-[#D8A746]/25 focus:outline-none"
                />
              </div>

              <div className="mb-4">
                <span className="mb-1.5 block text-sm font-bold text-[#263044]">Calendar Mode</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMode(24)}
                    className={`min-h-11 rounded-xl border text-xs font-semibold transition ${
                      mode === 24
                        ? "border-[#B52D50] bg-[#FCEBED] text-[#8F1D3A]"
                        : "border-[#E5D6BB] bg-white text-[#443B36]"
                    }`}
                  >
                    24 Doors (Dec 1–24)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode(12)}
                    className={`min-h-11 rounded-xl border text-xs font-semibold transition ${
                      mode === 12
                        ? "border-[#B52D50] bg-[#FCEBED] text-[#8F1D3A]"
                        : "border-[#E5D6BB] bg-white text-[#443B36]"
                    }`}
                  >
                    12 Days (Custom)
                  </button>
                </div>
              </div>

              {mode === 12 && (
                <div className="mb-4">
                  <label htmlFor="startDate" className="mb-1.5 block text-sm font-bold text-[#263044]">
                    Start Date (12-Day Countdown)
                  </label>
                  <input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#E5D6BB] bg-white px-3.5 py-2 text-base text-[#443B36] focus:border-[#B58B45] focus:outline-none"
                  />
                </div>
              )}

              <div className="mb-4">
                <span className="mb-1.5 block text-sm font-bold text-[#263044]">Choose a Theme</span>
                <div className="grid grid-cols-3 gap-2">
                  {FREE_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className={`rounded-xl border-2 bg-white p-2 text-left transition ${
                        theme === t.id
                          ? "border-[#B52D50] ring-2 ring-[#B52D50]/15"
                          : "border-[#E5D6BB]"
                      }`}
                    >
                      <div
                        className="mb-1.5 h-5 w-full rounded-md"
                        style={{ background: t.swatch }}
                      />
                      <span className="block text-xs font-bold text-[#263044]">{t.name}</span>
                      <span className="text-[11px] font-semibold text-[#237A57]">{t.badge}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="organizerPin" className="mb-1.5 block text-sm font-bold text-[#263044]">
                  Organizer PIN <span className="font-normal text-[#85818A]">(Optional)</span>
                </label>
                <input
                  id="organizerPin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="4–6 digits to protect your manager link"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#E5D6BB] bg-white px-3.5 py-2.5 text-base text-[#443B36] placeholder:text-[#9A938B] focus:border-[#B58B45] focus:ring-2 focus:ring-[#D8A746]/25 focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-[#85818A]">
                  Doors unlock at midnight in your timezone: <strong>{timezone}</strong>
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-3.5 rounded-xl border border-[#B4233C]/30 bg-[#FCEBED] px-3.5 py-2.5 text-xs font-semibold text-[#B4233C]"
                >
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? "Wrapping your calendar..." : "Create My Free Calendar"}
              </button>
              <p className="mt-2.5 text-center text-xs text-[#4B5563]">
                Free forever · No signup required · Takes 30 seconds
              </p>
            </form>
          )}
        </aside>
      </div>

      {/* Subtle Scroll Cue Anchored Above Snow Hills */}
      <div className="relative z-10 mt-3 flex justify-center">
        <a
          href="#how-it-works"
          className="inline-flex items-center gap-1 rounded-full border border-[#FFF9ED]/25 bg-[#17264D]/65 px-4 py-1.5 text-xs font-semibold text-[#FFF9ED]/90 backdrop-blur-sm transition hover:bg-[#17264D]/85"
        >
          How it works
          <ChevronDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
