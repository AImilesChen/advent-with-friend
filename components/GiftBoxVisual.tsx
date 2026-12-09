"use client";

export type WrapStyleId = "classic" | "gold_foil" | "frosted" | "northern_lights" | "grand_sparkle";

const WRAP_ASSETS: Record<WrapStyleId, { img: string; glow: string }> = {
  classic: {
    img: "/assets/gifts/gift-crimson.webp",
    glow: "drop-shadow(0 6px 10px rgba(181,45,80,0.34))",
  },
  gold_foil: {
    img: "/assets/gifts/gift-gold.webp",
    glow: "drop-shadow(0 6px 12px rgba(216,167,70,0.48))",
  },
  frosted: {
    img: "/assets/gifts/gift-snowglobe.webp",
    glow: "drop-shadow(0 6px 12px rgba(125,205,255,0.55))",
  },
  northern_lights: {
    img: "/assets/gifts/gift-sleigh.webp",
    glow: "drop-shadow(0 6px 14px rgba(140,232,208,0.55))",
  },
  grand_sparkle: {
    img: "/assets/gifts/gift-castle.webp",
    glow: "drop-shadow(0 6px 16px rgba(243,207,114,0.75))",
  },
};

export function GiftBoxVisual({
  wrap = "classic",
  dayLabel = "1",
  size = "md",
}: {
  wrap?: string;
  dayLabel?: string | number;
  size?: "sm" | "md" | "lg";
}) {
  const dim = size === "sm" ? "h-12 w-12" : size === "lg" ? "h-20 w-20" : "h-16 w-16";
  const badgeText = size === "sm" ? "text-[10px] px-1" : size === "lg" ? "text-xs px-2" : "text-[11px] px-1.5";
  const asset = WRAP_ASSETS[(wrap as WrapStyleId) in WRAP_ASSETS ? (wrap as WrapStyleId) : "classic"];

  return (
    <div className={`relative mx-auto flex ${dim} items-center justify-center`} aria-hidden="true">
      <img
        src={asset.img}
        alt=""
        width={120}
        height={120}
        style={{ filter: asset.glow }}
        className="h-full w-full object-contain"
      />
      <span
        className={`font-display absolute bottom-0.5 left-1/2 z-10 -translate-x-1/2 rounded-md border border-[#E5D6BB] bg-[#FFF9ED] py-0.5 leading-none font-bold text-[#263044] shadow-sm ${badgeText}`}
      >
        {dayLabel}
      </span>
    </div>
  );
}
