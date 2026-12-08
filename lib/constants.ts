export const SITE_URL = "https://advent-with-friend.win";
export const SITE_NAME = "Advent With Friend";
export const SUPPORT_EMAIL = "support@advent-with-friend.win";

export type ThemeId =
  | "snowy"
  | "gingerbread"
  | "candy"
  | "aurora_night"
  | "royal_palace"
  | "golden_christmas"
  | "birthday_dream"
  | "champagne_glow"
  | "lavender_party";

export type EventScene = "christmas" | "birthday_wall" | "birthday_countdown";

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  badge: string;
  swatch: string;
  heroBg: string;
  isPremium?: boolean;
}

export const FREE_THEMES: ThemeMeta[] = [
  {
    id: "snowy",
    name: "Snowy",
    badge: "Free",
    swatch: "linear-gradient(135deg, #17264D, #477CA4)",
    heroBg: "linear-gradient(180deg, #17264D 0%, #203463 68%, #263D70 100%)",
  },
  {
    id: "gingerbread",
    name: "Gingerbread",
    badge: "Free",
    swatch: "linear-gradient(135deg, #4A2B1D, #D8A746)",
    heroBg: "linear-gradient(180deg, #2D1B14 0%, #4A2B1D 68%, #5D3725 100%)",
  },
  {
    id: "candy",
    name: "Candy Cane",
    badge: "Free",
    swatch: "linear-gradient(135deg, #B52D50, #F66A80)",
    heroBg: "linear-gradient(180deg, #3C1628 0%, #59203A 68%, #702948 100%)",
  },
];

export const BIRTHDAY_THEMES: ThemeMeta[] = [
  {
    id: "birthday_dream",
    name: "Birthday Dream",
    badge: "Free",
    swatch: "linear-gradient(135deg, #D86D92, #E8C77B)",
    heroBg: "linear-gradient(180deg, #FFF3F6 0%, #F6DCE8 100%)",
  },
  {
    id: "lavender_party",
    name: "Lavender Party",
    badge: "Free",
    swatch: "linear-gradient(135deg, #8D6AA8, #D8B8E8)",
    heroBg: "linear-gradient(180deg, #F6F0FA 0%, #E8D9F2 100%)",
  },
  {
    id: "champagne_glow",
    name: "Champagne Glow",
    badge: "Free",
    swatch: "linear-gradient(135deg, #D6B879, #F5A7A0)",
    heroBg: "linear-gradient(180deg, #FFF9ED 0%, #F7E8D0 100%)",
  },
];

export const PREMIUM_THEMES: ThemeMeta[] = [
  {
    id: "aurora_night",
    name: "Aurora Night",
    badge: "$4.99 / 20★",
    swatch: "linear-gradient(135deg, #10203F, #267456, #9664A1)",
    heroBg: "linear-gradient(180deg, #0E1B36 0%, #173F42 60%, #3E2A58 100%)",
    isPremium: true,
  },
  {
    id: "royal_palace",
    name: "Royal Palace",
    badge: "$4.99 / 20★",
    swatch: "linear-gradient(135deg, #2B173D, #702C43, #D8A746)",
    heroBg: "linear-gradient(180deg, #241333 0%, #4E1F3A 68%, #6B2A48 100%)",
    isPremium: true,
  },
  {
    id: "golden_christmas",
    name: "Golden Christmas",
    badge: "$4.99 / 20★",
    swatch: "linear-gradient(135deg, #3D2B14, #B58B45, #F2D58B)",
    heroBg: "linear-gradient(180deg, #2B1E0E 0%, #4E3617 68%, #6D4C1E 100%)",
    isPremium: true,
  },
];

export const ALL_THEMES: ThemeMeta[] = [...FREE_THEMES, ...PREMIUM_THEMES, ...BIRTHDAY_THEMES];

