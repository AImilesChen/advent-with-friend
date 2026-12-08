"use client";

import Link from "next/link";
import { ShieldCheck, Sparkles, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { CATALOG, type CatalogProduct } from "@/lib/catalog";

interface BuyerMe {
  authenticated: boolean;
  email?: string;
  starsBalance: number;
}

export function ShopClient() {
  const [buyer, setBuyer] = useState<BuyerMe>({ authenticated: false, starsBalance: 0 });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/buyer/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setBuyer(d as BuyerMe))
      .catch(() => {});
  }, []);

  const startCheckout = async (product: CatalogProduct) => {
    setError(null);
    setBusyId(product.id);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          returnPath: "/shop",
        }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setError(json.error || "Could not start Stripe Checkout right now.");
        return;
      }
      window.location.href = json.url;
    } catch {
      setError("Network error while starting checkout. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const starPacks = CATALOG.filter((p) => p.kind === "stars_pack");
  const upgrades = CATALOG.filter((p) => p.kind === "calendar_upgrade");

  return (
    <>
      <section className="bg-[#17264D] py-12 text-[#FFF9ED]">
        <div className="site-container flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#F2D58B] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Stars &amp; Gift Shop · Guest Checkout
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">
              Add Extra Magic — One-Time Payments Only
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#FFF9ED]/85 sm:text-base">
              No account or subscription required. Enter your email at Stripe Checkout so you can
              restore your Stars and upgrades on any device anytime.
            </p>
          </div>
          <div className="rounded-2xl border border-[#F2D58B]/35 bg-[#0F1A38]/60 px-4 py-3 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#F2D58B]">
              <Star className="h-4 w-4 fill-[#F2D58B]" />
              Your Balance: {buyer.starsBalance} Stars
            </div>
            <div className="mt-1 flex gap-3">
              <Link href="/recover-purchase" className="text-[#FFF9ED] underline">
                Restore by Email
              </Link>
              {buyer.authenticated && (
                <Link href="/account/purchases" className="text-[#F2D58B] underline">
                  Purchase History
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-12 text-[#443B36]">
        <div className="site-container">
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-[#A96B16]/35 bg-[#FFF3D9] px-4 py-3 text-sm font-semibold text-[#A96B16]"
            >
              {error}
            </div>
          )}

          <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
            01 / Stars Packs (Never Expire)
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#263044]">
            Redeem Stars for Gold Foil (5), Frosted (8), or Northern Lights (12) Wraps
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {starPacks.map((p) => (
              <div
                key={p.id}
                className={`flex flex-col rounded-[20px] bg-white p-6 ${
                  p.badge === "Most Popular"
                    ? "border-2 border-[#D8A746] shadow-lg"
                    : "border border-[#E5D6BB]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#B52D50]">{p.starsGranted} Stars</span>
                  {p.badge && (
                    <span className="rounded-full bg-[#FFF3D9] px-2.5 py-0.5 text-[11px] font-bold text-[#A96B16]">
                      {p.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-display mt-2 text-xl font-bold text-[#263044]">{p.name}</h3>
                <div className="font-display mt-1 text-3xl font-bold text-[#263044]">
                  {p.priceDisplay}
                </div>
                <p className="text-xs text-[#85818A]">{p.anchorText} · One-time payment</p>
                <p className="mt-3 mb-6 flex-1 text-sm text-[#4B5563]">{p.description}</p>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => startCheckout(p)}
                  className={
                    p.badge === "Most Popular"
                      ? "btn-primary w-full"
                      : "btn-secondary w-full"
                  }
                >
                  {busyId === p.id ? "Opening Stripe..." : `Buy Now — ${p.priceDisplay}`}
                </button>
              </div>
            ))}
          </div>

          <p className="mt-12 text-xs font-bold tracking-wider text-[#B52D50] uppercase">
            02 / Direct Calendar Upgrades
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#263044]">
            Upgrade an Entire Calendar in One Click
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {upgrades.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-[20px] border border-[#E5D6BB] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-[#263044]">{p.name}</h3>
                    <span className="font-display text-2xl font-bold text-[#B52D50]">
                      {p.priceDisplay}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#4B5563]">{p.description}</p>
                </div>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => startCheckout(p)}
                  className="btn-secondary mt-5 w-full"
                >
                  {busyId === p.id ? "Opening Stripe..." : `Pay Once with Stripe — ${p.priceDisplay}`}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#E5D6BB] bg-[#F4EBDD] p-4 text-xs text-[#4B5563]">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#237A57]" />
            <div>
              <strong>Zero Subscriptions · 14-Day Refund Guarantee</strong>
              <p className="mt-1">
                All purchases are one-time payments processed securely via Stripe. Stars cannot be
                exchanged for cash or transferred between users. Unused Stars and unapplied upgrades
                are eligible for a refund within 14 days under our{" "}
                <Link href="/refund-policy" className="font-bold text-[#B52D50] underline">
                  Refund Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
