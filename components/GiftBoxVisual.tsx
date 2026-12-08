"use client";

export type WrapStyleId = "classic" | "gold_foil" | "frosted" | "northern_lights";

export function GiftBoxVisual({
  wrap = "classic",
  dayLabel = "1",
  size = "md",
}: {
  wrap?: string;
  dayLabel?: string | number;
  size?: "sm" | "md" | "lg";
}) {
  const dim = size === "sm" ? "h-12 w-12" : size === "lg" ? "h-20 w-20" : "h-14 w-14";

  const styles: Record<
    WrapStyleId,
    { box: string; lid: string; ribbon: string; bow: string; glow: string }
  > = {
    classic: {
      box: "linear-gradient(145deg, #D2415E, #A82242)",
      lid: "#E45B73",
      ribbon: "#F2D58B",
      bow: "#D8A746",
      glow: "0 6px 14px rgba(181,45,80,0.28)",
    },
    gold_foil: {
      box: "linear-gradient(145deg, #F6DF98, #D8A746 55%, #B5822E)",
      lid: "#F9E7AD",
      ribbon: "#B52D50",
      bow: "#E45B73",
      glow: "0 8px 18px rgba(216,167,70,0.45)",
    },
    frosted: {
      box: "linear-gradient(145deg, #EEF6FF, #B8D4EE 55%, #84AFD4)",
      lid: "#FFFFFF",
      ribbon: "#477CA4",
      bow: "#263D70",
      glow: "0 8px 18px rgba(71,124,164,0.35)",
    },
    northern_lights: {
      box: "linear-gradient(145deg, #17264D, #267456 50%, #9664A1)",
      lid: "#263D70",
      ribbon: "#8CE8D0",
      bow: "#D8B8E8",
      glow: "0 8px 20px rgba(150,100,161,0.45)",
    },
  };

  const s = styles[(wrap as WrapStyleId) in styles ? (wrap as WrapStyleId) : "classic"];

  return (
    <div
      className={`relative mx-auto flex ${dim} items-center justify-center rounded-xl border border-white/40`}
      style={{ background: s.box, boxShadow: s.glow }}
      aria-hidden="true"
    >
      {/* Bow */}
      <span
        className="absolute -top-2 left-1/2 h-2.5 w-5 -translate-x-1/2 rounded-full"
        style={{ background: s.bow }}
      />
      {/* Lid */}
      <span
        className="absolute top-0 right-0 left-0 h-[26%] rounded-t-xl border-b border-black/10"
        style={{ background: s.lid }}
      />
      {/* Vertical ribbon */}
      <span
        className="absolute top-0 bottom-0 left-1/2 w-[18%] -translate-x-1/2"
        style={{ background: s.ribbon }}
      />
      {/* Horizontal ribbon */}
      <span
        className="absolute right-0 left-0 top-[54%] h-[16%] -translate-y-1/2"
        style={{ background: s.ribbon }}
      />
      {/* Day tag */}
      <span className="font-display relative z-10 rounded-md border border-[#E5D6BB] bg-[#FFF9ED] px-1.5 py-0.5 text-[11px] font-bold text-[#263044] shadow-sm">
        {dayLabel}
      </span>
    </div>
  );
}
