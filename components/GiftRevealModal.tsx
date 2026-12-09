"use client";

import Link from "next/link";
import { Download, RotateCcw, Sparkles, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { STICKERS, WRAPS } from "@/lib/constants";
import { GIFT_IMG } from "@/lib/theme-visuals";

export interface GiftRevealProps {
  open: boolean;
  onClose: () => void;
  dayNumber: number;
  unlockDate: string;
  ownerName: string;
  senderDisplayName: string;
  body: string;
  stickerId: string;
  wrapType: string;
  isPreview?: boolean;
  isAnonymous?: boolean;
  replyEventCode?: string | null;
  lastStarsEarned?: number;
  onDelete?: () => void;
  onUpgradeFromPreview?: () => void;
  upgradeCtaLabel?: string;
}

type TierKey = "classic" | "gold_foil" | "frosted" | "northern_lights" | "grand_sparkle";

function normalizeTier(wrap?: string | null): TierKey {
  if (
    wrap === "gold_foil" ||
    wrap === "frosted" ||
    wrap === "northern_lights" ||
    wrap === "grand_sparkle"
  ) {
    return wrap;
  }
  return "classic";
}

function getGiftImgForTier(tier: TierKey): string {
  switch (tier) {
    case "gold_foil":
      return GIFT_IMG.gold;
    case "frosted":
      return GIFT_IMG.snowglobe;
    case "northern_lights":
      return GIFT_IMG.sleigh;
    case "grand_sparkle":
      return GIFT_IMG.castle;
    default:
      return GIFT_IMG.crimson;
  }
}

function getVideoSrcForTier(tier: TierKey): string | null {
  switch (tier) {
    case "frosted":
      return "/assets/gifts/videos/frosted.mp4";
    case "northern_lights":
      return "/assets/gifts/videos/aurora.mp4";
    case "grand_sparkle":
      return "/assets/gifts/videos/grand-castle.mp4";
    default:
      return null;
  }
}

function playCinemaMusic(tier: TierKey): () => void {
  if (typeof window === "undefined") return () => {};
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return () => {};
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.9, now);
    master.connect(ctx.destination);

    // Rich 5-second festive melodies tailored to each luxury gift video
    const melodies: Record<
      TierKey,
      {
        pad: number[];
        notes: { freq: number; t: number; dur: number; type: OscillatorType; vol: number }[];
      }
    > = {
      classic: {
        pad: [261.63, 329.63, 392.0],
        notes: [
          { freq: 523.25, t: 0, dur: 0.45, type: "sine", vol: 0.08 },
          { freq: 659.25, t: 0.14, dur: 0.55, type: "sine", vol: 0.09 },
          { freq: 783.99, t: 0.3, dur: 0.75, type: "sine", vol: 0.09 },
        ],
      },
      gold_foil: {
        pad: [261.63, 329.63, 392.0],
        notes: [
          { freq: 523.25, t: 0, dur: 0.5, type: "triangle", vol: 0.08 },
          { freq: 659.25, t: 0.12, dur: 0.5, type: "triangle", vol: 0.08 },
          { freq: 783.99, t: 0.24, dur: 0.65, type: "triangle", vol: 0.09 },
          { freq: 1046.5, t: 0.38, dur: 0.9, type: "sine", vol: 0.1 },
          { freq: 1318.5, t: 0.56, dur: 1.0, type: "sine", vol: 0.08 },
        ],
      },
      frosted: {
        // 5-second sparkling Winter Celesta Music-Box Waltz
        pad: [329.63, 392.0, 493.88],
        notes: [
          { freq: 659.25, t: 0.0, dur: 0.55, type: "sine", vol: 0.09 },
          { freq: 987.77, t: 0.22, dur: 0.55, type: "sine", vol: 0.09 },
          { freq: 1318.5, t: 0.45, dur: 0.7, type: "sine", vol: 0.1 },
          { freq: 1174.66, t: 0.8, dur: 0.5, type: "sine", vol: 0.08 },
          { freq: 987.77, t: 1.05, dur: 0.55, type: "sine", vol: 0.08 },
          { freq: 783.99, t: 1.35, dur: 0.65, type: "sine", vol: 0.09 },
          { freq: 1046.5, t: 1.75, dur: 0.6, type: "sine", vol: 0.09 },
          { freq: 1318.5, t: 2.05, dur: 0.6, type: "sine", vol: 0.1 },
          { freq: 1567.98, t: 2.35, dur: 0.9, type: "sine", vol: 0.1 },
          { freq: 1318.5, t: 2.95, dur: 0.55, type: "sine", vol: 0.08 },
          { freq: 1174.66, t: 3.25, dur: 0.55, type: "sine", vol: 0.08 },
          { freq: 1318.5, t: 3.6, dur: 0.7, type: "sine", vol: 0.09 },
          { freq: 1975.53, t: 4.0, dur: 1.2, type: "sine", vol: 0.09 },
        ],
      },
      northern_lights: {
        // 5-second ethereal Arctic Harp & Aurora Swell
        pad: [220.0, 293.66, 369.99, 440.0],
        notes: [
          { freq: 440.0, t: 0.0, dur: 0.85, type: "triangle", vol: 0.08 },
          { freq: 587.33, t: 0.25, dur: 0.85, type: "sine", vol: 0.09 },
          { freq: 739.99, t: 0.5, dur: 0.9, type: "sine", vol: 0.09 },
          { freq: 880.0, t: 0.78, dur: 1.0, type: "sine", vol: 0.1 },
          { freq: 1174.66, t: 1.1, dur: 1.1, type: "sine", vol: 0.09 },
          { freq: 987.77, t: 1.65, dur: 0.8, type: "triangle", vol: 0.08 },
          { freq: 880.0, t: 1.95, dur: 0.85, type: "sine", vol: 0.09 },
          { freq: 739.99, t: 2.3, dur: 0.9, type: "sine", vol: 0.08 },
          { freq: 1174.66, t: 2.75, dur: 0.95, type: "sine", vol: 0.1 },
          { freq: 1318.5, t: 3.1, dur: 0.95, type: "sine", vol: 0.09 },
          { freq: 1479.98, t: 3.45, dur: 1.35, type: "sine", vol: 0.1 },
          { freq: 1760.0, t: 4.0, dur: 1.3, type: "sine", vol: 0.08 },
        ],
      },
      grand_sparkle: {
        // 5-second Grand Royal Fanfare + Sparkling Fireworks Chimes
        pad: [261.63, 329.63, 392.0, 523.25],
        notes: [
          { freq: 392.0, t: 0.0, dur: 0.6, type: "triangle", vol: 0.09 },
          { freq: 523.25, t: 0.16, dur: 0.65, type: "triangle", vol: 0.1 },
          { freq: 659.25, t: 0.34, dur: 0.7, type: "triangle", vol: 0.1 },
          { freq: 783.99, t: 0.54, dur: 0.9, type: "sine", vol: 0.11 },
          { freq: 1046.5, t: 0.82, dur: 1.0, type: "sine", vol: 0.11 },
          { freq: 987.77, t: 1.35, dur: 0.55, type: "triangle", vol: 0.09 },
          { freq: 1046.5, t: 1.6, dur: 0.7, type: "sine", vol: 0.1 },
          { freq: 1318.5, t: 1.95, dur: 0.95, type: "sine", vol: 0.11 },
          { freq: 1567.98, t: 2.3, dur: 1.1, type: "sine", vol: 0.11 },
          { freq: 1318.5, t: 2.9, dur: 0.6, type: "triangle", vol: 0.09 },
          { freq: 1567.98, t: 3.2, dur: 0.7, type: "sine", vol: 0.1 },
          { freq: 1760.0, t: 3.55, dur: 0.8, type: "sine", vol: 0.1 },
          { freq: 2093.0, t: 3.95, dur: 1.4, type: "sine", vol: 0.11 },
        ],
      },
    };

    const m = melodies[tier];
    const totalDur = tier === "classic" || tier === "gold_foil" ? 1.8 : 5.4;

    // Warm holiday chord pad underneath
    for (const freq of m.pad) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 0.45);
      gain.gain.setValueAtTime(0.028, now + Math.max(0.5, totalDur - 0.9));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + totalDur + 0.08);
    }

    // Sparkling melody notes
    for (const n of m.notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, now + n.t);
      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(n.vol, now + n.t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.06);
    }

    const timer = window.setTimeout(() => ctx.close().catch(() => {}), (totalDur + 0.4) * 1000);
    return () => {
      window.clearTimeout(timer);
      ctx.close().catch(() => {});
    };
  } catch {
    return () => {};
  }
}

