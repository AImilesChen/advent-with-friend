export const SITE_URL = "https://advent-with-friend.win";
export const SITE_NAME = "Advent With Friend";
export const SUPPORT_EMAIL = "support@advent-with-friend.win";

export type ThemeId =
  | "snowy"
  | "gingerbread"
  | "candy"
  | "aurora_night"
  | "royal_palace"
  | "sugar_plum"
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
    name: "Starlight Eve",
    badge: "Free",
    swatch: "linear-gradient(135deg, #17264D, #477CA4)",
    heroBg: "linear-gradient(180deg, #17264D 0%, #203463 68%, #263D70 100%)",
  },
  {
    id: "gingerbread",
    name: "Fireside Lodge",
    badge: "Free",
    swatch: "linear-gradient(135deg, #4A2B1D, #D8A746)",
    heroBg: "linear-gradient(180deg, #2D1B14 0%, #4A2B1D 68%, #5D3725 100%)",
  },
  {
    id: "candy",
    name: "Velvet Berry",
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
    name: "Nordic Glow",
    badge: "Free Edition",
    swatch: "linear-gradient(135deg, #10203F, #1F6F6B, #6E4998)",
    heroBg:
      "radial-gradient(ellipse at 25% 15%, rgba(62, 214, 178, 0.34), transparent 52%), radial-gradient(ellipse at 78% 22%, rgba(154, 102, 224, 0.32), transparent 50%), linear-gradient(180deg, #0A1430 0%, #102446 58%, #152E52 100%)",
    isPremium: false,
  },
  {
    id: "royal_palace",
    name: "Crown Velvet",
    badge: "Free Edition",
    swatch: "linear-gradient(135deg, #4B1328, #8A2440, #D8A746)",
    heroBg:
      "radial-gradient(circle at 22% 28%, rgba(216, 167, 70, 0.22), transparent 36%), radial-gradient(circle at 82% 25%, rgba(242, 213, 139, 0.16), transparent 34%), radial-gradient(ellipse at 50% 0%, #7C223B 0%, #431122 52%, #240914 100%)",
    isPremium: false,
  },
  {
    id: "sugar_plum",
    name: "Rose Quartz",
    badge: "Free Edition",
    swatch: "linear-gradient(135deg, #6E2D5F, #B34D8F, #F3C4DF)",
    heroBg:
      "radial-gradient(circle at 20% 22%, rgba(244, 178, 218, 0.28), transparent 40%), radial-gradient(circle at 80% 30%, rgba(182, 128, 226, 0.24), transparent 42%), linear-gradient(180deg, #5A244E 0%, #3F1739 58%, #280E27 100%)",
    isPremium: false,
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
  { id: "classic", label: "Classic", stars: 0, price: "Free", badge: "Free", desc: "Festive velvet crimson & gold ribbon wrap" },
  { id: "gold_foil", label: "Gold Foil", stars: 5, price: "★ 5", badge: "5 Stars", desc: "Shimmering 24K gold foil — free with your 5 welcome Stars" },
  { id: "frosted", label: "Snow Globe", stars: 8, price: "$4.99", badge: "$4.99", desc: "3D Crystal Snow Globe full-screen reveal show — one-time payment" },
  { id: "northern_lights", label: "Aurora Sleigh", stars: 12, price: "$9.99", badge: "$9.99", desc: "3D Aurora Reindeer Sleigh full-screen reveal show — one-time payment" },
  { id: "grand_sparkle", label: "Grand Castle", stars: 20, price: "$19.99", badge: "$19.99", desc: "3D Golden Holiday Castle & Fireworks full-screen show — one-time payment" },
] as const;

export const FREE_DOORS_PER_VISITOR = 3;
export const MAX_MESSAGE_LENGTH = 200;

export const HOMEPAGE_FAQS = [
  {
    q: "Is Advent With Friend really free to create and share?",
    a: "Yes, creating a 24-door or 12-day calendar, sharing your link, and opening daily notes are free with no signup. Friends can fill up to 3 doors per calendar at no cost with free themes and stickers. You only pay if you choose optional 3D gift wraps, Stars, or a Golden Calendar upgrade.",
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
