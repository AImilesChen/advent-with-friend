export interface CatalogProduct {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  priceDisplay: string;
  starsGranted: number;
  kind: "stars_pack" | "calendar_upgrade";
  badge?: string;
  anchorText: string;
}

export const CATALOG: CatalogProduct[] = [
  {
    id: "stars_20",
    name: "Starter Stars Pack",
    description: "20 Stars (never expire) — covers up to 4 Gold Foil wraps or mix & match.",
    priceCents: 499,
    priceDisplay: "$4.99",
    starsGranted: 20,
    kind: "stars_pack",
    anchorText: "$0.25 / Star",
  },
  {
    id: "stars_45",
    name: "Festive Stars Pack",
    description: "45 Stars (+5 bonus) — dress up a full friend group or unlock a Premium Theme.",
    priceCents: 999,
    priceDisplay: "$9.99",
    starsGranted: 45,
    kind: "stars_pack",
    badge: "Most Popular",
    anchorText: "$0.22 / Star",
  },
  {
    id: "stars_100",
    name: "Celebration Stars Pack",
    description: "100 Stars (+20 bonus) — best value for multiple calendars & deluxe gifts.",
    priceCents: 1999,
    priceDisplay: "$19.99",
    starsGranted: 100,
    kind: "stars_pack",
    badge: "Best Value",
    anchorText: "$0.20 / Star",
  },
  {
    id: "upgrade_premium_theme",
    name: "Premium Theme Upgrade",
    description: "One-time unlock for Aurora Night, Royal Palace, or Golden Christmas theme.",
    priceCents: 499,
    priceDisplay: "$4.99",
    starsGranted: 0,
    kind: "calendar_upgrade",
    anchorText: "One-time upgrade",
  },
  {
    id: "upgrade_golden_calendar",
    name: "Golden Calendar Upgrade",
    description: "Turn all 24 doors on one calendar into shimmering gold for the entire season.",
    priceCents: 799,
    priceDisplay: "$7.99",
    starsGranted: 0,
    kind: "calendar_upgrade",
    badge: "Fan Favorite",
    anchorText: "One-time upgrade",
  },
];

export const WRAP_COSTS: Record<string, number> = {
  classic: 0,
  gold_foil: 5,
  frosted: 8,
  northern_lights: 12,
};

export function getProductById(id: string): CatalogProduct | undefined {
  return CATALOG.find((p) => p.id === id);
}
