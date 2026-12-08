"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Copy, Crown, ExternalLink, KeyRound, Lock, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { ALL_THEMES, type ThemeId } from "@/lib/constants";

interface GiftStyle {
  bg: string;
  ribbon: string;
  bow: string;
  tagBg: string;
  tagText: string;
  pattern?: string;
  bevel?: string;
}

interface ThemeVisualPack {
  badge?: string;
  tagline: string;
  backdropMode: "winter_lights" | "royal_bokeh" | "plum_bokeh" | "aurora_glow";
  frameClass: string;
  boardBg: string;
  gifts: GiftStyle[];
}

const THEME_VISUALS: Record<string, ThemeVisualPack> = {
  snowy: {
    tagline: "Classic snowy night with twinkling fairy lights & patterned holiday gifts",
    backdropMode: "winter_lights",
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #1B3263 0%, #142449 100%)",
    gifts: [
      { bg: "linear-gradient(145deg,#E7BC5C,#C48F2E)", ribbon: "#C9334D", bow: "#E45B73", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#4B8AC2,#2B5D8F)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#2F8D6A,#1D6147)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-stripes" },
      { bg: "linear-gradient(145deg,#8F5CA8,#64387A)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-stripes" },
      { bg: "linear-gradient(145deg,#D4405D,#9E213C)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#E7BC5C,#C48F2E)", ribbon: "#C9334D", bow: "#E45B73", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
    ],
  },
  gingerbread: {
    tagline: "Warm gingerbread cabin glow with cozy spice & gold holiday wraps",
    backdropMode: "winter_lights",
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #4A2A1A 0%, #301A0F 100%)",
    gifts: [
      { bg: "linear-gradient(145deg,#D4405D,#9E213C)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#E7BC5C,#C48F2E)", ribbon: "#8F223A", bow: "#C9334D", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-stripes" },
      { bg: "linear-gradient(145deg,#2F8D6A,#1D6147)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#C4773D,#8C4E22)", ribbon: "#FFF3D9", bow: "#F2D58B", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-stripes" },
      { bg: "linear-gradient(145deg,#4B8AC2,#2B5D8F)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#8F5CA8,#64387A)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-stripes" },
    ],
  },
  candy: {
    tagline: "Peppermint crimson velvet cabinet with bright candy-striped festive gifts",
    backdropMode: "winter_lights",
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #7A1E3B 0%, #4D1125 100%)",
    gifts: [
      { bg: "linear-gradient(145deg,#E7BC5C,#C48F2E)", ribbon: "#C9334D", bow: "#E45B73", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#4B8AC2,#2B5D8F)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#2F8D6A,#1D6147)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-stripes" },
      { bg: "linear-gradient(145deg,#8F5CA8,#64387A)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-stripes" },
      { bg: "linear-gradient(145deg,#D4405D,#9E213C)", ribbon: "#F2D58B", bow: "#E5B851", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
      { bg: "linear-gradient(145deg,#E7BC5C,#C48F2E)", ribbon: "#C9334D", bow: "#E45B73", tagBg: "#FFF9ED", tagText: "#263044", pattern: "gift-pattern-dots" },
    ],
  },
  royal_palace: {
    badge: "IMPERIAL JEWELS",
    tagline: "Ruby, emerald, amethyst & 24K mirror-gold jewel cabinet — free edition",
    backdropMode: "royal_bokeh",
    frameClass: "royal-frame",
    boardBg: "linear-gradient(180deg, #250814 0%, #15040B 100%)",
    gifts: [
      { bg: "linear-gradient(145deg,#B81D3D,#6D0B22)", ribbon: "#F3D37A", bow: "#E6B951", tagBg: "#FFF9ED", tagText: "#5B0B1E", bevel: "inset 0 0 0 2px rgba(243,211,122,0.55)" },
      { bg: "linear-gradient(145deg,#187C56,#0B4730)", ribbon: "#F3D37A", bow: "#E6B951", tagBg: "#0D3D2A", tagText: "#F7DF9A", bevel: "inset 0 0 0 2px rgba(243,211,122,0.5)" },
      { bg: "linear-gradient(145deg,#FCE8A6,#D8A43C 55%,#9C6B16)", ribbon: "#9B1A34", bow: "#B82240", tagBg: "#FFF9ED", tagText: "#5B3B08", bevel: "inset 0 0 0 2px rgba(255,248,220,0.65)" },
      { bg: "linear-gradient(145deg,#48318D,#251754)", ribbon: "#F3D37A", bow: "#E6B951", tagBg: "#FFF9ED", tagText: "#2C1D61", bevel: "inset 0 0 0 2px rgba(243,211,122,0.5)" },
      { bg: "linear-gradient(145deg,#187C56,#0B4730)", ribbon: "#F3D37A", bow: "#E6B951", tagBg: "#0D3D2A", tagText: "#F7DF9A", bevel: "inset 0 0 0 2px rgba(243,211,122,0.5)" },
      { bg: "linear-gradient(145deg,#FFF3EA,#F3D3DA 65%,#E4B9C8)", ribbon: "#9B1A34", bow: "#B82240", tagBg: "#70142A", tagText: "#FFF9ED", bevel: "inset 0 0 0 2px rgba(216,167,70,0.55)" },
    ],
  },
  sugar_plum: {
    badge: "SUGAR PLUM",
    tagline: "Pink pearl, champagne & lilac foil gifts with sugar sparkles — free edition",
    backdropMode: "plum_bokeh",
    frameClass: "plum-frame",
    boardBg: "linear-gradient(180deg, #240A24 0%, #140516 100%)",
    gifts: [
      { bg: "linear-gradient(145deg,#A44088,#5D1D51)", ribbon: "#F9D6EB", bow: "#F3B6DA", tagBg: "#FFF9FD", tagText: "#5D1D51", bevel: "inset 0 0 0 2px rgba(249,214,235,0.45)" },
      { bg: "linear-gradient(145deg,#FFF4FA,#F2CFE5)", ribbon: "#8B3072", bow: "#A44088", tagBg: "#5D1D51", tagText: "#FFF9FD", bevel: "inset 0 0 0 2px rgba(255,255,255,0.7)" },
      { bg: "linear-gradient(145deg,#DE62A3,#9A2E6C)", ribbon: "#FCE2C4", bow: "#F4C595", tagBg: "#FFF9FD", tagText: "#7C1E55", bevel: "inset 0 0 0 2px rgba(252,226,196,0.45)" },
      { bg: "linear-gradient(145deg,#9E8AE0,#5F4BA6)", ribbon: "#F7DF9A", bow: "#E8C77B", tagBg: "#FFF9FD", tagText: "#402F7D", bevel: "inset 0 0 0 2px rgba(247,223,154,0.48)" },
      { bg: "linear-gradient(145deg,#FFF7EC,#F5DFD6)", ribbon: "#8B3072", bow: "#5D1D51", tagBg: "#5D1D51", tagText: "#FFF9FD", bevel: "inset 0 0 0 2px rgba(232,199,123,0.5)" },
      { bg: "linear-gradient(145deg,#FBEAF4,#E9B8DC)", ribbon: "#5D1D51", bow: "#7C2468", tagBg: "#491440", tagText: "#FFF9FD", bevel: "inset 0 0 0 2px rgba(255,255,255,0.65)" },
    ],
  },
  aurora_night: {
    badge: "NORTHERN LIGHTS",
    tagline: "Arctic midnight sky with emerald aurora, frosted silver & starry foil wraps",
    backdropMode: "aurora_glow",
    frameClass: "aurora-frame",
    boardBg: "linear-gradient(180deg, #0D1D3B 0%, #071124 100%)",
    gifts: [
      { bg: "linear-gradient(145deg,#1E5E6E,#0F3347)", ribbon: "#8CE8D0", bow: "#B8F7E6", tagBg: "#0A2033", tagText: "#B8F7E6", bevel: "inset 0 0 0 2px rgba(140,232,208,0.45)" },
      { bg: "linear-gradient(145deg,#3C4C9E,#1E2861)", ribbon: "#D8B8E8", bow: "#EBD5F7", tagBg: "#FFF9FD", tagText: "#232B66", bevel: "inset 0 0 0 2px rgba(216,184,232,0.45)" },
      { bg: "linear-gradient(145deg,#247A6B,#124943)", ribbon: "#F2D58B", bow: "#E8C77B", tagBg: "#FFF9ED", tagText: "#124943", bevel: "inset 0 0 0 2px rgba(242,213,139,0.45)" },
      { bg: "linear-gradient(145deg,#EBF5FF,#B8D4EE)", ribbon: "#263D70", bow: "#3C5A96", tagBg: "#17264D", tagText: "#EAF4FF", bevel: "inset 0 0 0 2px rgba(255,255,255,0.75)" },
      { bg: "linear-gradient(145deg,#5F3C8A,#321D52)", ribbon: "#8CE8D0", bow: "#B8F7E6", tagBg: "#FFF9FD", tagText: "#3C2061", bevel: "inset 0 0 0 2px rgba(140,232,208,0.45)" },
      { bg: "linear-gradient(145deg,#255B8F,#133357)", ribbon: "#F2D58B", bow: "#E8C77B", tagBg: "#FFF9ED", tagText: "#133357", bevel: "inset 0 0 0 2px rgba(242,213,139,0.45)" },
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
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [theme, setTheme] = useState<ThemeId>("snowy");
  const [pin, setPin] = useState("");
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
      <div className="site-container relative z-10 my-auto grid grid-cols-1 items-center gap-8 py-4 lg:grid-cols-[1.55fr_1fr]">
        {/* Left: Theme Badge + Large Title + Sculpted 24-Gift Cabinet */}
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
            {defaultSubhead}
          </p>

          <div
            className={`${visual.frameClass} mt-4 rounded-[22px] p-3.5 sm:p-5`}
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
                const g = visual.gifts[idx % visual.gifts.length];
                return (
                  <div
                    key={day}
                    style={{
                      background: g.bg,
                      boxShadow: g.bevel
                        ? `${g.bevel}, 0 6px 14px rgba(0,0,0,0.38)`
                        : "inset 0 2px 0 rgba(255,255,255,0.3), 0 6px 14px rgba(0,0,0,0.36)",
                    }}
                    className={`relative flex aspect-square flex-col items-center justify-center rounded-xl transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.03] ${
                      g.pattern || "gift-foil-gloss"
                    }`}
                  >
                    {/* Sculpted Satin Bow Loops on Top */}
                    <svg
                      viewBox="0 0 44 16"
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 left-1/2 z-20 h-4 w-9 -translate-x-1/2 drop-shadow"
                    >
                      <ellipse cx="14" cy="9" rx="9" ry="5.5" fill={g.bow} transform="rotate(-14 14 9)" />
                      <ellipse cx="30" cy="9" rx="9" ry="5.5" fill={g.bow} transform="rotate(14 30 9)" />
                      <circle cx="22" cy="10" r="3.5" fill={g.ribbon} />
                    </svg>

                    {/* Glossy Lid Rim */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 left-0 h-[22%] rounded-t-xl border-b border-black/15 bg-white/15"
                    />

                    {/* Vertical & Horizontal Metallic Ribbons */}
                    <span
                      aria-hidden="true"
                      style={{ background: g.ribbon }}
                      className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-[15%] -translate-x-1/2 opacity-90"
                    />
                    <span
                      aria-hidden="true"
                      style={{ background: g.ribbon }}
                      className="pointer-events-none absolute right-0 left-0 top-[52%] h-[14%] -translate-y-1/2 opacity-85"
                    />

                    {/* Crisp Paper / Medallion Day Tag */}
                    <span
                      style={{ background: g.tagBg, color: g.tagText }}
                      className="font-display relative z-10 rounded-md border border-black/10 px-2.5 py-0.5 text-sm font-bold shadow-md sm:text-base"
                    >
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Sleek Warm Paper Create Card (All 6 Themes Directly Clickable) */}
        <aside
          id="create-form"
          className="rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-6 text-[#443B36] shadow-2xl"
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
                    2. Private Manager Link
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
              <p className="text-[15px] leading-snug font-medium text-[#263044]">
                Name your calendar and get one link. Each friend fills a door with a note, and you
                open one door a day from December 1 to 24.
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

              {/* All 6 Theme Styles (Matching Competitor Layout) */}
              <div className="mt-4">
                <span className="mb-1.5 block text-xs font-bold text-[#4B5563]">Style</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "gingerbread", label: "Gingerbread" },
                      { id: "snowy", label: "Snowy" },
                      { id: "candy", label: "Candy cane" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className={`min-h-10 rounded-xl border-2 bg-white px-2 text-xs font-bold transition ${
                        theme === t.id
                          ? "border-[#B52D50] text-[#8F1D3A] shadow-sm"
                          : "border-[#E5D6BB] text-[#443B36]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTheme("aurora_night")}
                    className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-bold text-white transition ${
                      theme === "aurora_night"
                        ? "border-[#8CE8D0] ring-2 ring-[#8CE8D0]/40"
                        : "border-transparent"
                    }`}
                    style={{ background: "linear-gradient(135deg, #162B5C, #1F5B6B)" }}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#8CE8D0]" />
                    Aurora Night
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("royal_palace")}
                    className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-bold text-white transition ${
                      theme === "royal_palace"
                        ? "border-[#F2D58B] ring-2 ring-[#F2D58B]/40"
                        : "border-transparent"
                    }`}
                    style={{ background: "linear-gradient(135deg, #5A122C, #350B24)" }}
                  >
                    <Crown className="h-3.5 w-3.5 text-[#F2D58B]" />
                    Royal Palace
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setTheme("sugar_plum")}
                  className={`mt-1.5 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border-2 px-3 text-xs font-bold text-white transition ${
                    theme === "sugar_plum"
                      ? "border-[#F6C9E4] ring-2 ring-[#F6C9E4]/45"
                      : "border-transparent"
                  }`}
                  style={{ background: "linear-gradient(135deg, #7A2B66, #BC4D93)" }}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#F9D6EB]" />
                  Sugar Plum
                </button>

                <p className="mt-2 text-[11px] leading-snug text-[#4B5563]">{visual.tagline}</p>
              </div>

              {/* Collapsible Optional Settings (PIN + 12-Day Mode) */}
              <details className="mt-3 rounded-xl border border-[#E5D6BB] bg-white/70 px-3 py-2 text-xs">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 font-semibold text-[#4B5563]">
                  <KeyRound className="h-3.5 w-3.5 text-[#D8A746]" />
                  Optional: 12-day mode or owner PIN ({timezone})
                </summary>
                <div className="mt-3 space-y-2.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMode(24)}
                      className={`min-h-9 rounded-lg border text-xs font-semibold ${
                        mode === 24
                          ? "border-[#B52D50] bg-[#FCEBED] text-[#8F1D3A]"
                          : "border-[#E5D6BB] bg-white"
                      }`}
                    >
                      24 Doors (Dec 1–24)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode(12)}
                      className={`min-h-9 rounded-lg border text-xs font-semibold ${
                        mode === 12
                          ? "border-[#B52D50] bg-[#FCEBED] text-[#8F1D3A]"
                          : "border-[#E5D6BB] bg-white"
                      }`}
                    >
                      12 Days (Custom)
                    </button>
                  </div>
                  {mode === 12 && (
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="min-h-10 w-full rounded-lg border border-[#E5D6BB] bg-white px-3 text-sm"
                    />
                  )}
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="4–6 digit owner PIN (optional)"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="min-h-10 w-full rounded-lg border border-[#E5D6BB] bg-white px-3 text-sm"
                  />
                </div>
              </details>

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