export const STICKERS = [
  { id: "heart", label: "Heart", src: "/assets/sticker-heart.png" },
  { id: "star", label: "Star", src: "/assets/sticker-star.png" },
  { id: "snowflake", label: "Snowflake", src: "/assets/sticker-snowflake.png" },
  { id: "bell", label: "Bell", src: "/assets/sticker-bell.png" },
  { id: "tree", label: "Tree", src: "/assets/sticker-tree.png" },
  { id: "cocoa", label: "Cocoa", src: "/assets/sticker-cocoa.png" },
  { id: "candy", label: "Candy", src: "/assets/sticker-candy.png" },
  { id: "gift", label: "Gift", src: "/assets/sticker-gift.png" },
] as const;

export const QUICK_NOTE_PROMPTS = [
  "Thank you for always being there for me this year—",
  "My favorite memory with you is ",
  "Wishing you the coziest holiday filled with ",
] as const;

export const WRAPS = [
  { id: "classic", label: "Classic", stars: 0, badge: "Free", desc: "Festive red & gold paper wrap" },
  { id: "gold_foil", label: "Gold Foil", stars: 5, badge: "5 Stars", desc: "Shimmering metallic gold foil & velvet bow" },
  { id: "frosted", label: "Frosted", stars: 8, badge: "8 Stars", desc: "Icy winter frost & silver shimmer" },
  { id: "northern_lights", label: "Northern Lights", stars: 12, badge: "12 Stars", desc: "Midnight aurora glow & starry seal" },
] as const;

export const FREE_DOORS_PER_VISITOR = 3;
export const MAX_MESSAGE_LENGTH = 200;

export const HOMEPAGE_FAQS = [
  {
    q: "Is Advent With Friend really free to create and share?",
    a: "Yes, creating a 24-door or 12-day calendar, sharing your link, and opening daily notes are 100% free. Friends can fill up to 3 doors per calendar at no cost with free themes and stickers. You only pay if you choose optional Stars, special wraps, or a Golden Calendar upgrade.",
  },
  {
    q: "Do my friends need to sign up or download an app?",
    a: "No, neither you nor your friends need an account or an app. Friends tap your link inside WhatsApp, Instagram, or any browser, pick an empty door, write a note up to 200 characters, and seal it in under a minute.",
  },
  {
    q: "Can I peek at my friends' notes before the unlock date?",
    a: "No, unopened doors stay locked on our server until midnight of their scheduled date in your chosen timezone. You can see which doors are filled and how many notes have arrived, but the message stays hidden until reveal day.",
  },
  {
    q: "What if I create my calendar after December 1?",
    a: "You can start anytime in December or pick our 12-day mode with custom dates. Any door whose date has already passed unlocks as soon as a friend fills it, so you never miss a single note even if you start late.",
  },
  {
    q: "Are Stars or calendar upgrades a recurring subscription?",
    a: "No, every purchase is a one-time payment via Stripe with zero auto-renewal. Stars never expire, cannot be exchanged for cash or transferred between users, and restore on any device through a one-time email verification link.",
  },
  {
    q: "What is your refund policy for Stars and upgrades?",
    a: "Unused Stars, unapplied themes, and unsent gifts qualify for a full refund within 14 days of purchase. Partially used Star packs may receive a prorated refund on the unused paid balance, alongside your statutory rights. Refunds return in 5–10 business days.",
  },
  {
    q: "How long are my calendar and notes kept, and can I delete them?",
    a: "Your calendar and notes stay active for 180 days after your event ends unless you remove them sooner. Organizers can delete individual notes or the whole calendar anytime from their manager link, and friends can delete their own notes with one tap.",
  },
  {
    q: "Who can use Advent With Friend, and how is privacy handled?",
    a: "Advent With Friend is for users aged 13 and older (or 16+ in the EU/UK without guardian consent). We never store card numbers, never sell personal data, and keep personal calendars unindexed by search engines. Email support@advent-with-friend.win for deletion requests.",
  },
] as const;