interface TierDesign {
  editionBadge: string;
  stageSubtitle: string;
  unwrapCta: string;
  backdropStyle: string;
  cardFrameStyle: string;
  bannerBg: string;
  letterBg: string;
  letterBorder: string;
  inkColor: string;
  accentColor: string;
  mutedColor: string;
  isDark: boolean;
}

const TIER_DESIGNS: Record<TierKey, TierDesign> = {
  classic: {
    editionBadge: "CLASSIC HOLIDAY LETTER",
    stageSubtitle: "Wrapped in velvet crimson & warm satin ribbon",
    unwrapCta: "Pull Ribbon to Open",
    backdropStyle: "radial-gradient(circle at 50% 35%, rgba(181,45,80,0.28), rgba(7,13,29,0.92) 72%)",
    cardFrameStyle: "border-2 border-[#D8A746] bg-[#FFF9ED] text-[#263044] shadow-[0_24px_70px_rgba(0,0,0,0.6)]",
    bannerBg: "linear-gradient(135deg, #5B1429 0%, #8C203D 50%, #4A1021 100%)",
    letterBg: "#FFFFFF",
    letterBorder: "#E5D6BB",
    inkColor: "#263044",
    accentColor: "#B52D50",
    mutedColor: "#6B7280",
    isDark: false,
  },
  gold_foil: {
    editionBadge: "24K GOLD FOIL EDITION",
    stageSubtitle: "Shimmering gold foil confetti & music-box chime",
    unwrapCta: "Unwrap 24K Gold Gift",
    backdropStyle:
      "radial-gradient(circle at 50% 30%, rgba(232,185,75,0.34), rgba(28,16,6,0.94) 72%)",
    cardFrameStyle:
      "border-2 border-[#F0C764] bg-gradient-to-b from-[#FFFDF5] via-[#FFF6DC] to-[#FBE5A4] text-[#3E2208] shadow-[0_0_80px_rgba(240,199,100,0.45)]",
    bannerBg:
      "radial-gradient(circle at 50% 25%, rgba(255,245,204,0.45), transparent 60%), linear-gradient(135deg, #6E420D 0%, #B87B1E 48%, #573108 100%)",
    letterBg: "rgba(255,253,246,0.96)",
    letterBorder: "#E6B951",
    inkColor: "#3E2208",
    accentColor: "#A66A12",
    mutedColor: "#7C5B2B",
    isDark: false,
  },
  frosted: {
    editionBadge: "WINTER CRYSTAL SNOW GLOBE",
    stageSubtitle: "Interactive crystalline snowfall, winter celesta & keepsake card",
    unwrapCta: "Shake Globe & Unwrap",
    backdropStyle:
      "radial-gradient(circle at 50% 28%, rgba(125,205,255,0.36), rgba(10,24,48,0.95) 72%)",
    cardFrameStyle:
      "border-2 border-[#9AD2F8] bg-gradient-to-b from-[#0E2444] via-[#153560] to-[#0B1D38] text-[#F2F9FF] shadow-[0_0_90px_rgba(125,205,255,0.42)]",
    bannerBg:
      "radial-gradient(circle at 50% 45%, rgba(186,230,253,0.45), rgba(30,78,128,0.75) 55%, #0D2240 100%)",
    letterBg: "rgba(244,250,255,0.95)",
    letterBorder: "#9AD2F8",
    inkColor: "#132E4F",
    accentColor: "#2563A6",
    mutedColor: "#4B6A8C",
    isDark: true,
  },
  northern_lights: {
    editionBadge: "NORTHERN LIGHTS THEATER",
    stageSubtitle: "Living Arctic aurora curtains, shooting stars & luminous velvet card",
    unwrapCta: "Illuminate the Aurora",
    backdropStyle:
      "radial-gradient(ellipse at 30% 20%, rgba(62,214,178,0.35), transparent 55%), radial-gradient(ellipse at 72% 28%, rgba(164,114,232,0.36), transparent 55%), rgba(5,11,26,0.96)",
    cardFrameStyle:
      "border-2 border-[#8CE8D0] bg-gradient-to-b from-[#081530] via-[#10264C] to-[#1A1442] text-[#FFF9ED] shadow-[0_0_95px_rgba(140,232,208,0.45)]",
    bannerBg:
      "radial-gradient(ellipse at 25% 30%, rgba(62,214,178,0.52), transparent 60%), radial-gradient(ellipse at 78% 40%, rgba(176,120,242,0.5), transparent 60%), linear-gradient(180deg, #07122B 0%, #112C4A 100%)",
    letterBg: "rgba(9,19,44,0.82)",
    letterBorder: "rgba(140,232,208,0.5)",
    inkColor: "#FFF9ED",
    accentColor: "#8CE8D0",
    mutedColor: "#A9C4E2",
    isDark: true,
  },
  grand_sparkle: {
    editionBadge: "GRAND ROSE COLLECTOR'S SHOW",
    stageSubtitle: "Multi-burst golden fireworks, velvet rose petals & royal keepsake",
    unwrapCta: "Launch Grand Fireworks",
    backdropStyle:
      "radial-gradient(circle at 50% 28%, rgba(240,199,100,0.36), rgba(48,9,27,0.94) 55%, rgba(16,3,10,0.97) 100%)",
    cardFrameStyle:
      "border-2 border-[#F3CF72] bg-gradient-to-b from-[#3E0C24] via-[#591334] to-[#230614] text-[#FFF9ED] shadow-[0_0_110px_rgba(243,207,114,0.58)]",
    bannerBg:
      "radial-gradient(circle at 50% 35%, rgba(243,207,114,0.45), rgba(145,25,68,0.75) 55%, #2D0819 100%)",
    letterBg: "linear-gradient(180deg, #FFFDF8 0%, #FFF4E6 100%)",
    letterBorder: "#F3CF72",
    inkColor: "#3D0D23",
    accentColor: "#B52D50",
    mutedColor: "#7E4A60",
    isDark: true,
  },
};

