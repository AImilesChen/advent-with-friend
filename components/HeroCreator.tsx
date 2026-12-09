"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Copy, ExternalLink, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { ALL_THEMES, type ThemeId } from "@/lib/constants";

interface GiftStyle {
  img: string;
  tagBg: string;
  tagText: string;
  slotBg: string;
  slotBorder: string;
}

interface ThemeVisualPack {
  badge?: string;
  tagline: string;
  backdropMode: "winter_lights" | "royal_bokeh" | "plum_bokeh" | "aurora_glow";
  frameClass: string;
  boardBg: string;
  gifts: GiftStyle[];
}

const GIFT_IMG = {
  crimson: "/assets/gifts/gift-crimson.webp",
  emerald: "/assets/gifts/gift-emerald.webp",
  sapphire: "/assets/gifts/gift-sapphire.webp",
  amethyst: "/assets/gifts/gift-amethyst.webp",
  gold: "/assets/gifts/gift-gold.webp",
  rose: "/assets/gifts/gift-rose.webp",
  frost: "/assets/gifts/gift-frost.webp",
} as const;

const THEME_VISUALS: Record<string, ThemeVisualPack> = {
  snowy: {
    tagline: "Starlight midnight sky with warm fairy lights & storybook velvet gifts",
    backdropMode: "winter_lights",
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #182C58 0%, #101E3E 100%)",
    gifts: [
      { img: GIFT_IMG.gold, tagBg: "#FFF9ED", tagText: "#263044", slotBg: "rgba(10,18,40,0.42)", slotBorder: "rgba(242,213,139,0.22)" },
      { img: GIFT_IMG.sapphire, tagBg: "#FFF9ED", tagText: "#263044", slotBg: "rgba(10,18,40,0.42)", slotBorder: "rgba(147,197,253,0.22)" },
      { img: GIFT_IMG.emerald, tagBg: "#FFF9ED", tagText: "#263044", slotBg: "rgba(10,18,40,0.42)", slotBorder: "rgba(110,231,183,0.2)" },
      { img: GIFT_IMG.amethyst, tagBg: "#FFF9ED", tagText: "#263044", slotBg: "rgba(10,18,40,0.42)", slotBorder: "rgba(216,184,232,0.22)" },
      { img: GIFT_IMG.crimson, tagBg: "#FFF9ED", tagText: "#263044", slotBg: "rgba(10,18,40,0.42)", slotBorder: "rgba(246,166,182,0.22)" },
      { img: GIFT_IMG.frost, tagBg: "#FFF9ED", tagText: "#263044", slotBg: "rgba(10,18,40,0.42)", slotBorder: "rgba(186,230,253,0.26)" },
    ],
  },
  gingerbread: {
    tagline: "Cozy fireside timber cabin with spiced amber & gilded velvet gifts",
    backdropMode: "winter_lights",
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #432415 0%, #2A150C 100%)",
    gifts: [
      { img: GIFT_IMG.crimson, tagBg: "#FFF9ED", tagText: "#4A2312", slotBg: "rgba(26,12,6,0.45)", slotBorder: "rgba(242,213,139,0.24)" },
      { img: GIFT_IMG.gold, tagBg: "#FFF9ED", tagText: "#4A2312", slotBg: "rgba(26,12,6,0.45)", slotBorder: "rgba(242,213,139,0.3)" },
      { img: GIFT_IMG.emerald, tagBg: "#FFF9ED", tagText: "#4A2312", slotBg: "rgba(26,12,6,0.45)", slotBorder: "rgba(242,213,139,0.22)" },
      { img: GIFT_IMG.sapphire, tagBg: "#FFF9ED", tagText: "#4A2312", slotBg: "rgba(26,12,6,0.45)", slotBorder: "rgba(242,213,139,0.22)" },
      { img: GIFT_IMG.rose, tagBg: "#FFF9ED", tagText: "#4A2312", slotBg: "rgba(26,12,6,0.45)", slotBorder: "rgba(242,213,139,0.24)" },
      { img: GIFT_IMG.amethyst, tagBg: "#FFF9ED", tagText: "#4A2312", slotBg: "rgba(26,12,6,0.45)", slotBorder: "rgba(242,213,139,0.22)" },
    ],
  },
  candy: {
    tagline: "Deep winter berry velvet cabinet with rich festive ribbon gifts",
    backdropMode: "winter_lights",
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #6E1A35 0%, #420D1F 100%)",
    gifts: [
      { img: GIFT_IMG.crimson, tagBg: "#FFF9ED", tagText: "#6E1A35", slotBg: "rgba(38,6,18,0.42)", slotBorder: "rgba(249,214,235,0.24)" },
      { img: GIFT_IMG.rose, tagBg: "#FFF9ED", tagText: "#6E1A35", slotBg: "rgba(38,6,18,0.42)", slotBorder: "rgba(249,214,235,0.26)" },
      { img: GIFT_IMG.gold, tagBg: "#FFF9ED", tagText: "#6E1A35", slotBg: "rgba(38,6,18,0.42)", slotBorder: "rgba(242,213,139,0.28)" },
      { img: GIFT_IMG.emerald, tagBg: "#FFF9ED", tagText: "#6E1A35", slotBg: "rgba(38,6,18,0.42)", slotBorder: "rgba(242,213,139,0.22)" },
      { img: GIFT_IMG.sapphire, tagBg: "#FFF9ED", tagText: "#6E1A35", slotBg: "rgba(38,6,18,0.42)", slotBorder: "rgba(249,214,235,0.22)" },
      { img: GIFT_IMG.amethyst, tagBg: "#FFF9ED", tagText: "#6E1A35", slotBg: "rgba(38,6,18,0.42)", slotBorder: "rgba(249,214,235,0.22)" },
    ],
  },
  royal_palace: {
    badge: "GILDED EDITION",
    tagline: "Ruby, emerald & 24K gilded velvet cabinet with golden sparkles",
    backdropMode: "royal_bokeh",
    frameClass: "royal-frame",
    boardBg: "linear-gradient(180deg, #250814 0%, #15040B 100%)",
    gifts: [
      { img: GIFT_IMG.crimson, tagBg: "#FFF9ED", tagText: "#5B0B1E", slotBg: "rgba(18,3,10,0.62)", slotBorder: "rgba(243,211,122,0.42)" },
      { img: GIFT_IMG.emerald, tagBg: "#0D3D2A", tagText: "#F7DF9A", slotBg: "rgba(18,3,10,0.62)", slotBorder: "rgba(243,211,122,0.42)" },
      { img: GIFT_IMG.gold, tagBg: "#FFF9ED", tagText: "#5B3B08", slotBg: "rgba(18,3,10,0.62)", slotBorder: "rgba(255,248,220,0.5)" },
      { img: GIFT_IMG.amethyst, tagBg: "#FFF9ED", tagText: "#2C1D61", slotBg: "rgba(18,3,10,0.62)", slotBorder: "rgba(243,211,122,0.42)" },
      { img: GIFT_IMG.emerald, tagBg: "#0D3D2A", tagText: "#F7DF9A", slotBg: "rgba(18,3,10,0.62)", slotBorder: "rgba(243,211,122,0.42)" },
      { img: GIFT_IMG.rose, tagBg: "#70142A", tagText: "#FFF9ED", slotBg: "rgba(18,3,10,0.62)", slotBorder: "rgba(243,211,122,0.42)" },
    ],
  },
  sugar_plum: {
    badge: "PASTEL EDITION",
    tagline: "Rose quartz, lilac & champagne velvet boxes with soft winter shimmer",
    backdropMode: "plum_bokeh",
    frameClass: "plum-frame",
    boardBg: "linear-gradient(180deg, #240A24 0%, #140516 100%)",
    gifts: [
      { img: GIFT_IMG.rose, tagBg: "#FFF9FD", tagText: "#5D1D51", slotBg: "rgba(24,5,28,0.58)", slotBorder: "rgba(249,214,235,0.36)" },
      { img: GIFT_IMG.amethyst, tagBg: "#5D1D51", tagText: "#FFF9FD", slotBg: "rgba(24,5,28,0.58)", slotBorder: "rgba(249,214,235,0.36)" },
      { img: GIFT_IMG.frost, tagBg: "#FFF9FD", tagText: "#5D1D51", slotBg: "rgba(24,5,28,0.58)", slotBorder: "rgba(249,214,235,0.36)" },
      { img: GIFT_IMG.gold, tagBg: "#FFF9FD", tagText: "#5D1D51", slotBg: "rgba(24,5,28,0.58)", slotBorder: "rgba(247,223,154,0.4)" },
      { img: GIFT_IMG.rose, tagBg: "#5D1D51", tagText: "#FFF9FD", slotBg: "rgba(24,5,28,0.58)", slotBorder: "rgba(249,214,235,0.36)" },
      { img: GIFT_IMG.amethyst, tagBg: "#FFF9FD", tagText: "#491440", slotBg: "rgba(24,5,28,0.58)", slotBorder: "rgba(249,214,235,0.36)" },
    ],
  },
  aurora_night: {
    badge: "NORTHERN EDITION",
    tagline: "Nordic midnight sky with frosted teal, sapphire & starry velvet gifts",
    backdropMode: "aurora_glow",
    frameClass: "aurora-frame",
    boardBg: "linear-gradient(180deg, #0D1D3B 0%, #071124 100%)",
    gifts: [
      { img: GIFT_IMG.frost, tagBg: "#0A2033", tagText: "#B8F7E6", slotBg: "rgba(6,16,36,0.62)", slotBorder: "rgba(140,232,208,0.36)" },
      { img: GIFT_IMG.sapphire, tagBg: "#FFF9FD", tagText: "#17264D", slotBg: "rgba(6,16,36,0.62)", slotBorder: "rgba(140,232,208,0.3)" },
      { img: GIFT_IMG.emerald, tagBg: "#FFF9ED", tagText: "#124943", slotBg: "rgba(6,16,36,0.62)", slotBorder: "rgba(140,232,208,0.32)" },
      { img: GIFT_IMG.amethyst, tagBg: "#FFF9FD", tagText: "#3C2061", slotBg: "rgba(6,16,36,0.62)", slotBorder: "rgba(216,184,232,0.36)" },
      { img: GIFT_IMG.frost, tagBg: "#0A2033", tagText: "#B8F7E6", slotBg: "rgba(6,16,36,0.62)", slotBorder: "rgba(140,232,208,0.36)" },
      { img: GIFT_IMG.sapphire, tagBg: "#FFF9ED", tagText: "#133357", slotBg: "rgba(6,16,36,0.62)", slotBorder: "rgba(242,213,139,0.32)" },
    ],
  },
};

