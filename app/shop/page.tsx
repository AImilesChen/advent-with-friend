import type { Metadata } from "next";
import { ShopClient } from "@/components/ShopClient";

export const metadata: Metadata = {
  title: "Stars & Gift Shop — One-Time Upgrades",
  description:
    "Buy Stars packs ($4.99–$19.99) for Gold Foil, Frosted, and Northern Lights wraps or unlock Golden Calendar ($7.99) via Stripe Guest Checkout.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return <ShopClient />;
}
