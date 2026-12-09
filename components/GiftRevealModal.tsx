"use client";

import Link from "next/link";
import { Download, Sparkles, Trash2, Volume2, VolumeX, X } from "lucide-react";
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
      return GIFT_IMG.frost;
    case "northern_lights":
      return GIFT_IMG.amethyst;
    case "grand_sparkle":
      return GIFT_IMG.rose;
    default:
      return GIFT_IMG.crimson;
  }
}

function playRevealChime(tier: TierKey) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const sequences: Record<TierKey, { freq: number; delay: number; dur: number; type: OscillatorType }[]> = {
      classic: [
        { freq: 523.25, delay: 0, dur: 0.35, type: "sine" },
        { freq: 659.25, delay: 0.1, dur: 0.45, type: "sine" },
      ],
      gold_foil: [
        { freq: 523.25, delay: 0, dur: 0.45, type: "triangle" },
        { freq: 659.25, delay: 0.09, dur: 0.45, type: "triangle" },
        { freq: 783.99, delay: 0.18, dur: 0.55, type: "triangle" },
        { freq: 1046.5, delay: 0.28, dur: 0.85, type: "sine" },
      ],
      frosted: [
        { freq: 659.25, delay: 0, dur: 0.5, type: "sine" },
        { freq: 987.77, delay: 0.08, dur: 0.5, type: "sine" },
        { freq: 1318.5, delay: 0.17, dur: 0.7, type: "sine" },
        { freq: 1567.98, delay: 0.27, dur: 0.9, type: "sine" },
      ],
      northern_lights: [
        { freq: 293.66, delay: 0, dur: 1.1, type: "sine" },
        { freq: 440.0, delay: 0.06, dur: 1.0, type: "triangle" },
        { freq: 587.33, delay: 0.16, dur: 0.95, type: "sine" },
        { freq: 739.99, delay: 0.28, dur: 0.9, type: "sine" },
        { freq: 1174.66, delay: 0.4, dur: 1.1, type: "sine" },
      ],
      grand_sparkle: [
        { freq: 392.0, delay: 0, dur: 0.8, type: "triangle" },
        { freq: 523.25, delay: 0.07, dur: 0.8, type: "triangle" },
        { freq: 659.25, delay: 0.14, dur: 0.85, type: "triangle" },
        { freq: 783.99, delay: 0.22, dur: 0.95, type: "sine" },
        { freq: 1046.5, delay: 0.32, dur: 1.1, type: "sine" },
        { freq: 1318.5, delay: 0.42, dur: 1.25, type: "sine" },
      ],
    };

    const notes = sequences[tier];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      gain.gain.setValueAtTime(0.0001, now + n.delay);
      gain.gain.exponentialRampToValueAtTime(0.09, now + n.delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.dur + 0.05);
    }
    setTimeout(() => ctx.close().catch(() => {}), 2200);
  } catch {
    // Ignore audio errors if blocked
  }
}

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
  const [phase, setPhase] = useState<"unwrapping" | "revealed">("unwrapping");
  const [muted, setMuted] = useState(false);
  const [savingPng, setSavingPng] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    setPhase("unwrapping");
    const timer = window.setTimeout(() => {
      setPhase("revealed");
      if (!muted) playRevealChime(tier);
    }, 950);

    return () => window.clearTimeout(timer);
  }, [open, tier, dayNumber, muted]);

  // 60fps HTML5 Canvas Particle FX for Gold Foil / Frosted / Aurora / Grand Rose
  useEffect(() => {
    if (!open || phase !== "revealed") return;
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
      kind: "confetti" | "snow" | "star" | "spark" | "petal";
    };

    const particles: Particle[] = [];
    const W = () => canvas.width;
    const H = () => canvas.height;

    const spawnBurst = (cx: number, cy: number, palette: string[], count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
        const speed = 2.2 + Math.random() * 5.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: 2.2 + Math.random() * 3.2,
          alpha: 1,
          color: palette[i % palette.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.15,
          life: 0,
          maxLife: 55 + Math.random() * 40,
          kind: "spark",
        });
      }
    };

    // Initial burst on reveal
    if (tier === "gold_foil") {
      const colors = ["#F9E7A8", "#E8B94B", "#D8A746", "#FFF7D6", "#C98D26"];
      for (let i = 0; i < 90; i++) {
        particles.push({
          x: Math.random() * W(),
          y: -20 - Math.random() * H() * 0.6,
          vx: (Math.random() - 0.5) * 1.6,
          vy: 1.5 + Math.random() * 2.6,
          size: 6 + Math.random() * 7,
          alpha: 0.9,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.14,
          life: 0,
          maxLife: 9999,
          kind: "confetti",
        });
      }
    } else if (tier === "frosted") {
      const colors = ["#FFFFFF", "#D8EEFF", "#B5DCF8", "#E9F6FF"];
      for (let i = 0; i < 85; i++) {
        particles.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: (Math.random() - 0.5) * 0.9,
          vy: 0.8 + Math.random() * 1.8,
          size: 3 + Math.random() * 5,
          alpha: 0.55 + Math.random() * 0.45,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.03,
          life: 0,
          maxLife: 9999,
          kind: "snow",
        });
      }
    } else if (tier === "northern_lights") {
      const colors = ["#8CE8D0", "#B8F7E6", "#D8B8E8", "#FFF9ED", "#7CC4FA"];
      for (let i = 0; i < 80; i++) {
        particles.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.35,
          size: 1.8 + Math.random() * 3.2,
          alpha: Math.random(),
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: 0.04,
          life: Math.random() * 100,
          maxLife: 9999,
          kind: "star",
        });
      }
    } else if (tier === "grand_sparkle") {
      const fwColors = ["#FFE699", "#F7A6C4", "#FFD166", "#FF7597", "#FFF5D6", "#E5B451"];
      spawnBurst(W() * 0.25, H() * 0.28, fwColors, 42);
      spawnBurst(W() * 0.75, H() * 0.24, fwColors, 42);
      spawnBurst(W() * 0.5, H() * 0.18, fwColors, 48);
      // Floating velvet rose petals
      const petalColors = ["#F48FB1", "#E05A84", "#FCE4EC", "#F6C99E", "#D8A746"];
      for (let i = 0; i < 42; i++) {
        particles.push({
          x: Math.random() * W(),
          y: -20 - Math.random() * H() * 0.7,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 1.0 + Math.random() * 1.6,
          size: 7 + Math.random() * 6,
          alpha: 0.88,
          color: petalColors[i % petalColors.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.06,
          life: 0,
          maxLife: 9999,
          kind: "petal",
        });
      }
    } else {
      // Classic gentle golden sparkles
      for (let i = 0; i < 30; i++) {
        particles.push({
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: (Math.random() - 0.5) * 0.3,
          vy: -0.2 - Math.random() * 0.3,
          size: 1.5 + Math.random() * 2,
          alpha: 0.45,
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

      // Flowing Aurora Curtains for northern_lights
      if (tier === "northern_lights") {
        ctx.save();
        for (let b = 0; b < 3; b++) {
          const grad = ctx.createLinearGradient(0, 0, W(), H() * 0.55);
          grad.addColorStop(0, "rgba(62, 214, 178, 0)");
          grad.addColorStop(0.35, b % 2 === 0 ? "rgba(62, 214, 178, 0.22)" : "rgba(164, 114, 232, 0.22)");
          grad.addColorStop(0.7, b % 2 === 0 ? "rgba(116, 185, 255, 0.18)" : "rgba(92, 230, 195, 0.16)");
          grad.addColorStop(1, "rgba(154, 102, 224, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          const baseY = H() * (0.14 + b * 0.11);
          ctx.moveTo(0, baseY);
          for (let x = 0; x <= W(); x += 40) {
            const y = baseY + Math.sin(x * 0.005 + frame * 0.02 + b * 1.7) * 38;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(W(), baseY + 130);
          ctx.lineTo(0, baseY + 130);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Periodic extra firework bursts for grand_sparkle
      if (tier === "grand_sparkle" && frame % 75 === 0 && particles.length < 240) {
        const fwColors = ["#FFE699", "#F7A6C4", "#FFD166", "#FF7597", "#FFF5D6"];
        spawnBurst(
          W() * (0.18 + Math.random() * 0.64),
          H() * (0.15 + Math.random() * 0.35),
          fwColors,
          36
        );
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.kind === "spark") {
          p.vy += 0.06;
          p.vx *= 0.985;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "confetti") {
          p.x += Math.sin(p.life * 0.05) * 0.7;
          if (p.y > H() + 20) {
            p.y = -15;
            p.x = Math.random() * W();
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          ctx.restore();
        } else if (p.kind === "snow") {
          p.x += Math.sin(p.life * 0.03 + p.rot) * 0.55;
          if (p.y > H() + 15) {
            p.y = -12;
            p.x = Math.random() * W();
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.4;
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.moveTo(-p.size, 0);
            ctx.lineTo(p.size, 0);
            ctx.stroke();
            ctx.rotate(Math.PI / 3);
          }
          ctx.restore();
        } else if (p.kind === "petal") {
          p.x += Math.sin(p.life * 0.04) * 0.9;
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
          const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(p.life * 0.04));
          ctx.save();
          ctx.globalAlpha = twinkle;
          ctx.fillStyle = p.color;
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
  }, [open, phase, tier]);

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
          bg1: "#3D220D",
          bg2: "#1F1107",
          cardBg: "#FFFBF0",
          border: "#E6B951",
          ink: "#3E2208",
          accent: "#B57A1A",
          label: "24K GOLD FOIL EDITION",
        },
        frosted: {
          bg1: "#122B4A",
          bg2: "#244C78",
          cardBg: "#F4FAFF",
          border: "#92C5EB",
          ink: "#153254",
          accent: "#2C6AA0",
          label: "FROSTED WINTER EDITION",
        },
        northern_lights: {
          bg1: "#09142E",
          bg2: "#163F4D",
          cardBg: "#0F1E3E",
          border: "#8CE8D0",
          ink: "#FFF9ED",
          accent: "#8CE8D0",
          label: "NORTHERN LIGHTS EDITION",
        },
        grand_sparkle: {
          bg1: "#3D0E24",
          bg2: "#1B0612",
          cardBg: "#FFF9F2",
          border: "#E6B951",
          ink: "#3B1024",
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

      // Subtle stars on background
      ctx.fillStyle = "rgba(255,249,237,0.35)";
      for (let i = 0; i < 65; i++) {
        const sx = (i * 197) % 1080;
        const sy = (i * 313) % 1350;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner stationery card
      const pad = 76;
      ctx.fillStyle = p.cardBg;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(pad, 120, c.width - pad * 2, c.height - 240, 42);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = p.border;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pad + 18, 138, c.width - (pad + 18) * 2, c.height - 276, 30);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Load and draw 3D gift box & sticker
      const loadImg = (src: string) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          const im = new Image();
          im.crossOrigin = "anonymous";
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = src;
        });

      const [giftEl, stickerEl] = await Promise.all([loadImg(giftImg), loadImg(stickerObj.src)]);
      if (giftEl) ctx.drawImage(giftEl, c.width / 2 - 110, 178, 220, 220);
      if (stickerEl) ctx.drawImage(stickerEl, c.width / 2 + 65, 320, 80, 80);

      // Edition badge
      ctx.fillStyle = p.accent;
      ctx.font = "bold 24px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.label, c.width / 2, 446);

      ctx.fillStyle = p.ink;
      ctx.font = "bold 46px Georgia, serif";
      ctx.fillText(`Day ${dayNumber} · For ${ownerName}`, c.width / 2, 512);

      // Wrapped message text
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

      let y = 630;
      for (const line of lines.slice(0, 7)) {
        ctx.fillText(line, c.width / 2, y);
        y += 66;
      }

      // Signature & date
      ctx.fillStyle = p.accent;
      ctx.font = "bold 32px Georgia, serif";
      ctx.fillText(`— From ${senderDisplayName || "A Friend"}`, c.width / 2, 1085);

      ctx.fillStyle = p.ink;
      ctx.globalAlpha = 0.6;
      ctx.font = "22px Inter, Arial, sans-serif";
      ctx.fillText(`Unlocked ${unlockDate} · advent-with-friend.win`, c.width / 2, 1140);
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

  const isDarkCard = tier === "northern_lights";
  const modalThemeClasses: Record<TierKey, string> = {
    classic: "border-2 border-[#D8A746] bg-[#FFF9ED] text-[#443B36]",
    gold_foil:
      "border-2 border-[#E6B951] bg-gradient-to-b from-[#FFFDF4] via-[#FFF8E1] to-[#FDEEC1] text-[#3E2408] shadow-[0_0_50px_rgba(230,185,81,0.45)]",
    frosted:
      "border-2 border-[#94C9EE] bg-gradient-to-b from-[#F7FBFF] via-[#EAF4FD] to-[#D9ECFA] text-[#173354] shadow-[0_0_50px_rgba(148,201,238,0.45)]",
    northern_lights:
      "border-2 border-[#8CE8D0] bg-gradient-to-b from-[#0C1B3A] via-[#13294B] to-[#1D1B4B] text-[#FFF9ED] shadow-[0_0_55px_rgba(140,232,208,0.42)]",
    grand_sparkle:
      "border-2 border-[#F0C764] bg-gradient-to-b from-[#3A0D22] via-[#511330] to-[#260816] text-[#FFF9ED] shadow-[0_0_65px_rgba(240,199,100,0.55)]",
  };

  const innerLetterClasses: Record<TierKey, string> = {
    classic: "border-[#E5D6BB] bg-white text-[#263044]",
    gold_foil: "border-[#E6B951] bg-white/95 text-[#3E2408]",
    frosted: "border-[#94C9EE] bg-white/90 text-[#153254] backdrop-blur-sm",
    northern_lights: "border-[#8CE8D0]/45 bg-[#0A1530]/75 text-[#FFF9ED]",
    grand_sparkle: "border-[#F0C764]/70 bg-[#FFF9F2] text-[#3A0D22]",
  };

  const showKeepsakeDownload =
    tier === "frosted" || tier === "northern_lights" || tier === "grand_sparkle" || tier === "gold_foil";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070D1D]/82 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Day ${dayNumber} gift reveal`}
    >
      {/* Full-viewport 60fps Canvas Celebration Layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      <div
        className={`relative z-10 max-h-[92vh] w-full max-w-[540px] overflow-y-auto rounded-[26px] p-6 transition-all duration-300 ${modalThemeClasses[tier]}`}
      >
        {phase === "unwrapping" ? (
          <div className="py-10 text-center">
            <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
              <span
                className="absolute inset-0 animate-ping rounded-full opacity-25"
                style={{
                  background:
                    tier === "northern_lights"
                      ? "#8CE8D0"
                      : tier === "frosted"
                      ? "#94C9EE"
                      : "#F2D58B",
                }}
              />
              <img
                src={giftImg}
                alt=""
                width={132}
                height={132}
                className="relative z-10 animate-bounce object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
              />
            </div>
            <p className="font-display mt-4 text-2xl font-bold">
              Unwrapping {wrapObj.label} Gift...
            </p>
            <p className="mt-1 text-xs opacity-75">
              Day {dayNumber} for {ownerName}
            </p>
            <button
              type="button"
              onClick={() => {
                setPhase("revealed");
                if (!muted) playRevealChime(tier);
              }}
              className="mt-4 cursor-pointer text-xs font-semibold underline opacity-80 hover:opacity-100"
            >
              Open now
            </button>
          </div>
        ) : (
          <div>
            {/* Header Bar */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                  <img
                    src={giftImg}
                    alt=""
                    width={56}
                    height={56}
                    className="h-14 w-14 object-contain drop-shadow"
                  />
                  <img
                    src={stickerObj.src}
                    alt={stickerObj.label}
                    width={24}
                    height={24}
                    className="absolute -right-1 -bottom-1 drop-shadow"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase ${
                        tier === "grand_sparkle"
                          ? "bg-[#F0C764] text-[#3A0D22]"
                          : tier === "northern_lights"
                          ? "bg-[#8CE8D0]/20 text-[#8CE8D0]"
                          : "bg-[#B52D50]/12 text-[#B52D50]"
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      {isPreview ? `Live Preview · ${wrapObj.label}` : wrapObj.label}
                    </span>
                    {lastStarsEarned > 0 && (
                      <span className="rounded-full bg-[#EAF1FA] px-2 py-0.5 text-[10px] font-bold text-[#315D91]">
                        +{lastStarsEarned} ★ earned
                      </span>
                    )}
                  </div>
                  <h2 className="font-display mt-1 text-2xl leading-tight font-bold">
                    From {senderDisplayName || "A Friend"}
                  </h2>
                  <p className="text-xs opacity-75">
                    Day {dayNumber} · Unlocks {unlockDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title={muted ? "Unmute chime" : "Mute chime"}
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    if (!next) playRevealChime(tier);
                  }}
                  className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border ${
                    isDarkCard || tier === "grand_sparkle"
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-[#E5D6BB] bg-white text-[#263044]"
                  }`}
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  aria-label="Close reveal"
                  onClick={onClose}
                  className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border ${
                    isDarkCard || tier === "grand_sparkle"
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-[#E5D6BB] bg-white text-[#263044]"
                  }`}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Luxury Stationery Card */}
            <div className={`mt-5 rounded-2xl border-2 p-5 shadow-inner ${innerLetterClasses[tier]}`}>
              {tier === "grand_sparkle" && (
                <p className="mb-2 text-[11px] font-extrabold tracking-widest text-[#B52D50] uppercase">
                  ✦ Grand Rose Collector&apos;s Keepsake ✦
                </p>
              )}
              <p className="font-hand whitespace-pre-wrap text-[26px] leading-relaxed">
                {body.trim() ||
                  `Dear ${ownerName}, wishing you the coziest, most magical holiday season filled with joy!`}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-3 text-xs opacity-75">
                <span>To {ownerName}</span>
                <span>— {senderDisplayName || "Your Friend"}</span>
              </div>
            </div>

            {/* Action Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
              {isPreview ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary !min-h-10 !px-4 !text-xs"
                  >
                    Back to Editor
                  </button>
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
        )}
      </div>
    </div>
  );
}