const FAIRY_LIGHTS = [
  { x: "4%", color: "#F2D58B" },
  { x: "10%", color: "#F66A80" },
  { x: "16%", color: "#5BD6A3" },
  { x: "22%", color: "#7CC4FA" },
  { x: "28%", color: "#F2D58B" },
  { x: "34%", color: "#D8B8E8" },
  { x: "40%", color: "#F66A80" },
  { x: "46%", color: "#5BD6A3" },
  { x: "52%", color: "#F2D58B" },
  { x: "58%", color: "#7CC4FA" },
  { x: "64%", color: "#F66A80" },
  { x: "70%", color: "#5BD6A3" },
  { x: "76%", color: "#F2D58B" },
  { x: "82%", color: "#D8B8E8" },
  { x: "88%", color: "#F66A80" },
  { x: "94%", color: "#F2D58B" },
];

interface CreatedResult {
  code: string;
  ownerName: string;
  mode: number;
  sharePath: string;
  managePath: string;
  ownerPasscode?: string;
}

export function HeroCreator({
  defaultHeading = "Advent With Friends",
  defaultSubhead = "24 gifts for your friends to fill · free, no signup",
}: {
  defaultHeading?: string;
  defaultSubhead?: string;
}) {
  const router = useRouter();
  const [ownerName, setOwnerName] = useState("");
  const [mode, setMode] = useState<24 | 12>(24);
  const [theme, setTheme] = useState<ThemeId>("snowy");
  const [friendCode, setFriendCode] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);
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

  const currentTheme = ALL_THEMES.find((t) => t.id === theme) || ALL_THEMES[0];
  const visual = THEME_VISUALS[theme] || THEME_VISUALS.snowy;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!ownerName.trim()) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);
    trackEvent("hero_cta_click", { location: "hero", mode, theme });

    try {
      const todayDate = new Date().toISOString().slice(0, 10);
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName: ownerName.trim(),
          mode,
          startDate: mode === 12 ? todayDate : undefined,
          theme,
          timezone,
          honeypot,
        }),
      });
      const data = (await res.json()) as CreatedResult & { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not create your calendar right now.");
        return;
      }
      setCreated(data);
      try {
        const key = "awf_my_calendars_v1";
        const existing = JSON.parse(window.localStorage.getItem(key) || "[]") as {
          ownerName: string;
          code: string;
          managePath: string;
          sharePath: string;
        }[];
        const next = [
          {
            ownerName: data.ownerName,
            code: data.code,
            managePath: data.managePath,
            sharePath: data.sharePath,
          },
          ...existing.filter((x) => x.code !== data.code),
        ].slice(0, 8);
        window.localStorage.setItem(key, JSON.stringify(next));
        window.dispatchEvent(new Event("awf-calendars-updated"));
      } catch {
        // Ignore storage errors
      }
      trackEvent("calendar_created", { mode, theme });
    } catch {
      setError("Network error. Please check your connection and try again.");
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
      id="top"
      style={{ background: currentTheme.heroBg }}
      className="relative flex min-h-[calc(100vh-64px)] flex-col justify-between overflow-hidden pt-8 pb-6 text-[#FFF9ED] transition-all duration-300"
    >
      {/* Dynamic Theme Wallpaper Layer */}
      {visual.backdropMode === "winter_lights" ? (
        <>
          <div className="pointer-events-none absolute top-0 right-0 left-0 h-12 overflow-hidden" aria-hidden="true">
            <svg viewBox="0 0 1200 42" preserveAspectRatio="none" className="h-9 w-full opacity-55">
              <path d="M0 4 Q150 28 300 9 T600 12 T900 9 T1200 4" fill="none" stroke="#D8A746" strokeWidth="1.5" />
            </svg>
            {FAIRY_LIGHTS.map((bulb, i) => (
              <span
                key={i}
                style={{
                  left: bulb.x,
                  top: i % 2 === 0 ? "11px" : "18px",
                  background: bulb.color,
                  boxShadow: `0 0 14px 4px ${bulb.color}`,
                }}
                className="absolute h-2.5 w-2.5 rounded-full opacity-95"
              />
            ))}
          </div>
          <svg
            viewBox="0 0 1440 190"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-28 w-full sm:h-40"
          >
            <path d="M0 138 Q360 72 740 124 T1440 112 L1440 190 L0 190 Z" fill="#1F3466" opacity="0.72" />
            <path d="M0 162 Q420 128 880 158 T1440 148 L1440 190 L0 190 Z" fill="#EAF0F8" opacity="0.88" />
            {/* Snow-capped pine trees */}
            {[
              { x: 52, y: 180, s: 1.1 },
              { x: 132, y: 184, s: 0.85 },
              { x: 268, y: 185, s: 0.65 },
              { x: 1190, y: 185, s: 0.7 },
              { x: 1315, y: 182, s: 0.95 },
              { x: 1390, y: 180, s: 1.15 },
            ].map((t, idx) => (
              <g key={idx} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}>
                <polygon points="0,-78 -24,0 24,0" fill="#1D6147" />
                <polygon points="0,-78 -10,-48 10,-48" fill="#EAF0F8" />
              </g>
            ))}
          </svg>
        </>
      ) : (
        /* Luxury Bokeh + Crystal Snowflakes + Golden Sparkles Wallpaper (Royal / Sugar Plum / Aurora) */
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute top-[16%] left-[8%] h-36 w-36 rounded-full opacity-20 blur-2xl"
            style={{ background: visual.backdropMode === "aurora_glow" ? "#5BD6A3" : "#F2D58B" }}
          />
          <div
            className="absolute top-[22%] right-[12%] h-44 w-44 rounded-full opacity-18 blur-2xl"
            style={{ background: visual.backdropMode === "plum_bokeh" ? "#F6C9E4" : "#D8A746" }}
          />
          <svg viewBox="0 0 1200 700" className="h-full w-full opacity-35">
            {[
              { x: 110, y: 120, r: 16 },
              { x: 240, y: 310, r: 11 },
              { x: 140, y: 540, r: 14 },
              { x: 1060, y: 160, r: 17 },
              { x: 960, y: 440, r: 12 },
              { x: 1120, y: 560, r: 14 },
            ].map((s, idx) => (
              <g key={idx} transform={`translate(${s.x}, ${s.y})`} stroke="#FFF9ED" strokeWidth="1.5" opacity="0.75">
                <line x1={-s.r} y1="0" x2={s.r} y2="0" />
                <line x1="0" y1={-s.r} x2="0" y2={s.r} />
                <line x1={-s.r * 0.7} y1={-s.r * 0.7} x2={s.r * 0.7} y2={s.r * 0.7} />
                <line x1={s.r * 0.7} y1={-s.r * 0.7} x2={-s.r * 0.7} y2={s.r * 0.7} />
              </g>
            ))}
            {/* 4-point luxury stars */}
            {[
              { x: 165, y: 210, s: 12 },
              { x: 1035, y: 125, s: 14 },
              { x: 640, y: 90, s: 9 },
            ].map((st, idx) => (
              <path
                key={idx}
                d={`M${st.x} ${st.y - st.s} L${st.x + st.s * 0.28} ${st.y - st.s * 0.28} L${st.x + st.s} ${st.y} L${st.x + st.s * 0.28} ${st.y + st.s * 0.28} L${st.x} ${st.y + st.s} L${st.x - st.s * 0.28} ${st.y + st.s * 0.28} L${st.x - st.s} ${st.y} L${st.x - st.s * 0.28} ${st.y - st.s * 0.28} Z`}
                fill="#F2D58B"
              />
            ))}
          </svg>
        </div>
      )}

      <div className="hero-snow-dots pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Main Content Stage */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1320px] grid-cols-1 items-stretch gap-7 px-4 py-4 sm:px-6 lg:grid-cols-[1.85fr_1fr] lg:px-8">
        {/* Left: Theme Badge + Large Title + Sculpted Gift Cabinet */}
        <div className="flex flex-col justify-between">
          <div>
            {visual.badge && (
              <span className="mb-1.5 inline-block rounded-full bg-[#FFF9ED]/92 px-3 py-0.5 text-[10px] font-extrabold tracking-widest text-[#70142A] uppercase shadow-sm">
                {visual.badge}
              </span>
            )}
            <h1
              className="font-display m-0 text-3xl leading-[1.1] font-bold tracking-tight text-[#FFF9ED] sm:text-[42px]"
              style={{ textShadow: "0 2px 14px rgba(10,16,34,0.5)" }}
            >
              {defaultHeading}
            </h1>
            <p className="mt-1.5 text-base font-semibold text-[#F2D58B] sm:text-[17px]">
              {mode === 24
                ? defaultSubhead
                : "12 gifts for your friends to fill · free, no signup"}
            </p>
          </div>

          <div
            className={`${visual.frameClass} mt-4 flex flex-1 flex-col justify-center rounded-[22px] p-4 sm:p-5`}
            style={{ background: visual.boardBg }}
            aria-label="Interactive calendar preview"
          >
            <div
              className={
                mode === 24
                  ? "grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3"
                  : "grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-3.5"
              }
            >
              {Array.from({ length: mode }, (_, idx) => {
                const day = idx + 1;
                const colorIdx =
                  mode === 24
                    ? (idx + Math.floor(idx / 6) * 2) % visual.gifts.length
                    : idx % visual.gifts.length;
                const g = visual.gifts[colorIdx];
                return (
                  <div
                    key={day}
                    style={{
                      background: g.slotBg,
                      borderColor: g.slotBorder,
                      boxShadow: "inset 0 2px 8px rgba(0,0,0,0.42)",
                    }}
                    className="group relative flex aspect-square items-center justify-center rounded-xl border p-1 transition-all duration-150 hover:-translate-y-0.5 hover:scale-[1.04] hover:border-[#F2D58B]/65"
                  >
                    <img
                      src={g.img}
                      alt={`Day ${day} gift box`}
                      width={140}
                      height={140}
                      loading={idx < 12 ? "eager" : "lazy"}
                      className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.48)] transition-transform duration-150 group-hover:scale-105"
                    />
                    <span
                      style={{ background: g.tagBg, color: g.tagText }}
                      className="font-display pointer-events-none absolute bottom-1.5 left-1/2 z-10 -translate-x-1/2 rounded-md border border-black/15 px-2 py-0.5 text-xs leading-none font-bold shadow-md sm:text-sm"
                    >
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Sleek Warm Paper Create Card (Aligned Symmetrically with Left Stage) */}
        <aside
          id="create-form"
          className="flex flex-col justify-center rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-6 text-[#443B36] shadow-2xl"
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
                    2. Private Manager Link &amp; Owner Password
                  </p>
                  {created.ownerPasscode && (
                    <p className="mt-1.5 text-xs text-[#4B5563]">
                      Code: <strong className="font-mono text-[#263044]">{created.code}</strong> ·
                      Owner Password:{" "}
                      <strong className="font-mono text-[#B52D50]">{created.ownerPasscode}</strong>
                    </p>
                  )}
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
              <p className="text-[15px] leading-snug font-medium text-[#263044]">
                {mode === 24
                  ? "Name your calendar and get one link. Each friend fills a door with a note, and you open one door a day from December 1 to 24."
                  : "Name your calendar and get one link. Each friend fills a door with a note, and you open one door a day for 12 days starting today."}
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

              <div className="mt-4">
                <label htmlFor="ownerName" className="mb-1 block text-xs font-bold text-[#4B5563]">
                  Your name (friends see this)
                </label>
                <input
                  id="ownerName"
                  type="text"
                  maxLength={40}
                  required
                  placeholder="e.g. Emma"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[#E5D6BB] bg-white px-3.5 py-2 text-base text-[#263044] focus:border-[#B58B45] focus:ring-2 focus:ring-[#D8A746]/25 focus:outline-none"
                />
              </div>

              {/* Original 2x3 Visual Theme Swatch Selector */}
              <div className="mt-4">
                <span className="mb-1.5 block text-xs font-bold tracking-wide text-[#4B5563] uppercase">
                  Backdrop &amp; Mood
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: "snowy",
                        label: "Starlight Eve",
                        swatch: "linear-gradient(135deg, #17264D, #477CA4)",
                      },
                      {
                        id: "gingerbread",
                        label: "Fireside Lodge",
                        swatch: "linear-gradient(135deg, #4A2B1D, #D8A746)",
                      },
                      {
                        id: "candy",
                        label: "Velvet Berry",
                        swatch: "linear-gradient(135deg, #8F1D3A, #E45B73)",
                      },
                      {
                        id: "aurora_night",
                        label: "Nordic Glow",
                        swatch: "linear-gradient(135deg, #0F274D, #2DB59B)",
                      },
                      {
                        id: "royal_palace",
                        label: "Crown Velvet",
                        swatch: "linear-gradient(135deg, #4B1026, #D8A746)",
                      },
                      {
                        id: "sugar_plum",
                        label: "Rose Quartz",
                        swatch: "linear-gradient(135deg, #6E2D5F, #F0A3CC)",
                      },
                    ] as const
                  ).map((t) => {
                    const active = theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTheme(t.id)}
                        className={`flex min-h-11 items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                          active
                            ? "border-[#B52D50] bg-[#FFF2F4] text-[#7D1935] shadow-sm ring-1 ring-[#B52D50]/35"
                            : "border-[#E5D6BB] bg-white text-[#263044] hover:border-[#C9B08A] hover:bg-[#FFFDF8]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          style={{ background: t.swatch }}
                          className="h-5 w-5 shrink-0 rounded-full border border-black/15 shadow-inner"
                        />
                        <span className="truncate text-xs font-bold">{t.label}</span>
                        {active && <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-[#B52D50]" />}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-2 text-[11px] leading-snug text-[#4B5563]">{visual.tagline}</p>
              </div>

              {/* Direct 24 Doors / 12 Days Mode Selector */}
              <div className="mt-4">
                <span className="mb-1.5 block text-xs font-bold tracking-wide text-[#4B5563] uppercase">
                  Countdown Length
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMode(24)}
                    className={`min-h-10 rounded-xl border-2 text-xs font-bold transition ${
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
                    className={`min-h-10 rounded-xl border-2 text-xs font-bold transition ${
                      mode === 12
                        ? "border-[#B52D50] bg-[#FCEBED] text-[#8F1D3A]"
                        : "border-[#E5D6BB] bg-white text-[#443B36]"
                    }`}
                  >
                    12 Doors (12 Days)
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-3 rounded-xl border border-[#B4233C]/30 bg-[#FCEBED] px-3 py-2 text-xs font-semibold text-[#B4233C]"
                >
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary mt-4 w-full">
                {loading ? "Wrapping your calendar..." : "Create my calendar link"}
              </button>

              <div className="mt-3 text-center text-xs text-[#4B5563]">
                Got a link from a friend?{" "}
                <button
                  type="button"
                  onClick={() => setShowCodeInput((v) => !v)}
                  className="font-bold text-[#B52D50] underline"
                >
                  Enter their calendar code
                </button>
              </div>

              {showCodeInput && (
                <div className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    placeholder="e.g. a8k3m9p2"
                    value={friendCode}
                    onChange={(e) => setFriendCode(e.target.value)}
                    className="min-h-10 flex-1 rounded-lg border border-[#E5D6BB] bg-white px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = friendCode.trim();
                      if (clean) router.push(`/s/${encodeURIComponent(clean)}`);
                    }}
                    className="btn-secondary !min-h-10 !px-3.5 !text-xs"
                  >
                    Open
                  </button>
                </div>
              )}
            </form>
          )}
        </aside>
      </div>

      {/* Scroll Cue */}
      <div className="relative z-10 mt-2 flex justify-center">
        <a
          href="#how-it-works"
          className="inline-flex items-center gap-1 rounded-full border border-[#FFF9ED]/25 bg-[#17264D]/70 px-4 py-1.5 text-xs font-semibold text-[#FFF9ED]/95 backdrop-blur-sm transition hover:bg-[#17264D]/90"
        >
          How it works
          <ChevronDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
