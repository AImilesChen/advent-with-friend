"use client";

import Link from "next/link";
import { Check, Copy, ExternalLink, Lock, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { FREE_THEMES, type ThemeId } from "@/lib/constants";

const DOOR_COLORS = [
  "bg-[#B52D50]",
  "bg-[#267456]",
  "bg-[#477CA4]",
  "bg-[#9664A1]",
  "bg-[#B52D50]",
  "bg-[#267456]",
];
const SAMPLE_FILLED = new Set([1, 3, 7, 12, 18, 24]);

interface CreatedResult {
  code: string;
  ownerName: string;
  mode: number;
  sharePath: string;
  managePath: string;
}

export function HeroCreator({
  defaultHeading = "Fill 24 Christmas Doors With Friends' Notes",
  defaultSubhead = "Group-chat wishes vanish in five minutes. Create a 24-door online advent calendar in 30 seconds, share one link, and let friends secretly fill each day until Christmas.",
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
      className="relative overflow-hidden py-7 text-[#FFF9ED] transition-all duration-200 sm:py-10"
    >
      <div className="hero-snow-dots pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="site-container relative z-10 grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.45fr_1fr]">
        {/* Left 60%: Compact Heading + Live 6x4 Interactive Gift Door Preview */}
        <div>
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#F2D58B] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Christmas 2026 · Free 24-Door &amp; 12-Day Calendars
          </p>
          <h1 className="font-display m-0 text-[28px] leading-[1.12] font-bold tracking-tight text-[#FFF9ED] sm:text-[38px]">
            {defaultHeading}
          </h1>
          <p className="mt-2.5 max-w-[560px] text-[15px] leading-relaxed text-[#FFF9ED]/85">
            {defaultSubhead}
          </p>

          <div
            className="mt-5 rounded-[20px] border border-[#F2D58B]/25 bg-[#0F1A38]/45 p-3.5"
            aria-label="Interactive calendar preview"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FFF9ED]/85">
              <strong className="font-display text-sm text-[#FFF9ED]">
                {displayName}&apos;s Advent Calendar
              </strong>
              <span>
                Live Preview · {currentTheme.name} · {mode} Doors
              </span>
            </div>

            <div
              className={
                mode === 24
                  ? "grid grid-cols-4 gap-2 sm:grid-cols-6"
                  : "grid grid-cols-3 gap-2.5 sm:grid-cols-4"
              }
            >
              {Array.from({ length: mode }, (_, idx) => {
                const day = idx + 1;
                const isLast = day === mode;
                const colorClass = isLast
                  ? "bg-gradient-to-br from-[#D8A746] to-[#B58B45]"
                  : DOOR_COLORS[idx % DOOR_COLORS.length];
                const isSampleFilled = SAMPLE_FILLED.has(day);
                return (
                  <div
                    key={day}
                    className={`gift-door-tile ${colorClass} flex aspect-square flex-col items-center justify-center`}
                  >
                    <span className="font-display relative z-10 rounded-full border border-[#F2D58B]/60 bg-[#17264D]/80 px-2 py-0.5 text-sm font-bold text-[#FFF9ED]">
                      {day}
                    </span>
                    {isSampleFilled && (
                      <span className="relative z-10 mt-1 rounded bg-[#17264D]/85 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-[#F2D58B] uppercase">
                        Filled
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 40%: Warm Paper Create Form (or Creation Success Card) */}
        <aside
          id="create-form"
          className="rounded-[20px] border border-[#E5D6BB] bg-[#FFF9ED] p-5 text-[#443B36] shadow-2xl sm:p-6"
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
              <h2 className="font-display m-0 text-[22px] font-bold text-[#263044]">
                Create Your Calendar
              </h2>
              <p className="mt-1 mb-4 text-xs text-[#4B5563]">
                Share one link—friends drop secret notes with zero signup.
              </p>

              {/* Honeypot anti-bot field */}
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
                <label htmlFor="ownerName" className="mb-1.5 block text-xs font-bold text-[#263044]">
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
                  className="min-h-[46px] w-full rounded-xl border border-[#E5D6BB] bg-white px-3.5 py-2.5 text-base text-[#443B36] placeholder:text-[#9A938B] focus:border-[#B58B45] focus:ring-2 focus:ring-[#D8A746]/25 focus:outline-none"
                />
              </div>

              <div className="mb-3.5">
                <span className="mb-1.5 block text-xs font-bold text-[#263044]">Calendar Mode</span>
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
                <div className="mb-3.5">
                  <label htmlFor="startDate" className="mb-1.5 block text-xs font-bold text-[#263044]">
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

              <div className="mb-3.5">
                <span className="mb-1.5 block text-xs font-bold text-[#263044]">Choose a Theme</span>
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
                <label htmlFor="organizerPin" className="mb-1.5 block text-xs font-bold text-[#263044]">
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
    </section>
  );
}