export function GiftRevealModal({
  open,
  onClose,
  dayNumber,
  unlockDate,
  ownerName,
  senderDisplayName,
  body,
  stickerId,
  wrapType,
  isPreview = false,
  isAnonymous = false,
  replyEventCode,
  lastStarsEarned = 0,
  onDelete,
  onUpgradeFromPreview,
  upgradeCtaLabel,
}: GiftRevealProps) {
  const tier = normalizeTier(wrapType);
  const design = TIER_DESIGNS[tier];
  const videoSrc = getVideoSrcForTier(tier);
  const [phase, setPhase] = useState<"stage" | "cinema" | "revealed">("stage");
  const [muted, setMuted] = useState(false);
  const [burstSeed, setBurstSeed] = useState(0);
  const [savingPng, setSavingPng] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);

  const stopAudio = () => {
    if (stopAudioRef.current) {
      stopAudioRef.current();
      stopAudioRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      stopAudio();
    }
    return () => stopAudio();
  }, [open]);

  const stickerObj = STICKERS.find((s) => s.id === stickerId) || STICKERS[0];
  const wrapObj = WRAPS.find((w) => w.id === tier) || WRAPS[0];
  const giftImg = getGiftImgForTier(tier);

  useEffect(() => {
    if (!open) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("revealed");
      return;
    }
    setPhase("stage");
    setBurstSeed((s) => s + 1);
  }, [open, tier, dayNumber]);

  const triggerUnwrap = () => {
    setBurstSeed((s) => s + 1);
    stopAudio();
    if (!muted) {
      stopAudioRef.current = playCinemaMusic(tier);
    }
    if (videoSrc) {
      setPhase("cinema");
      return;
    }
    setPhase("revealed");
  };

  const finishCinemaToLetter = () => {
    setPhase("revealed");
    setBurstSeed((s) => s + 1);
  };

  // Rich 60fps Canvas Theater (active in BOTH stage and revealed, intensifies on burstSeed!)
  useEffect(() => {
    if (!open) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    type Particle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      color: string;
      rot: number;
      vrot: number;
      life: number;
      maxLife: number;
      kind: "confetti" | "bokeh_snow" | "star" | "spark" | "petal" | "meteor";
      trail?: { x: number; y: number }[];
    };

    const particles: Particle[] = [];
    const W = () => canvas.width;
    const H = () => canvas.height;

    const spawnFirework = (cx: number, cy: number, palette: string[], count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 2.4 + Math.random() * 6.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.9,
          size: 2.2 + Math.random() * 3.4,
          alpha: 1,
          color: palette[i % palette.length],
          rot: 0,
          vrot: 0,
          life: 0,
          maxLife: 58 + Math.random() * 44,
          kind: "spark",
          trail: [],
        });
      }
    };

    const isRevealed = phase === "revealed";

    if (tier === "gold_foil") {
      const colors = ["#FFF6CC", "#F7D87C", "#E6B445", "#D4982A", "#FFEAA0"];
      const count = isRevealed ? 130 : 45;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: (Math.random() - 0.5) * 1.8,
          vy: (isRevealed ? 1.8 : 0.8) + Math.random() * 2.4,
          size: 6 + Math.random() * 8,
          alpha: 0.85,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.16,
          life: Math.random() * 80,
          maxLife: 9999,
          kind: "confetti",
        });
      }
      if (isRevealed) {
        spawnFirework(W() * 0.5, H() * 0.42, colors, 45);
      }
    } else if (tier === "frosted") {
      const colors = ["#FFFFFF", "#E0F2FE", "#BAE6FD", "#7DD3FC"];
      const count = isRevealed ? 140 : 65;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: (Math.random() - 0.5) * (isRevealed ? 1.5 : 0.7),
          vy: (isRevealed ? 1.4 : 0.7) + Math.random() * 2.4,
          size: 2.5 + Math.random() * 8.5,
          alpha: 0.25 + Math.random() * 0.65,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.03,
          life: Math.random() * 100,
          maxLife: 9999,
          kind: "bokeh_snow",
        });
      }
      if (isRevealed) {
        spawnFirework(W() * 0.5, H() * 0.4, colors, 40);
      }
    } else if (tier === "northern_lights") {
      const colors = ["#8CE8D0", "#B8F7E6", "#D8B8E8", "#FFFFFF", "#7CC4FA"];
      for (let i = 0; i < 110; i++) {
        particles.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.1 - Math.random() * 0.35,
          size: 1.5 + Math.random() * 3.5,
          alpha: Math.random(),
          color: colors[i % colors.length],
          rot: 0,
          vrot: 0,
          life: Math.random() * 100,
          maxLife: 9999,
          kind: "star",
        });
      }
      if (isRevealed) {
        spawnFirework(W() * 0.5, H() * 0.38, colors, 44);
      }
    } else if (tier === "grand_sparkle") {
      const fwColors = ["#FFF2B2", "#FFD166", "#F79AC0", "#FF6B9D", "#F3CF72", "#FFFFFF"];
      const petalColors = ["#F48FB1", "#D84B78", "#FCE4EC", "#F6C99E", "#F3CF72"];
      for (let i = 0; i < (isRevealed ? 65 : 28); i++) {
        particles.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: (Math.random() - 0.5) * 1.6,
          vy: 1.0 + Math.random() * 1.8,
          size: 7 + Math.random() * 7,
          alpha: 0.9,
          color: petalColors[i % petalColors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.07,
          life: Math.random() * 100,
          maxLife: 9999,
          kind: "petal",
        });
      }
      if (isRevealed) {
        spawnFirework(W() * 0.22, H() * 0.26, fwColors, 48);
        spawnFirework(W() * 0.78, H() * 0.24, fwColors, 48);
        spawnFirework(W() * 0.5, H() * 0.16, fwColors, 54);
      }
    } else {
      for (let i = 0; i < 36; i++) {
        particles.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: (Math.random() - 0.5) * 0.3,
          vy: -0.2 - Math.random() * 0.3,
          size: 1.6 + Math.random() * 2.4,
          alpha: 0.5,
          color: "#F2D58B",
          rot: 0,
          vrot: 0,
          life: Math.random() * 60,
          maxLife: 9999,
          kind: "star",
        });
      }
    }

    let frame = 0;
    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, W(), H());

      // Flowing Multi-Band Aurora Curtains + Shooting Stars for northern_lights
      if (tier === "northern_lights") {
        ctx.save();
        for (let b = 0; b < 4; b++) {
          const grad = ctx.createLinearGradient(0, 0, W(), H() * 0.65);
          grad.addColorStop(0, "rgba(62, 214, 178, 0)");
          grad.addColorStop(
            0.3,
            b % 2 === 0 ? "rgba(62, 214, 178, 0.26)" : "rgba(168, 118, 240, 0.24)"
          );
          grad.addColorStop(
            0.65,
            b % 2 === 0 ? "rgba(104, 198, 255, 0.22)" : "rgba(92, 236, 198, 0.22)"
          );
          grad.addColorStop(1, "rgba(154, 102, 224, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          const baseY = H() * (0.08 + b * 0.1);
          ctx.moveTo(0, baseY);
          for (let x = 0; x <= W(); x += 32) {
            const y =
              baseY +
              Math.sin(x * 0.0045 + frame * 0.022 + b * 1.6) * 44 +
              Math.cos(x * 0.009 - frame * 0.015) * 18;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(W(), baseY + 170);
          ctx.lineTo(0, baseY + 170);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Occasional shooting star
        if (isRevealed && frame % 85 === 0) {
          particles.push({
            x: Math.random() * W() * 0.7,
            y: Math.random() * H() * 0.25,
            vx: 9 + Math.random() * 5,
            vy: 3.5 + Math.random() * 2.5,
            size: 2.5,
            alpha: 1,
            color: "#E0FFF8",
            rot: 0,
            vrot: 0,
            life: 0,
            maxLife: 34,
            kind: "meteor",
            trail: [],
          });
        }
      }

      // Continuous grand fireworks for grand_sparkle
      if (tier === "grand_sparkle" && isRevealed && frame % 58 === 0 && particles.length < 280) {
        const fwColors = ["#FFF2B2", "#FFD166", "#F79AC0", "#FF6B9D", "#F3CF72", "#FFFFFF"];
        spawnFirework(
          W() * (0.14 + Math.random() * 0.72),
          H() * (0.12 + Math.random() * 0.42),
          fwColors,
          44
        );
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.kind === "spark" || p.kind === "meteor") {
          if (p.kind === "spark") {
            p.vy += 0.065;
            p.vx *= 0.985;
          }
          if (p.trail) {
            p.trail.push({ x: p.x, y: p.y });
            if (p.trail.length > (p.kind === "meteor" ? 12 : 6)) p.trail.shift();
          }
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          if (p.trail && p.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(p.trail[0].x, p.trail[0].y);
            for (const pt of p.trail) ctx.lineTo(pt.x, pt.y);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = p.alpha * 0.55;
            ctx.lineWidth = p.size * 0.7;
            ctx.stroke();
          }
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "confetti") {
          p.x += Math.sin(p.life * 0.05) * 0.8;
          if (p.y > H() + 20) {
            p.y = -15;
            p.x = Math.random() * W();
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.5);
          ctx.restore();
        } else if (p.kind === "bokeh_snow") {
          p.x += Math.sin(p.life * 0.025 + p.rot) * 0.7;
          if (p.y > H() + 18) {
            p.y = -15;
            p.x = Math.random() * W();
          }
          ctx.save();
          const rad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          rad.addColorStop(0, "rgba(255,255,255,0.95)");
          rad.addColorStop(0.45, "rgba(186,230,253,0.55)");
          rad.addColorStop(1, "rgba(186,230,253,0)");
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = rad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "petal") {
          p.x += Math.sin(p.life * 0.04) * 1.1;
          if (p.y > H() + 20) {
            p.y = -18;
            p.x = Math.random() * W();
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.36, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "star") {
          if (p.y < -10) p.y = H() + 10;
          const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(p.life * 0.045));
          ctx.save();
          ctx.globalAlpha = twinkle;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [open, phase, tier, burstSeed]);

  const downloadKeepsakePng = async () => {
    setSavingPng(true);
    try {
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1350;
      const ctx = c.getContext("2d");
      if (!ctx) return;

      const palettes: Record<
        TierKey,
        { bg1: string; bg2: string; cardBg: string; border: string; ink: string; accent: string; label: string }
      > = {
        classic: {
          bg1: "#17264D",
          bg2: "#263D70",
          cardBg: "#FFF9ED",
          border: "#D8A746",
          ink: "#263044",
          accent: "#B52D50",
          label: "CLASSIC HOLIDAY LETTER",
        },
        gold_foil: {
          bg1: "#4A290B",
          bg2: "#1D0E04",
          cardBg: "#FFFBF0",
          border: "#F0C764",
          ink: "#3E2208",
          accent: "#B57A1A",
          label: "24K GOLD FOIL EDITION",
        },
        frosted: {
          bg1: "#0B1E3B",
          bg2: "#1C4678",
          cardBg: "#F4FAFF",
          border: "#9AD2F8",
          ink: "#132E4F",
          accent: "#2563A6",
          label: "WINTER CRYSTAL SNOW GLOBE",
        },
        northern_lights: {
          bg1: "#07122B",
          bg2: "#163F4D",
          cardBg: "#0D1B3B",
          border: "#8CE8D0",
          ink: "#FFF9ED",
          accent: "#8CE8D0",
          label: "NORTHERN LIGHTS EDITION",
        },
        grand_sparkle: {
          bg1: "#4A0E2A",
          bg2: "#1B0511",
          cardBg: "#FFF9F2",
          border: "#F3CF72",
          ink: "#3D0D23",
          accent: "#B52D50",
          label: "GRAND ROSE COLLECTOR'S EDITION",
        },
      };

      const p = palettes[tier];
      const bg = ctx.createLinearGradient(0, 0, 0, c.height);
      bg.addColorStop(0, p.bg1);
      bg.addColorStop(1, p.bg2);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);

      ctx.fillStyle = "rgba(255,249,237,0.4)";
      for (let i = 0; i < 80; i++) {
        const sx = (i * 197) % 1080;
        const sy = (i * 313) % 1350;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      const pad = 74;
      ctx.fillStyle = p.cardBg;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(pad, 110, c.width - pad * 2, c.height - 220, 42);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = p.border;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pad + 18, 128, c.width - (pad + 18) * 2, c.height - 256, 30);
      ctx.stroke();
      ctx.globalAlpha = 1;

      const loadImg = (src: string) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          const im = new Image();
          im.crossOrigin = "anonymous";
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = src;
        });

      const [giftEl, stickerEl] = await Promise.all([loadImg(giftImg), loadImg(stickerObj.src)]);
      if (giftEl) ctx.drawImage(giftEl, c.width / 2 - 120, 168, 240, 240);
      if (stickerEl) ctx.drawImage(stickerEl, c.width / 2 + 72, 326, 84, 84);

      ctx.fillStyle = p.accent;
      ctx.font = "bold 24px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`✦  ${p.label}  ✦`, c.width / 2, 456);

      ctx.fillStyle = p.ink;
      ctx.font = "bold 48px Georgia, serif";
      ctx.fillText(`Day ${dayNumber} · For ${ownerName}`, c.width / 2, 524);

      ctx.font = "italic 44px Georgia, serif";
      const words = (body.trim() || "Wishing you the warmest holiday season!").split(/\s+/);
      const lines: string[] = [];
      let cur = "";
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > 760) {
          if (cur) lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);

      let y = 640;
      for (const line of lines.slice(0, 7)) {
        ctx.fillText(line, c.width / 2, y);
        y += 66;
      }

      ctx.fillStyle = p.accent;
      ctx.font = "bold 34px Georgia, serif";
      ctx.fillText(`— From ${senderDisplayName || "A Friend"}`, c.width / 2, 1095);

      ctx.fillStyle = p.ink;
      ctx.globalAlpha = 0.6;
      ctx.font = "22px Inter, Arial, sans-serif";
      ctx.fillText(`Unlocked ${unlockDate} · advent-with-friend.win`, c.width / 2, 1152);
      ctx.globalAlpha = 1;

      const url = c.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `advent-day-${dayNumber}-${tier}.png`;
      a.click();
    } finally {
      setSavingPng(false);
    }
  };

  if (!open) return null;

  const showKeepsakeDownload =
    tier === "frosted" || tier === "northern_lights" || tier === "grand_sparkle" || tier === "gold_foil";

  return (
    <div
      style={{ background: design.backdropStyle }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Day ${dayNumber} gift reveal`}
    >
      {/* Full-viewport 60fps Canvas Celebration Theater */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      {phase === "cinema" && videoSrc ? (
        /* ACT 2: Douyin-Style Full-Screen 3D Transparent Video Gift Theater
           IMPORTANT: Video is placed directly as a child of the modal backdrop (NO z-index wrapper!)
           so mix-blend-mode: screen blends directly against the starry aurora/snow/fireworks stage! */
        <>
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay
            playsInline
            muted={muted}
            onEnded={finishCinemaToLetter}
            onError={finishCinemaToLetter}
            style={{
              mixBlendMode: "screen",
              WebkitMaskImage:
                "radial-gradient(ellipse 72% 72% at 50% 50%, black 58%, transparent 98%)",
              maskImage:
                "radial-gradient(ellipse 72% 72% at 50% 50%, black 58%, transparent 98%)",
            }}
            className="pointer-events-none fixed inset-0 m-auto max-h-[82vh] w-[94vw] max-w-[1040px] object-contain"
          />

          {/* Douyin-style Floating Luxury Sender Banner */}
          <div className="douyin-gift-banner gift-sheen fixed top-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 overflow-hidden rounded-full border-2 border-[#F3CF72] bg-gradient-to-r from-[#3B0C23]/92 via-[#6E1A3E]/92 to-[#3B0C23]/92 px-5 py-2.5 text-[#FFF9ED] shadow-[0_0_40px_rgba(243,207,114,0.65)]">
            <img src={giftImg} alt="" width={36} height={36} className="h-9 w-9 object-contain" />
            <div className="whitespace-nowrap text-left">
              <p className="text-[10px] font-extrabold tracking-widest text-[#F3CF72] uppercase">
                ✦ {design.editionBadge} ✦
              </p>
              <p className="font-display text-sm font-bold sm:text-base">
                {senderDisplayName || "A Friend"} sent{" "}
                <span className="text-[#FFE48F]">{wrapObj.label}</span> to {ownerName}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="fixed bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = !muted;
                setMuted(next);
                if (next) stopAudio();
                else stopAudioRef.current = playCinemaMusic(tier);
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-4 text-xs font-bold text-white backdrop-blur-sm hover:bg-black/65"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {muted ? "Unmute" : "Music On"}
            </button>
            <button
              type="button"
              onClick={finishCinemaToLetter}
              className="btn-primary !min-h-10 !px-5 !text-xs"
            >
              Open Letter →
            </button>
          </div>
        </>
      ) : phase === "stage" ? (
        /* ACT 1: Interactive Theatrical Gift Stage (Snow Globe / Aurora Theater / Grand Fireworks Stage) */
        <div
          className={`relative z-10 w-full max-w-[460px] overflow-hidden rounded-[30px] p-7 text-center ${design.cardFrameStyle}`}
        >
          <button
            type="button"
            aria-label="Close reveal"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/25 text-white transition hover:bg-black/45"
          >
            <X className="h-4 w-4" />
          </button>

          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-extrabold tracking-widest uppercase"
            style={{
              borderColor: design.accentColor,
              color: design.isDark ? "#FFF9ED" : design.accentColor,
              background: design.isDark ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.7)",
            }}
          >
            <Sparkles className="h-3 w-3" />
            {isPreview ? `Live Preview · ${design.editionBadge}` : design.editionBadge}
          </span>

          {/* Bespoke Visual Centerpiece */}
          <div className="relative mx-auto mt-6 flex h-56 w-56 items-center justify-center">
            {tier === "frosted" ? (
              /* Glass Crystal Snow Globe Dome */
              <div className="relative flex h-52 w-52 items-center justify-center rounded-full border-2 border-[#BAE6FD]/75 bg-gradient-to-b from-[#60A5FA]/25 via-[#1E3A5F]/65 to-[#0C213E]/90 shadow-[inset_0_12px_30px_rgba(255,255,255,0.45),0_0_50px_rgba(125,205,255,0.5)]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-7 h-10 w-16 -rotate-25 rounded-full bg-white/30 blur-md"
                />
                <img
                  src={giftImg}
                  alt=""
                  width={150}
                  height={150}
                  className="relative z-10 h-36 w-36 animate-bounce object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-3 h-6 w-36 rounded-full border border-[#BAE6FD]/60 bg-gradient-to-r from-[#1E3A5F] via-[#3B6998] to-[#1E3A5F] shadow-lg"
                />
              </div>
            ) : (
              /* Illuminated Velvet Spotlight Pedestal */
              <div className="relative flex h-52 w-52 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute inset-2 animate-pulse rounded-full blur-2xl"
                  style={{
                    background:
                      tier === "northern_lights"
                        ? "radial-gradient(circle, rgba(140,232,208,0.65), rgba(164,114,232,0.25), transparent 70%)"
                        : tier === "grand_sparkle"
                        ? "radial-gradient(circle, rgba(243,207,114,0.75), rgba(224,90,132,0.35), transparent 70%)"
                        : "radial-gradient(circle, rgba(242,213,139,0.7), transparent 70%)",
                  }}
                />
                <img
                  src={giftImg}
                  alt=""
                  width={176}
                  height={176}
                  onClick={triggerUnwrap}
                  className="relative z-10 h-44 w-44 cursor-pointer object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.55)] transition-transform duration-200 hover:scale-105"
                />
                <img
                  src={stickerObj.src}
                  alt=""
                  width={44}
                  height={44}
                  className="pointer-events-none absolute right-5 bottom-6 z-20 drop-shadow-lg"
                />
              </div>
            )}
          </div>

          <h2 className="font-display mt-5 text-2xl font-bold">
            Day {dayNumber} Gift for {ownerName}
          </h2>
          <p className="mt-1.5 text-xs opacity-80">{design.stageSubtitle}</p>

          <button
            type="button"
            onClick={triggerUnwrap}
            className="btn-primary mt-6 w-full !text-base shadow-xl"
          >
            <Sparkles className="h-4 w-4" />
            {design.unwrapCta}
          </button>
          <p className="mt-2.5 text-[11px] opacity-65">
            From {senderDisplayName || "A Friend"} · Sound &amp; celebration included
          </p>
        </div>
      ) : (
        /* ACT 3: Gallery-Worthy Heirloom Keepsake Card */
        <div
          className={`relative z-10 max-h-[92vh] w-full max-w-[540px] overflow-y-auto rounded-[28px] ${design.cardFrameStyle}`}
        >
          {/* Illustrated Scenic Header Banner */}
          <div
            style={{ background: design.bannerBg }}
            className="relative overflow-hidden px-6 pt-5 pb-7 text-center text-[#FFF9ED]"
          >
            {/* Subtle decorative corner filigree */}
            <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
              <button
                type="button"
                title="Replay unwrap show"
                onClick={() => {
                  setPhase("stage");
                  setBurstSeed((s) => s + 1);
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/25 text-white transition hover:bg-black/45"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title={muted ? "Unmute music" : "Mute music"}
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  if (next) stopAudio();
                  else stopAudioRef.current = playCinemaMusic(tier);
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/25 text-white transition hover:bg-black/45"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Close reveal"
                onClick={onClose}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/25 text-white transition hover:bg-black/45"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-black/25 px-3 py-0.5 text-[10px] font-extrabold tracking-widest uppercase backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[#F2D58B]" />
              {isPreview ? `Live Preview · ${design.editionBadge}` : design.editionBadge}
            </span>

            <div className="relative mx-auto mt-3 flex h-24 w-24 items-center justify-center">
              <img
                src={giftImg}
                alt=""
                width={96}
                height={96}
                className="h-24 w-24 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)]"
              />
              <img
                src={stickerObj.src}
                alt={stickerObj.label}
                width={34}
                height={34}
                className="absolute -right-1 bottom-0 drop-shadow-md"
              />
            </div>

            <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-white">
              From {senderDisplayName || "A Friend"}
            </h2>
            <p className="mt-0.5 text-xs text-white/80">
              Day {dayNumber} · Unlocks {unlockDate}
              {lastStarsEarned > 0 ? ` · +${lastStarsEarned} ★ earned` : ""}
            </p>
          </div>

          {/* Embossed Double-Border Keepsake Letter Body */}
          <div className="p-5 sm:p-6">
            <div
              style={{
                background: design.letterBg,
                borderColor: design.letterBorder,
                color: design.inkColor,
              }}
              className="relative rounded-2xl border-2 p-5 shadow-inner"
            >
              <span
                aria-hidden="true"
                style={{ color: design.accentColor }}
                className="pointer-events-none absolute top-2.5 left-3 text-xs opacity-60"
              >
                ✦
              </span>
              <span
                aria-hidden="true"
                style={{ color: design.accentColor }}
                className="pointer-events-none absolute top-2.5 right-3 text-xs opacity-60"
              >
                ✦
              </span>

              <p className="font-hand px-2 py-1 text-center whitespace-pre-wrap text-[27px] leading-relaxed">
                {body.trim() ||
                  `Dear ${ownerName}, wishing you the coziest, most magical holiday season filled with joy!`}
              </p>

              <div
                style={{ color: design.mutedColor, borderColor: design.letterBorder }}
                className="mt-4 flex items-center justify-between border-t pt-3 text-xs"
              >
                <span>
                  To <strong style={{ color: design.inkColor }}>{ownerName}</strong>
                </span>
                <span>
                  Sealed with{" "}
                  <strong style={{ color: design.accentColor }}>{wrapObj.label}</strong>
                </span>
              </div>
            </div>

            {/* Action Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
              {isPreview ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-secondary !min-h-10 !px-4 !text-xs"
                    >
                      Back to Editor
                    </button>
                    {showKeepsakeDownload && (
                      <button
                        type="button"
                        disabled={savingPng}
                        onClick={downloadKeepsakePng}
                        className="btn-secondary !min-h-10 !px-3.5 !text-xs"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {savingPng ? "Saving..." : "Sample PNG"}
                      </button>
                    )}
                  </div>
                  {onUpgradeFromPreview && upgradeCtaLabel && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onUpgradeFromPreview();
                      }}
                      className="btn-primary !min-h-10 !px-5 !text-xs"
                    >
                      {upgradeCtaLabel}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    {showKeepsakeDownload && (
                      <button
                        type="button"
                        disabled={savingPng}
                        onClick={downloadKeepsakePng}
                        className="btn-secondary !min-h-10 !px-4 !text-xs"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {savingPng ? "Saving..." : "Save Keepsake Card (PNG)"}
                      </button>
                    )}
                    {replyEventCode && !isAnonymous && (
                      <Link
                        href={`/s/${replyEventCode}`}
                        className="btn-primary !min-h-10 !px-4 !text-xs no-underline"
                      >
                        Reply to {senderDisplayName}
                      </Link>
                    )}
                  </div>
                  {onDelete && (
                    <button
                      type="button"
                      onClick={onDelete}
                      className="btn-danger !min-h-10 !px-3.5 !text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
