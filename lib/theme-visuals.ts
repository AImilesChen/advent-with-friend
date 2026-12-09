export const GIFT_IMG = {
  crimson: "/assets/gifts/gift-crimson.webp",
  emerald: "/assets/gifts/gift-emerald.webp",
  sapphire: "/assets/gifts/gift-sapphire.webp",
  amethyst: "/assets/gifts/gift-amethyst.webp",
  gold: "/assets/gifts/gift-gold.webp",
  rose: "/assets/gifts/gift-rose.webp",
  frost: "/assets/gifts/gift-frost.webp",
  snowglobe: "/assets/gifts/gift-snowglobe.webp",
  sleigh: "/assets/gifts/gift-sleigh.webp",
  castle: "/assets/gifts/gift-castle.webp",
} as const;

export interface CabinetThemeVisual {
  frameClass: string;
  boardBg: string;
  slotBg: string;
  slotBorder: string;
  gifts: string[];
}

export const CABINET_THEMES: Record<string, CabinetThemeVisual> = {
  snowy: {
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #182C58 0%, #101E3E 100%)",
    slotBg: "rgba(10,18,40,0.42)",
    slotBorder: "rgba(242,213,139,0.28)",
    gifts: [GIFT_IMG.gold, GIFT_IMG.sapphire, GIFT_IMG.emerald, GIFT_IMG.amethyst, GIFT_IMG.crimson, GIFT_IMG.frost],
  },
  gingerbread: {
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #432415 0%, #2A150C 100%)",
    slotBg: "rgba(26,12,6,0.45)",
    slotBorder: "rgba(242,213,139,0.3)",
    gifts: [GIFT_IMG.crimson, GIFT_IMG.gold, GIFT_IMG.emerald, GIFT_IMG.sapphire, GIFT_IMG.rose, GIFT_IMG.amethyst],
  },
  candy: {
    frameClass: "wood-frame",
    boardBg: "linear-gradient(180deg, #6E1A35 0%, #420D1F 100%)",
    slotBg: "rgba(38,6,18,0.42)",
    slotBorder: "rgba(249,214,235,0.28)",
    gifts: [GIFT_IMG.crimson, GIFT_IMG.rose, GIFT_IMG.gold, GIFT_IMG.emerald, GIFT_IMG.sapphire, GIFT_IMG.amethyst],
  },
  royal_palace: {
    frameClass: "royal-frame",
    boardBg: "linear-gradient(180deg, #250814 0%, #15040B 100%)",
    slotBg: "rgba(18,3,10,0.62)",
    slotBorder: "rgba(243,211,122,0.42)",
    gifts: [GIFT_IMG.crimson, GIFT_IMG.emerald, GIFT_IMG.gold, GIFT_IMG.amethyst, GIFT_IMG.emerald, GIFT_IMG.rose],
  },
  sugar_plum: {
    frameClass: "plum-frame",
    boardBg: "linear-gradient(180deg, #240A24 0%, #140516 100%)",
    slotBg: "rgba(24,5,28,0.58)",
    slotBorder: "rgba(249,214,235,0.38)",
    gifts: [GIFT_IMG.rose, GIFT_IMG.amethyst, GIFT_IMG.frost, GIFT_IMG.gold, GIFT_IMG.rose, GIFT_IMG.amethyst],
  },
  aurora_night: {
    frameClass: "aurora-frame",
    boardBg: "linear-gradient(180deg, #0D1D3B 0%, #071124 100%)",
    slotBg: "rgba(6,16,36,0.62)",
    slotBorder: "rgba(140,232,208,0.36)",
    gifts: [GIFT_IMG.frost, GIFT_IMG.sapphire, GIFT_IMG.emerald, GIFT_IMG.amethyst, GIFT_IMG.frost, GIFT_IMG.sapphire],
  },
};

export function getDoorGiftImage(
  themeId: string,
  dayNumber: number,
  mode: number,
  wrapType?: string | null,
  isGolden?: boolean
): string {
  if (isGolden || wrapType === "gold_foil") return GIFT_IMG.gold;
  if (wrapType === "frosted") return GIFT_IMG.snowglobe;
  if (wrapType === "northern_lights") return GIFT_IMG.sleigh;
  if (wrapType === "grand_sparkle") return GIFT_IMG.castle;
  const cabinet = CABINET_THEMES[themeId] || CABINET_THEMES.snowy;
  const idx = Math.max(0, dayNumber - 1);
  const colorIdx =
    mode === 24
      ? (idx + Math.floor(idx / 6) * 2) % cabinet.gifts.length
      : idx % cabinet.gifts.length;
  return cabinet.gifts[colorIdx];
}
